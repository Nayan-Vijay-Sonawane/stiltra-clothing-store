import type { Request, Response, NextFunction } from "express";

import mongoose from "mongoose";
import Order from "../models/Order";

import {
    restoreInventory,
    InventoryError,
} from "../services/inventory.service";

const ORDER_STATUSES = [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
] as const;

type OrderStatus = typeof ORDER_STATUSES[number];

// Allowed order status transitions.

const STATUS_TRANSITIONS: Record<
    OrderStatus,
    readonly OrderStatus[]
> = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: [],
};

function isOrderStatus(
    value: unknown
): value is OrderStatus {
    return (
        typeof value === "string" &&
        (ORDER_STATUSES as readonly string[]).includes(value)
    );
}

// GET /api/v1/admin/orders

export const getAdminOrders = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const pageValue = req.query.page ?? "1";

        if (
            typeof pageValue !== "string" ||
            !/^[1-9]\d*$/.test(pageValue)
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid page number",
            });
            return;
        }

        const page = Number(pageValue);
        const limit = 20;

        if (!Number.isSafeInteger(page) || page > 10000) {
            res.status(400).json({
                success: false,
                message: "Invalid page number",
            });
            return;
        }

        const skip = (page - 1) * limit;

        const [
            orders,
            totalOrders,
            pendingOrders,
            shippedOrders,
            deliveredOrders,
        ] = await Promise.all([

            Order.find()
                .sort({ createdAt: -1, _id: -1 })
                .skip(skip)
                .limit(limit)
                .select(
                    "orderNumber items shippingAddress " +
                    "subtotal shippingCharge total " +
                    "paymentMethod paymentStatus " +
                    "orderStatus createdAt"
                )
                .lean(),

            Order.countDocuments(),

            Order.countDocuments({
                orderStatus: "pending",
            }),

            Order.countDocuments({
                orderStatus: "shipped",
            }),

            Order.countDocuments({
                orderStatus: "delivered",
            }),

        ]);

        res.status(200).json({
            success: true,

            stats: {
                totalOrders,
                pendingOrders,
                shippedOrders,
                deliveredOrders,
            },

            pagination: {
                page,
                limit,
                totalPages: Math.max(
                    1,
                    Math.ceil(totalOrders / limit)
                ),
            },

            orders: orders.map((order) => ({
                ...order,
                id: order._id.toString(),
            })),
        });

    } catch {
        res.status(500).json({
            success: false,
            message: "Unable to retrieve orders",
        });
    }
};


// PATCH /api/v1/admin/orders/:orderId/status

export const updateOrderStatus = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const orderId = req.params.orderId;

        const {
            orderStatus,
            expectedStatus,
        } = req.body ?? {};

        if (
            typeof orderId !== "string" ||
            !mongoose.Types.ObjectId.isValid(orderId)
        ) {
            throw new InventoryError(
                "Invalid order ID",
                400
            );
        }

        if (
            !isOrderStatus(orderStatus) ||
            !isOrderStatus(expectedStatus)
        ) {
            throw new InventoryError(
                "Invalid order status",
                400
            );
        }

        const updatedOrder =
            await mongoose.connection.transaction(
                async (session) => {

                    const order = await Order.findById(orderId)
                        .session(session);

                    if (!order) {
                        throw new InventoryError(
                            "Order not found",
                            404
                        );
                    }

                    if (
                        order.orderStatus !== expectedStatus
                    ) {
                        throw new InventoryError(
                            "Order has changed. Please refresh and try again."
                        );
                    }

                    const allowedTransitions =
                        STATUS_TRANSITIONS[
                            expectedStatus
                        ] as readonly string[];

                    if (
                        !allowedTransitions.includes(orderStatus)
                    ) {
                        throw new InventoryError(
                            "Invalid order status transition"
                        );
                    }

                    // Paid orders require a separate
                    // cancellation and refund workflow.

                    if (
                        orderStatus === "cancelled" &&
                        order.paymentStatus === "paid"
                    ) {
                        throw new InventoryError(
                            "Paid orders require refund processing before cancellation"
                        );
                    }

                    // Online orders must be paid before
                    // fulfillment can begin.

                    if (
                        order.paymentMethod !== "cod" &&
                        order.paymentStatus !== "paid" &&
                        orderStatus !== "cancelled"
                    ) {
                        throw new InventoryError(
                            "Online payment must be completed first"
                        );
                    }

                    // Restore only inventory that was
                    // previously deducted.

                    const shouldRestoreInventory =
                        orderStatus === "cancelled" &&
                        order.inventoryStatus === "deducted";

                    const updated = await Order.findOneAndUpdate(
                        {
                            _id: orderId,
                            orderStatus: expectedStatus,
                            paymentStatus: order.paymentStatus,
                            paymentMethod: order.paymentMethod,
                        },
                        {
                            $set: {
                                orderStatus,

                                ...(shouldRestoreInventory
                                    ? {
                                        inventoryStatus: "restored",
                                    }
                                    : {}),
                            },
                        },
                        {
                            new: true,
                            runValidators: true,
                            session,
                        }
                    );

                    if (!updated) {
                        throw new InventoryError(
                            "Order has changed. Please refresh."
                        );
                    }

                    if (shouldRestoreInventory) {
                        await restoreInventory(
                            order.items,
                            session
                        );
                    }

                    return updated;
                }
            );

        res.status(200).json({
            success: true,
            message: "Order status updated successfully",
            order: {
                id: updatedOrder._id.toString(),
                orderStatus: updatedOrder.orderStatus,
                inventoryStatus: updatedOrder.inventoryStatus,
            },
        });

    } catch (error) {

        if (error instanceof InventoryError) {
            res.status(error.status).json({
                success: false,
                message: error.message,
            });
            return;
        }

        next(error);
    }
};
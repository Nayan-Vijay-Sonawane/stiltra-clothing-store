import type { Request, Response, } from "express";

import mongoose from "mongoose";
import Order from "../models/Order";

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
    res: Response
): Promise<void> => {
    try {
        const orderId = req.params.orderId;

        const orderStatus = req.body?.orderStatus;
        const expectedStatus = req.body?.expectedStatus;

        // Validate MongoDB ID.

        if (
            typeof orderId !== "string" ||
            !mongoose.Types.ObjectId.isValid(orderId)
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid order ID",
            });
            return;
        }

        // Validate requested statuses.

        if (
            !isOrderStatus(orderStatus) ||
            !isOrderStatus(expectedStatus)
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid order status",
            });
            return;
        }

        const order = await Order.findById(orderId)
            .select(
                "orderStatus paymentMethod paymentStatus"
            )
            .lean();

        if (!order) {
            res.status(404).json({
                success: false,
                message: "Order not found",
            });
            return;
        }

        // Prevent updates from an outdated admin screen.

        if (order.orderStatus !== expectedStatus) {
            res.status(409).json({
                success: false,
                message: "Order has changed. Refresh and try again",
            });
            return;
        }

        // Prevent invalid status transitions.

        if (
            !STATUS_TRANSITIONS[expectedStatus].includes(
                orderStatus
            )
        ) {
            res.status(400).json({
                success: false,
                message: `Cannot change order from ${expectedStatus} to ${orderStatus}`,
            });
            return;
        }

        // Online payment orders must be paid before processing.

        if (
            order.paymentMethod !== "cod" &&
            order.paymentStatus !== "paid" &&
            orderStatus !== "cancelled"
        ) {
            res.status(409).json({
                success: false,
                message: "Online payment has not been verified",
            });
            return;
        }

        // Paid orders require a proper refund workflow.

        if (
            orderStatus === "cancelled" &&
            order.paymentStatus === "paid"
        ) {
            res.status(409).json({
                success: false,
                message: "Paid orders require refund handling before cancellation",
            });
            return;
        }

        // Update only the allowed field.
        // Check previous state again to prevent concurrent updates.

        const updatedOrder = await Order.findOneAndUpdate(
            {
                _id: orderId,
                orderStatus: expectedStatus,
                paymentStatus: order.paymentStatus,
                paymentMethod: order.paymentMethod,
            },
            {
                $set: {
                    orderStatus,
                },
            },
            {
                new: true,
                runValidators: true,
            }
        ).select("orderStatus");

        if (!updatedOrder) {
            res.status(409).json({
                success: false,
                message: "Order changed during update. Please refresh",
            });
            return;
        }

        res.status(200).json({
            success: true,
            message: "Order status updated successfully",

            order: {
                id: updatedOrder._id.toString(),
                orderStatus: updatedOrder.orderStatus,
            },
        });

    } catch {
        res.status(500).json({
            success: false,
            message: "Unable to update order status",
        });
    }
};
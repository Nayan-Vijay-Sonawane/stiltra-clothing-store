import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { randomBytes } from "crypto";

import Order, {
    PaymentMethod,
    IShippingAddress,
    IOrderItem,
} from "../models/Order";

import {
    reserveInventory,
    InventoryError,
} from "../services/inventory.service";

import Product from "../models/Product";

interface CheckoutItemInput {
    productId: string;
    size?: string;
    color?: string;
    quantity: number;
}

interface CreateOrderBody {
    items: CheckoutItemInput[];
    shippingAddress: IShippingAddress;
    paymentMethod: PaymentMethod;
}

function isValidText(value: unknown): value is string {
    return (
        typeof value === "string" &&
        value.trim().length > 0
    );
}

function isValidShippingAddress(
    address: unknown
): address is IShippingAddress {
    if (!address || typeof address !== "object") {
        return false;
    }

    const value = address as Record<string, unknown>;

    const validEmail =
        typeof value.email === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email);

    const validPhone =
        typeof value.phone === "string" &&
        /^[6-9]\d{9}$/.test(value.phone);

    const validPincode =
        typeof value.pincode === "string" &&
        /^\d{6}$/.test(value.pincode);

    return (
        isValidText(value.fullName) &&
        validEmail &&
        validPhone &&
        isValidText(value.addressLine1) &&
        isValidText(value.city) &&
        isValidText(value.state) &&
        validPincode &&
        (
            value.addressLine2 === undefined ||
            typeof value.addressLine2 === "string"
        )
    );
}

function createOrderNumber(): string {
    const randomPart = randomBytes(4)
        .toString("hex")
        .toUpperCase();

    return `ST-${Date.now()}-${randomPart}`;
}

// POST /api/v1/orders

export const createOrder = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const {
            items,
            shippingAddress,
            paymentMethod,
        } = (req.body ?? {}) as Partial<CreateOrderBody>;

        // Validate cart.

        if (
            !Array.isArray(items) ||
            items.length === 0 ||
            items.length > 20
        ) {
            throw new InventoryError(
                "Your cart is empty or contains too many items",
                400
            );
        }

        for (const item of items) {
            if (
                !item ||
                typeof item.productId !== "string" ||
                !/^[a-fA-F0-9]{24}$/.test(item.productId) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1 ||
                item.quantity > 99 ||
                (
                    item.size !== undefined &&
                    typeof item.size !== "string"
                ) ||
                (
                    item.color !== undefined &&
                    typeof item.color !== "string"
                )
            ) {
                throw new InventoryError(
                    "Invalid cart item information",
                    400
                );
            }
        }

        // Validate shipping information.

        if (!isValidShippingAddress(shippingAddress)) {
            throw new InventoryError(
                "Please provide valid delivery information",
                400
            );
        }

        // Online payments will be enabled during
        // payment gateway integration.

        if (paymentMethod !== "cod") {
            throw new InventoryError(
                "Only Cash on Delivery is currently available",
                400
            );
        }

        const productIds = [
            ...new Set(
                items.map((item) =>
                    item.productId.toLowerCase()
                )
            ),
        ];

        const orderNumber = createOrderNumber();

        // Start atomic database transaction.

        const order = await mongoose.connection.transaction(
            async (session) => {

                const products = await Product.find({
                    _id: { $in: productIds },
                    isActive: true,
                }).session(session);

                const productMap = new Map(
                    products.map((product) => [
                        product._id.toString(),
                        product,
                    ])
                );

                const orderItems: IOrderItem[] = [];

                for (const item of items) {

                    const product = productMap.get(
                        item.productId.toLowerCase()
                    );

                    if (!product) {
                        throw new InventoryError(
                            "One or more products are unavailable"
                        );
                    }

                    const size = item.size?.trim() ?? "";
                    const color = item.color?.trim() ?? "";

                    // Validate selected size.

                    if (
                        product.sizes.length > 0 &&
                        !product.sizes.includes(size)
                    ) {
                        throw new InventoryError(
                            `Invalid size selected for ${product.name}`,
                            400
                        );
                    }

                    // Validate selected colour.

                    if (
                        product.colors.length > 0 &&
                        !product.colors.includes(color)
                    ) {
                        throw new InventoryError(
                            `Invalid colour selected for ${product.name}`,
                            400
                        );
                    }

                    const price = product.price;

                    const lineTotal = Number(
                        (price * item.quantity).toFixed(2)
                    );

                    orderItems.push({
                        product: product._id,
                        name: product.name,
                        slug: product.slug,
                        image: product.image,
                        price,
                        size,
                        color,
                        quantity: item.quantity,
                        lineTotal,
                    });
                }

                const subtotal = Number(
                    orderItems.reduce(
                        (total, item) =>
                            total + item.lineTotal,
                        0
                    ).toFixed(2)
                );

                const shippingCharge = 0;

                const total = Number(
                    (subtotal + shippingCharge).toFixed(2)
                );

                // Day 18: Deduct inventory.

                await reserveInventory(
                    orderItems,
                    session
                );

                // Create order using the same session.

                const newOrder = new Order({
                    orderNumber,
                    user: res.locals.userId,
                    items: orderItems,

                    shippingAddress: {
                        ...shippingAddress,
                        fullName: shippingAddress.fullName.trim(),
                        email: shippingAddress.email
                            .trim()
                            .toLowerCase(),
                        phone: shippingAddress.phone.trim(),
                        addressLine1:
                            shippingAddress.addressLine1.trim(),
                        addressLine2:
                            shippingAddress.addressLine2?.trim(),
                        city: shippingAddress.city.trim(),
                        state: shippingAddress.state.trim(),
                        pincode: shippingAddress.pincode.trim(),
                    },

                    paymentMethod,
                    paymentStatus: "pending",
                    orderStatus: "pending",

                    // Day 18
                    inventoryStatus: "deducted",

                    subtotal,
                    shippingCharge,
                    total,
                });

                await newOrder.save({ session });

                return newOrder;
            }
        );

        // Send response only after transaction succeeds.

        res.status(201).json({
            success: true,
            message: "Your order has been placed successfully",
            order: {
                id: order._id.toString(),
                orderNumber: order.orderNumber,
                orderStatus: order.orderStatus,
                paymentMethod: order.paymentMethod,
                paymentStatus: order.paymentStatus,
                subtotal: order.subtotal,
                shippingCharge: order.shippingCharge,
                total: order.total,
                createdAt: order.createdAt,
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

// GET /api/v1/orders/my
export const getMyOrders = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const orders = await Order.find({
            user: res.locals.userId,
        })
            .sort({ createdAt: -1 })
            .select(
                "orderNumber items subtotal shippingCharge total paymentMethod paymentStatus orderStatus createdAt"
            )
            .lean();

        res.status(200).json({
            success: true,
            count: orders.length,
            orders: orders.map((order) => ({
                ...order,
                id: order._id.toString(),
            })),
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/v1/orders/:orderId
export const getOrderById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const orderId = req.params.orderId;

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

        const order = await Order.findOne({
            _id: orderId,
            user: res.locals.userId,
        }).lean();

        if (!order) {
            res.status(404).json({
                success: false,
                message: "Order not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            order: {
                ...order,
                id: order._id.toString(),
            },
        });
    } catch (error) {
        next(error);
    }
};
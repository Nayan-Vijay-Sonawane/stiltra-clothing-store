import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { randomBytes } from "crypto";

import Order, {
    PaymentMethod,
    IShippingAddress,
    IOrderItem,
} from "../models/Order";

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
        const body = req.body as CreateOrderBody;

        const { items, shippingAddress, paymentMethod } = body;

        // Validate cart items.
        if (
            !Array.isArray(items) ||
            items.length === 0 ||
            items.length > 20
        ) {
            res.status(400).json({
                success: false,
                message: "Your cart is empty or contains too many items",
            });
            return;
        }

        for (const item of items) {
            if (
                !item ||
                typeof item.productId !== "string" ||
                !mongoose.Types.ObjectId.isValid(item.productId) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1 ||
                !(
                    item.size === undefined ||
                    typeof item.size === "string"
                ) ||
                !(
                    item.color === undefined ||
                    typeof item.color === "string"
                )
            ) {

                res.status(400).json({
                    success: false,
                    message: "Invalid cart item information",
                });
                return;
            }
        }

        // Validate shipping details.
        if (!isValidShippingAddress(shippingAddress)) {
            res.status(400).json({
                success: false,
                message: "Please provide valid delivery information",
            });
            return;
        }

        // Validate payment selection.
        const validPaymentMethods: PaymentMethod[] = [
            "cod",
            "upi",
            "card",
        ];

        if (!validPaymentMethods.includes(paymentMethod)) {
            res.status(400).json({
                success: false,
                message: "Invalid payment method",
            });
            return;
        }

        // Fetch actual products from MongoDB.
        const productIds = [
            ...new Set(items.map((item) => item.productId)),
        ];

        const products = await Product.find({
            _id: { $in: productIds },
            isActive: true,
        });

        const productMap = new Map(
            products.map((product) => [
                product._id.toString(),
                product,
            ])
        );

        const orderItems: IOrderItem[] = [];

        for (const item of items) {
            const product = productMap.get(item.productId);

            if (!product) {
                res.status(400).json({
                    success: false,
                    message: "One or more products are unavailable",
                });
                return;
            }

            const size = item.size?.trim() ?? "";
            const color = item.color?.trim() ?? "";

            // Validate selected product variants.
            if (
                product.sizes.length > 0 &&
                !product.sizes.includes(size)
            ) {
                res.status(400).json({
                    success: false,
                    message: `Invalid size selected for ${product.name}`,
                });
                return;
            }

            if (
                product.colors.length > 0 &&
                !product.colors.includes(color)
            ) {
                res.status(400).json({
                    success: false,
                    message: `Invalid colour selected for ${product.name}`,
                });
                return;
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

        // Calculate totals on the server.
        const subtotal = Number(
            orderItems
                .reduce(
                    (total, item) => total + item.lineTotal,
                    0
                )
                .toFixed(2)
        );

        // Current STILTRA cart summary uses free shipping.
        const shippingCharge = 0;

        const total = Number(
            (subtotal + shippingCharge).toFixed(2)
        );

        // Create order.
        const order = await Order.create({
            orderNumber: createOrderNumber(),
            user: res.locals.userId,
            items: orderItems,
            shippingAddress: {
                ...shippingAddress,
                fullName: shippingAddress.fullName.trim(),
                email: shippingAddress.email.trim().toLowerCase(),
                phone: shippingAddress.phone.trim(),
                addressLine1: shippingAddress.addressLine1.trim(),
                addressLine2: shippingAddress.addressLine2?.trim(),
                city: shippingAddress.city.trim(),
                state: shippingAddress.state.trim(),
                pincode: shippingAddress.pincode.trim(),
            },
            paymentMethod,
            paymentStatus: "pending",
            orderStatus: "pending",
            subtotal,
            shippingCharge,
            total,
        });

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
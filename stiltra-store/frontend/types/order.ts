// import type { CartItem } from "@/types/cart";

export type PaymentMethod = "cod" | "upi" | "card";

export type OrderStatus =
    | "pending"
    | "confirmed"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";

export type PaymentStatus =
    | "pending"
    | "paid"
    | "failed"
    | "refunded";

export interface ShippingAddress {
    fullName: string;
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    pincode: string;
}

export interface CreateOrderPayload {
    items: CreateOrderItem[];
    shippingAddress: ShippingAddress;
    paymentMethod: PaymentMethod;
}

export interface CreateOrderItem {
    productId: string;
    size?: string;
    color?: string;
    quantity: number;
}

export interface OrderItem {
    product: string;
    name: string;
    slug: string;
    image: string;
    price: number;
    size: string;
    color: string;
    quantity: number;
    lineTotal: number;
}

export interface Order {
    id: string;
    orderNumber: string;
    items: OrderItem[];
    shippingAddress: ShippingAddress;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    orderStatus: OrderStatus;
    subtotal: number;
    shippingCharge: number;
    total: number;
    createdAt: string;
}

export interface CreateOrderResponse {
    success: boolean;
    message: string;
    order: {
        id: string;
        orderNumber: string;
        orderStatus: OrderStatus;
        paymentMethod: PaymentMethod;
        paymentStatus: PaymentStatus;
        subtotal: number;
        shippingCharge: number;
        total: number;
        createdAt: string;
    };
}
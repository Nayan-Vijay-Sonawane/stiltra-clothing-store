"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { getOrderById } from "@/lib/orders"
import { formatPrice } from "@/lib/cart";

import type { Order } from "@/types/order";

import OrderTracking from "@/components/orders/OrderTracking";
import OrderItems from "@/components/orders/OrderItems";

export default function OrderConfirmationPage() {
    const params = useParams<{ orderId: string }>();

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadOrder() {
            try {
                const result = await getOrderById(
                    params.orderId
                );

                if (active) {
                    setOrder(result);
                }
            } catch (error) {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Unable to load your order"
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        void loadOrder();

        return () => {
            active = false;
        };
    }, [params.orderId]);

    if (loading) {
        return (
            <main className="flex min-h-[60vh] items-center justify-center">
                <p className="text-sm text-gray-500">
                    Loading your order...
                </p>
            </main>
        );
    }

    if (error || !order) {
        return (
            <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
                <h1 className="text-2xl">
                    Unable to load order
                </h1>

                <p className="mt-3 text-sm text-gray-500">
                    {error || "Order not found"}
                </p>

                <Link
                    href="/account/orders"
                    className="mt-6 underline"
                >
                    View My Orders
                </Link>
            </main>
        );
    }

    return (
        <main className="mx-auto max-w-3xl px-6 py-16">

            <div className="text-center">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F3F1ED] text-2xl">
                    ✓
                </div>

                <p className="mt-7 text-xs uppercase tracking-[0.2em] text-[#967d60]">
                    STILTRA
                </p>

                <h1 className="mt-3 text-3xl sm:text-4xl">
                    Thank you for your order.
                </h1>

                <p className="mt-4 text-sm text-gray-500">
                    View your order information and current delivery status.
                </p>

                <p className="mt-5 text-sm font-medium">
                    Order number: {order.orderNumber}
                </p>

            </div>

            <div className="mt-12 border-y border-[#E8E5DF] py-7">

                <div className="flex justify-between text-sm">
                    <span className="text-gray-500">
                        Order status
                    </span>

                    <span className="font-medium capitalize">
                        {order.orderStatus}
                    </span>
                </div>

                <div className="mt-5 flex justify-between text-sm">
                    <span className="text-gray-500">
                        Payment method
                    </span>

                    <span className="font-medium uppercase">
                        {order.paymentMethod}
                    </span>
                </div>

                <div className="mt-5 flex justify-between text-sm">
                    <span className="text-gray-500">
                        Payment status
                    </span>

                    <span className="font-medium capitalize">
                        {order.paymentStatus}
                    </span>
                </div>

                <div className="mt-5 flex justify-between text-sm">
                    <span className="text-gray-500">
                        Order total
                    </span>

                    <span className="font-semibold">
                        {formatPrice(order.total)}
                    </span>
                </div>

            </div>

            <div className="mt-10">
                <OrderTracking status={order.orderStatus} />
            </div>

            <div className="mt-8">
                <OrderItems items={order.items} />
            </div>

            <div className="mt-8">

                <h2 className="text-lg font-medium">
                    Delivery address
                </h2>

                <div className="mt-4 text-sm leading-7 text-gray-600">
                    <p>{order.shippingAddress.fullName}</p>
                    <p>{order.shippingAddress.addressLine1}</p>

                    {order.shippingAddress.addressLine2 && (
                        <p>{order.shippingAddress.addressLine2}</p>
                    )}

                    <p>
                        {order.shippingAddress.city},{" "}
                        {order.shippingAddress.state} -{" "}
                        {order.shippingAddress.pincode}
                    </p>

                    <p>{order.shippingAddress.phone}</p>
                </div>

            </div>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">

                <Link
                    href="/account/orders"
                    className="flex-1 bg-[#111111] px-6 py-4 text-center text-xs uppercase tracking-widest !text-white"
                >
                    View My Orders
                </Link>

                <Link
                    href="/men"
                    className="flex-1 border border-[#111111] px-6 py-4 text-center text-xs uppercase tracking-widest"
                >
                    Continue Shopping
                </Link>

            </div>

        </main>
    );
}
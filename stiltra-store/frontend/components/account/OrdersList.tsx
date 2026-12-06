"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { getMyOrders } from "@/lib/orders";
import { formatPrice } from "@/lib/cart";

import type { Order } from "@/types/order";

export default function OrdersList() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        async function loadOrders() {
            try {
                const result = await getMyOrders();

                if (active) {
                    setOrders(result);
                }
            } catch (error) {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Unable to load orders"
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        void loadOrders();

        return () => {
            active = false;
        };
    }, []);

    if (loading) {
        return (
            <p className="py-12 text-sm text-gray-500">
                Loading your orders...
            </p>
        );
    }

    if (error) {
        return (
            <p className="py-12 text-sm text-red-600">
                {error}
            </p>
        );
    }

    if (orders.length === 0) {
        return (
            <div className="py-16 text-center">
                <h2 className="text-xl font-medium">
                    You haven't placed any orders yet.
                </h2>

                <p className="mt-3 text-sm text-gray-500">
                    Your STILTRA orders will appear here.
                </p>

                <Link
                    href="/men"
                    className="mt-7 inline-block bg-[#111111] px-8 py-4 text-xs uppercase tracking-widest !text-white"
                >
                    Explore Collection
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {orders.map((order) => (
                <article
                    key={order.id}
                    className="border border-[#E8E5DF] p-5 sm:p-7"
                >

                    <div className="flex flex-wrap justify-between gap-4">

                        <div>
                            <p className="text-xs text-gray-500">
                                Order number
                            </p>

                            <h2 className="mt-1 text-sm font-medium">
                                {order.orderNumber}
                            </h2>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Order status
                            </p>

                            <p className="mt-1 text-sm font-medium capitalize">
                                {order.orderStatus}
                            </p>
                        </div>

                    </div>

                    <div className="mt-6 flex flex-wrap justify-between gap-4 border-t border-[#E8E5DF] pt-5">

                        <div>
                            <p className="text-xs text-gray-500">
                                Order date
                            </p>

                            <p className="mt-1 text-sm">
                                {new Date(
                                    order.createdAt
                                ).toLocaleDateString("en-IN")}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Total amount
                            </p>

                            <p className="mt-1 text-sm font-semibold">
                                {formatPrice(order.total)}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-500">
                                Items
                            </p>

                            <p className="mt-1 text-sm">
                                {order.items.reduce(
                                    (total, item) =>
                                        total + item.quantity,
                                    0
                                )}
                            </p>
                        </div>

                    </div>

                    <Link
                        href={`/order-confirmation/${order.id}`}
                        className="mt-6 inline-block text-xs underline underline-offset-4"
                    >
                        View Order Details
                    </Link>

                </article>
            ))}

        </div>
    );
}
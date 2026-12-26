"use client";

import { useEffect, useState } from "react";

import { ShoppingBag, Clock, Truck, PackageCheck, } from "lucide-react";

import { getAdminOrders, updateOrderStatus, } from "@/lib/admin";

import { formatPrice } from "@/lib/cart";

import type { AdminOrdersResponse, } from "@/types/admin";

import type { Order, OrderStatus, } from "@/types/order";


const STATUS_TRANSITIONS: Record<
    OrderStatus,
    OrderStatus[]
> = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["processing", "cancelled"],
    processing: ["shipped", "cancelled"],
    shipped: ["delivered"],
    delivered: [],
    cancelled: [],
};

const STATUS_STYLES: Record<OrderStatus, string> = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-blue-100 text-blue-800",
    processing: "bg-purple-100 text-purple-800",
    shipped: "bg-sky-100 text-sky-800",
    delivered: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
};


export default function AdminDashboard() {

    const [data, setData] =
        useState<AdminOrdersResponse | null>(null);

    const [page, setPage] = useState(1);

    const [revision, setRevision] = useState(0);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");

    const [updatingId, setUpdatingId] =
        useState<string | null>(null);


    // Retrieve administrator order data.

    useEffect(() => {
        const controller = new AbortController();

        getAdminOrders(page, controller.signal)
            .then((result) => {
                if (!controller.signal.aborted) {
                    setData(result);
                }
            })
            .catch((err: unknown) => {

                if (controller.signal.aborted) return;

                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load orders"
                );

            });

        return () => controller.abort();

    }, [page, revision]);


    function refreshOrders() {
        setError("");
        setData(null);
        setRevision((current) => current + 1);
    }


    function changePage(nextPage: number) {
        setError("");
        setMessage("");
        setData(null);
        setPage(nextPage);
    }


    // Update customer order status.

    async function handleStatusChange(
        order: Order,
        status: OrderStatus
    ) {

        if (updatingId !== null) return;

        const confirmed = window.confirm(
            `Change order ${order.orderNumber} to ${status}?`
        );

        if (!confirmed) return;

        try {
            setUpdatingId(order.id);
            setError("");
            setMessage("");

            const result = await updateOrderStatus(
                order.id,
                {
                    orderStatus: status,
                    expectedStatus: order.orderStatus,
                }
            );

            setMessage(result.message);
            refreshOrders();

        } catch (err: unknown) {

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update order"
            );

        } finally {
            setUpdatingId(null);
        }
    }


    // Loading state.

    if (!data && !error) {
        return (
            <div className="py-20 text-center">
                <p className="text-sm text-gray-500">
                    Loading admin dashboard...
                </p>
            </div>
        );
    }


    // Initial error state.

    if (!data) {
        return (
            <div className="py-20 text-center">

                <p className="text-sm text-red-600">
                    {error}
                </p>

                <button
                    type="button"
                    onClick={refreshOrders}
                    className="mt-5 border border-black px-6 py-3 text-sm"
                >
                    Try Again
                </button>

            </div>
        );
    }


    const statistics = [
        {
            label: "Total Orders",
            value: data.stats.totalOrders,
            icon: ShoppingBag,
        },
        {
            label: "Pending Orders",
            value: data.stats.pendingOrders,
            icon: Clock,
        },
        {
            label: "Shipped Orders",
            value: data.stats.shippedOrders,
            icon: Truck,
        },
        {
            label: "Delivered Orders",
            value: data.stats.deliveredOrders,
            icon: PackageCheck,
        },
    ];


    return (
        <section className="space-y-10">

            {/* Dashboard Heading */}

            <div className="flex flex-wrap items-center justify-between gap-5">

                <div>
                    <p className="text-xs uppercase tracking-widest text-[#8B7355]">
                        Store Management
                    </p>

                    <h1 className="mt-3 text-4xl sm:text-5xl">
                        Overview
                    </h1>

                    <p className="mt-3 text-sm text-gray-500">
                        Manage and monitor STILTRA customer orders.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={refreshOrders}
                    disabled={updatingId !== null}
                    className="border border-[#111111] px-5 py-3 text-xs uppercase tracking-widest disabled:opacity-50"
                >
                    Refresh Orders
                </button>

            </div>


            {/* Dashboard Statistics */}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

                {statistics.map((stat) => {

                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="border border-[#E8E5DF] bg-white p-5 sm:p-7"
                        >

                            <Icon
                                size={23}
                                strokeWidth={1.5}
                                className="text-[#8B7355]"
                            />

                            <p className="mt-4 text-xs text-gray-500">
                                {stat.label}
                            </p>

                            <p className="mt-2 text-3xl font-medium">
                                {stat.value}
                            </p>

                        </div>
                    );

                })}

            </div>


            {/* Feedback Messages */}

            {message && (
                <p
                    role="status"
                    className="bg-green-50 p-4 text-sm text-green-800"
                >
                    {message}
                </p>
            )}

            {error && (
                <p
                    role="alert"
                    className="bg-red-50 p-4 text-sm text-red-700"
                >
                    {error}
                </p>
            )}


            {/* Order Management */}

            <div>

                <h2 className="mb-6 text-3xl">
                    Customer Orders
                </h2>

                {data.orders.length === 0 ? (

                    <div className="border border-[#E8E5DF] bg-white py-16 text-center">

                        <p className="text-sm text-gray-500">
                            No orders on this page.
                        </p>

                    </div>

                ) : (

                    <div className="space-y-5">

                        {data.orders.map((order) => {

                            const allowedStatuses =
                                STATUS_TRANSITIONS[order.orderStatus] ?? [];

                            const actions = allowedStatuses.filter(
                                (status) => {

                                    if (status === "cancelled") {
                                        return order.paymentStatus !== "paid";
                                    }

                                    return (
                                        order.paymentMethod === "cod" ||
                                        order.paymentStatus === "paid"
                                    );
                                }
                            );

                            return (
                                <article
                                    key={order.id}
                                    className="border border-[#E8E5DF] bg-white p-5 sm:p-7"
                                >

                                    <div className="flex flex-wrap items-start justify-between gap-4">

                                        <div>
                                            <h3 className="break-all text-base font-semibold">
                                                {order.orderNumber}
                                            </h3>

                                            <p className="mt-2 text-xs text-gray-500">
                                                {
                                                    new Date(
                                                        order.createdAt
                                                    ).toLocaleDateString("en-IN")
                                                }
                                            </p>
                                        </div>

                                        <span
                                            className={`px-3 py-1 text-xs font-medium capitalize ${STATUS_STYLES[order.orderStatus] ?? ""}`}
                                        >
                                            {order.orderStatus}
                                        </span>

                                    </div>


                                    {/* Customer Information */}

                                    <div className="mt-6 grid gap-5 border-b border-[#E8E5DF] pb-6 sm:grid-cols-3">

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Customer
                                            </p>

                                            <p className="mt-1 text-sm font-medium">
                                                {order.shippingAddress.fullName}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Order Total
                                            </p>

                                            <p className="mt-1 text-sm font-medium">
                                                {formatPrice(order.total)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-gray-500">
                                                Payment
                                            </p>

                                            <p className="mt-1 text-sm capitalize">
                                                {order.paymentMethod.toUpperCase()}
                                                {" · "}
                                                {order.paymentStatus}
                                            </p>
                                        </div>

                                    </div>


                                    {/* Expandable Order Details */}

                                    <details className="mt-5">

                                        <summary className="cursor-pointer text-sm font-medium">
                                            View Order Details
                                        </summary>

                                        <div className="mt-6 grid gap-6 md:grid-cols-2">

                                            {/* Ordered Products */}

                                            <div>
                                                <p className="mb-3 text-xs font-medium uppercase tracking-widest">
                                                    Ordered Products
                                                </p>

                                                <div className="space-y-4">

                                                    {order.items.map((item, index) => (
                                                        <div
                                                            key={`${item.product}-${index}`}
                                                            className="border-b border-[#E8E5DF] pb-3"
                                                        >

                                                            <p className="text-sm font-medium">
                                                                {item.name}
                                                            </p>

                                                            <p className="mt-1 text-xs text-gray-500">
                                                                Size: {item.size || "—"}
                                                                {" · "}
                                                                Colour: {item.color || "—"}
                                                            </p>

                                                            <p className="mt-1 text-xs">
                                                                Qty: {item.quantity}
                                                                {" · "}
                                                                {formatPrice(item.lineTotal)}
                                                            </p>

                                                        </div>
                                                    ))}

                                                </div>
                                            </div>


                                            {/* Shipping Address */}

                                            <div>

                                                <p className="mb-3 text-xs font-medium uppercase tracking-widest">
                                                    Shipping Address
                                                </p>

                                                <div className="space-y-1 break-words text-sm leading-6 text-gray-600">

                                                    <p>
                                                        {order.shippingAddress.fullName}
                                                    </p>

                                                    <p>
                                                        {order.shippingAddress.addressLine1}
                                                    </p>

                                                    {order.shippingAddress.addressLine2 && (
                                                        <p>
                                                            {order.shippingAddress.addressLine2}
                                                        </p>
                                                    )}

                                                    <p>
                                                        {order.shippingAddress.city},
                                                        {" "}
                                                        {order.shippingAddress.state}
                                                    </p>

                                                    <p>
                                                        {order.shippingAddress.pincode}
                                                    </p>

                                                    <p>
                                                        {order.shippingAddress.phone}
                                                    </p>

                                                    <p>
                                                        {order.shippingAddress.email}
                                                    </p>

                                                </div>

                                            </div>

                                        </div>

                                    </details>


                                    {/* Order Status Actions */}

                                    <div className="mt-6 flex flex-wrap gap-3">

                                        {actions.map((status) => (
                                            <button
                                                key={status}
                                                type="button"
                                                disabled={updatingId !== null}
                                                onClick={() =>
                                                    void handleStatusChange(
                                                        order,
                                                        status
                                                    )
                                                }
                                                className={
                                                    status === "cancelled"
                                                        ? "border border-red-300 px-5 py-3 text-xs capitalize text-red-700 disabled:opacity-50"
                                                        : "bg-[#111111] px-5 py-3 text-xs capitalize text-white disabled:opacity-50"
                                                }
                                            >
                                                {
                                                    updatingId === order.id
                                                        ? "Updating..."
                                                        : status === "cancelled"
                                                            ? "Cancel Order"
                                                            : `Mark as ${status}`
                                                }
                                            </button>
                                        ))}

                                        {actions.length === 0 && (
                                            <p className="text-xs text-gray-500">
                                                No further status updates available.
                                            </p>
                                        )}

                                    </div>

                                </article>
                            );

                        })}

                    </div>

                )}

            </div>


            {/* Pagination */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <button
                    type="button"
                    disabled={
                        page <= 1 ||
                        updatingId !== null
                    }
                    onClick={() => changePage(page - 1)}
                    className="border border-black px-5 py-3 text-xs disabled:opacity-30"
                >
                    Previous
                </button>

                <p className="text-sm text-gray-500">
                    Page {page} of {data.pagination.totalPages}
                </p>

                <button
                    type="button"
                    disabled={
                        page >= data.pagination.totalPages ||
                        updatingId !== null
                    }
                    onClick={() => changePage(page + 1)}
                    className="border border-black px-5 py-3 text-xs disabled:opacity-30"
                >
                    Next
                </button>

            </div>

        </section>
    );
}
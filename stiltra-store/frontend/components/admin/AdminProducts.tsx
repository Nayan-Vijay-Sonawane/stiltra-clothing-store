"use client";

import { useEffect, useState } from "react";

import Image from "next/image";

import ProductForm from "./ProductForm";

import {
    getAdminProducts,
    createAdminProduct,
    updateAdminProduct,
    updateAdminProductStatus,
} from "@/lib/admin-products";

import { formatPrice } from "@/lib/cart";

import type {
    AdminProduct,
    AdminProductsResponse,
    CreateAdminProductPayload,
} from "@/types/admin-product";


export default function AdminProducts() {

    const [data, setData] =
        useState<AdminProductsResponse | null>(null);

    const [page, setPage] = useState(1);

    const [revision, setRevision] = useState(0);

    const [editor, setEditor] =
        useState<AdminProduct | "new" | null>(null);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    const [message, setMessage] = useState("");


    // Retrieve products from the backend.

    useEffect(() => {
        const controller = new AbortController();

        getAdminProducts(page, controller.signal)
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
                        : "Unable to load products"
                );

            });

        return () => controller.abort();

    }, [page, revision]);


    function refreshProducts(nextPage = page) {
        setError("");
        setData(null);
        setPage(nextPage);
        setRevision((current) => current + 1);
    }


    // Create or update a product.

    async function handleSave(
        payload: CreateAdminProductPayload
    ) {

        if (!editor || saving) return;

        try {
            setSaving(true);
            setError("");
            setMessage("");

            if (editor === "new") {

                const result = await createAdminProduct(
                    payload
                );

                setMessage(result.message);
                setEditor(null);
                refreshProducts(1);

            } else {

                // The existing product slug must not change.

                const { slug: _slug, ...fields } = payload;

                const result = await updateAdminProduct(
                    editor.id,
                    fields
                );

                setMessage(result.message);
                setEditor(null);
                refreshProducts();

            }

        } catch (err: unknown) {

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to save product"
            );

        } finally {
            setSaving(false);
        }
    }


    // Publish or deactivate a product.

    async function handleVisibility(
        product: AdminProduct
    ) {

        if (saving) return;

        const isActive = !product.isActive;

        const confirmed = window.confirm(
            `${isActive ? "Publish" : "Deactivate"} ${product.name}?`
        );

        if (!confirmed) return;

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const result = await updateAdminProductStatus(
                product.id,
                isActive
            );

            setMessage(result.message);

            refreshProducts();

        } catch (err: unknown) {

            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update product visibility"
            );

        } finally {
            setSaving(false);
        }
    }


    // Loading and initial error states.

    if (!data) {
        return (
            <div className="py-20 text-center">

                <p className="text-sm text-gray-500">
                    {error || "Loading product catalogue..."}
                </p>

                {error && (
                    <button
                        type="button"
                        onClick={() => refreshProducts()}
                        className="mt-5 border border-black px-6 py-3 text-sm"
                    >
                        Try Again
                    </button>
                )}

            </div>
        );
    }


    return (
        <section className="space-y-8">

            {/* Page Heading */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                    <p className="text-xs uppercase tracking-widest text-[#8B7355]">
                        Catalogue Management
                    </p>

                    <h1 className="mt-3 text-4xl sm:text-5xl">
                        Products
                    </h1>

                    <p className="mt-3 text-sm text-gray-500">
                        Manage your STILTRA product collection.
                    </p>

                </div>


                <button
                    type="button"
                    disabled={saving}
                    onClick={() => {
                        setMessage("");
                        setError("");
                        setEditor("new");
                    }}
                    className="bg-[#111111] px-6 py-3 text-sm text-white disabled:opacity-50"
                >
                    + Add Product
                </button>

            </div>


            {/* Feedback */}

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


            {/* Create / Edit Product Form */}

            {editor !== null && (
                <ProductForm
                    key={
                        editor === "new"
                            ? "new"
                            : editor.id
                    }
                    product={
                        editor === "new"
                            ? undefined
                            : editor
                    }
                    saving={saving}
                    onSave={handleSave}
                    onCancel={() => {
                        setEditor(null);
                        setError("");
                    }}
                />
            )}


            {/* Product Count */}

            <div className="flex items-center justify-between border-b border-[#E8E5DF] pb-4">

                <h2 className="text-sm font-medium uppercase tracking-widest">
                    All Products
                </h2>

                <p className="text-sm text-gray-500">
                    {data.pagination.totalProducts} products
                </p>

            </div>


            {/* Product Listing */}

            {data.products.length === 0 ? (

                <div className="border border-[#E8E5DF] bg-white py-16 text-center">

                    <p className="text-sm text-gray-500">
                        No products on this page.
                    </p>

                </div>

            ) : (

                <div className="space-y-4">

                    {data.products.map((product) => (

                        <article
                            key={product.id}
                            className="border border-[#E8E5DF] bg-white p-5"
                        >

                            <div className="flex flex-wrap items-center gap-5">

                                {/* Product Image */}

                                <div className="relative h-28 w-20 shrink-0 overflow-hidden bg-[#E8E5DF]">

                                    {product.image.startsWith("/images/") && (
                                        <Image
                                            src={product.image}
                                            alt={product.name}
                                            fill
                                            sizes="80px"
                                            className="object-cover"
                                        />
                                    )}

                                </div>


                                {/* Product Information */}

                                <div className="min-w-0 flex-1">

                                    <p className="text-sm font-medium">
                                        {product.name}
                                    </p>

                                    <p className="mt-1 text-xs capitalize text-gray-500">
                                        {product.audience}
                                        {" · "}
                                        {product.category}
                                    </p>

                                    <p className="mt-2 text-sm font-semibold">
                                        {formatPrice(product.price)}
                                    </p>

                                    <p className="mt-2 text-xs text-gray-500">
                                        Recorded stock:{" "}
                                        {product.stockQuantity === null
                                            ? "Not tracked"
                                            : product.stockQuantity}
                                    </p>

                                </div>


                                {/* Product Status */}

                                <div className="flex flex-col items-start gap-2">

                                    <span
                                        className={
                                            product.isActive
                                                ? "bg-green-100 px-3 py-1 text-xs text-green-800"
                                                : "bg-gray-100 px-3 py-1 text-xs text-gray-700"
                                        }
                                    >
                                        {product.isActive
                                            ? "Active"
                                            : "Hidden"}
                                    </span>

                                    {product.isNewArrival && (
                                        <span className="bg-[#E8E5DF] px-3 py-1 text-xs">
                                            New Arrival
                                        </span>
                                    )}

                                </div>

                            </div>


                            {/* Product Actions */}

                            <div className="mt-4 flex flex-wrap gap-3 border-t border-[#E8E5DF] pt-4">

                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => {
                                        setError("");
                                        setMessage("");
                                        setEditor(product);

                                        window.scrollTo({
                                            top: 0,
                                            behavior: "smooth",
                                        });
                                    }}
                                    className="border border-black px-5 py-2 text-xs disabled:opacity-50"
                                >
                                    Edit Product
                                </button>

                                <button
                                    type="button"
                                    disabled={
                                        saving ||
                                        editor !== null
                                    }
                                    onClick={() =>
                                        void handleVisibility(product)
                                    }
                                    className={
                                        product.isActive
                                            ? "border border-red-300 px-5 py-2 text-xs text-red-700 disabled:opacity-50"
                                            : "bg-[#111111] px-5 py-2 text-xs text-white disabled:opacity-50"
                                    }
                                >
                                    {product.isActive
                                        ? "Deactivate"
                                        : "Publish"}
                                </button>

                            </div>

                        </article>

                    ))}

                </div>

            )}


            {/* Pagination */}

            <div className="flex items-center justify-between gap-3">

                <button
                    type="button"
                    disabled={
                        page <= 1 ||
                        saving ||
                        editor !== null
                    }
                    onClick={() =>
                        refreshProducts(page - 1)
                    }
                    className="border border-black px-4 py-3 text-xs disabled:opacity-30"
                >
                    Previous
                </button>

                <p className="text-xs text-gray-500">
                    Page {page} of {data.pagination.totalPages}
                </p>

                <button
                    type="button"
                    disabled={
                        page >= data.pagination.totalPages ||
                        saving ||
                        editor !== null
                    }
                    onClick={() =>
                        refreshProducts(page + 1)
                    }
                    className="border border-black px-4 py-3 text-xs disabled:opacity-30"
                >
                    Next
                </button>

            </div>

        </section>
    );
}
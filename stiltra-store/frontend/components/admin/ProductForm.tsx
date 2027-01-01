"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import type { AdminProduct, CreateAdminProductPayload } from "@/types/admin-product";


interface ProductFormProps {
    product?: AdminProduct;

    saving: boolean;

    onSave: (
        payload: CreateAdminProductPayload
    ) => Promise<void>;

    onCancel: () => void;
}


interface FormValues {
    name: string;
    slug: string;
    category: string;
    audience: "men" | "women";

    price: string;
    originalPrice: string;

    image: string;
    images: string;

    description: string;

    sizes: string;
    colors: string;

    stockQuantity: string;

    isNewArrival: boolean;
}


function createFormValues(
    product?: AdminProduct
): FormValues {

    return {
        name: product?.name ?? "",
        slug: product?.slug ?? "",
        category: product?.category ?? "",
        audience: product?.audience ?? "men",

        price: product
            ? String(product.price)
            : "",

        originalPrice:
            product?.originalPrice != null
                ? String(product.originalPrice)
                : "",

        image: product?.image ?? "",

        images: product?.images.join(", ") ?? "",

        description: product?.description ?? "",

        sizes: product?.sizes.join(", ") ?? "",

        colors: product?.colors.join(", ") ?? "",

        stockQuantity:
            product?.stockQuantity != null
                ? String(product.stockQuantity)
                : "",

        isNewArrival: product?.isNewArrival ?? false,
    };
}


function splitValues(value: string): string[] {

    return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
}


export default function ProductForm({
    product,
    saving,
    onSave,
    onCancel,
}: ProductFormProps) {

    const [form, setForm] = useState<FormValues>(
        () => createFormValues(product)
    );


    function updateField<K extends keyof FormValues>(
        key: K,
        value: FormValues[K]
    ) {
        setForm((current) => ({
            ...current,
            [key]: value,
        }));
    }


    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving) return;

        void onSave({
            name: form.name.trim(),
            slug: form.slug.trim(),
            category: form.category.trim(),
            audience: form.audience,

            price: Number(form.price),

            originalPrice:
                form.originalPrice.trim() === ""
                    ? null
                    : Number(form.originalPrice),

            image: form.image.trim(),

            images: splitValues(form.images),

            description: form.description.trim(),

            sizes: splitValues(form.sizes),

            colors: splitValues(form.colors),

            stockQuantity:
                form.stockQuantity.trim() === ""
                    ? null
                    : Number(form.stockQuantity),

            isNewArrival: form.isNewArrival,
        });
    }


    const inputStyles =
        "w-full border border-[#E8E5DF] bg-white " +
        "px-4 py-3 text-sm outline-none " +
        "focus:border-black disabled:opacity-50";


    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-6 border border-[#E8E5DF] bg-white p-6 sm:p-8"
        >

            <div>
                <h2 className="text-3xl">
                    {product ? "Edit Product" : "Add Product"}
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    Complete your product information.
                </p>
            </div>


            {/* Product Information */}

            <div className="grid gap-5 md:grid-cols-2">

                <label className="space-y-2">

                    <span className="text-sm font-medium">
                        Product Name
                    </span>

                    <input
                        required
                        value={form.name}
                        onChange={(event) =>
                            updateField(
                                "name",
                                event.target.value
                            )
                        }
                        className={inputStyles}
                    />

                </label>


                <label className="space-y-2">

                    <span className="text-sm font-medium">
                        Product Slug
                    </span>

                    <input
                        required
                        readOnly={Boolean(product)}
                        pattern="[a-z0-9]+(-[a-z0-9]+)*"
                        title="Lowercase letters, numbers and hyphens only"
                        value={form.slug}
                        onChange={(event) =>
                            updateField(
                                "slug",
                                event.target.value
                            )
                        }
                        placeholder="essential-cotton-polo"
                        className={inputStyles}
                    />

                    {product && (
                        <span className="text-xs text-gray-500">
                            Existing product URLs are preserved.
                        </span>
                    )}

                </label>


                <label className="space-y-2">

                    <span className="text-sm font-medium">
                        Category
                    </span>

                    <input
                        required
                        value={form.category}
                        onChange={(event) =>
                            updateField(
                                "category",
                                event.target.value
                            )
                        }
                        placeholder="T-Shirts"
                        className={inputStyles}
                    />

                </label>


                <label className="space-y-2">

                    <span className="text-sm font-medium">
                        Collection
                    </span>

                    <select
                        value={form.audience}
                        onChange={(event) =>
                            updateField(
                                "audience",
                                event.target.value as "men" | "women"
                            )
                        }
                        className={inputStyles}
                    >
                        <option value="men">Men</option>
                        <option value="women">Women</option>
                    </select>

                </label>


                {/* Pricing */}

                <label className="space-y-2">

                    <span className="text-sm font-medium">
                        Selling Price (₹)
                    </span>

                    <input
                        required
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={form.price}
                        onChange={(event) =>
                            updateField(
                                "price",
                                event.target.value
                            )
                        }
                        className={inputStyles}
                    />

                </label>


                <label className="space-y-2">

                    <span className="text-sm font-medium">
                        Original Price (Optional)
                    </span>

                    <input
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={form.originalPrice}
                        onChange={(event) =>
                            updateField(
                                "originalPrice",
                                event.target.value
                            )
                        }
                        className={inputStyles}
                    />

                </label>


                {/* Product Variants */}

                <label className="space-y-2">

                    <span className="text-sm font-medium">
                        Sizes
                    </span>

                    <input
                        value={form.sizes}
                        onChange={(event) =>
                            updateField(
                                "sizes",
                                event.target.value
                            )
                        }
                        placeholder="S, M, L, XL"
                        className={inputStyles}
                    />

                </label>


                <label className="space-y-2">

                    <span className="text-sm font-medium">
                        Colours
                    </span>

                    <input
                        value={form.colors}
                        onChange={(event) =>
                            updateField(
                                "colors",
                                event.target.value
                            )
                        }
                        placeholder="Black, White"
                        className={inputStyles}
                    />

                </label>


                {/* Inventory */}

                <label className="space-y-2">

                    <span className="text-sm font-medium">
                        Recorded Stock Quantity
                    </span>

                    <input
                        type="number"
                        min="0"
                        step="1"
                        max="1000000"
                        value={form.stockQuantity}
                        onChange={(event) =>
                            updateField(
                                "stockQuantity",
                                event.target.value
                            )
                        }
                        placeholder="Leave blank if untracked"
                        className={inputStyles}
                    />

                    <span className="text-xs text-gray-500">
                        Manual count. Not deducted automatically at checkout.
                    </span>

                </label>

            </div>


            {/* Product Images */}

            <label className="block space-y-2">

                <span className="text-sm font-medium">
                    Main Product Image
                </span>

                <input
                    required
                    value={form.image}
                    onChange={(event) =>
                        updateField(
                            "image",
                            event.target.value
                        )
                    }
                    placeholder="/images/products/mens-polo.png"
                    className={inputStyles}
                />

            </label>


            <label className="block space-y-2">

                <span className="text-sm font-medium">
                    Additional Images (comma-separated)
                </span>

                <textarea
                    rows={3}
                    value={form.images}
                    onChange={(event) =>
                        updateField(
                            "images",
                            event.target.value
                        )
                    }
                    placeholder="/images/products/polo-front.png, /images/products/polo-back.png"
                    className={inputStyles}
                />

            </label>


            {/* Product Description */}

            <label className="block space-y-2">

                <span className="text-sm font-medium">
                    Product Description
                </span>

                <textarea
                    required
                    maxLength={4000}
                    rows={5}
                    value={form.description}
                    onChange={(event) =>
                        updateField(
                            "description",
                            event.target.value
                        )
                    }
                    className={inputStyles}
                />

            </label>


            {/* New Arrival */}

            <label className="flex items-center gap-3">

                <input
                    type="checkbox"
                    checked={form.isNewArrival}
                    onChange={(event) =>
                        updateField(
                            "isNewArrival",
                            event.target.checked
                        )
                    }
                    className="h-4 w-4 accent-black"
                />

                <span className="text-sm">
                    Mark as New Arrival
                </span>

            </label>


            {/* Form Actions */}

            <div className="flex flex-wrap gap-3">

                <button
                    type="submit"
                    disabled={saving}
                    className="bg-[#111111] px-8 py-3 text-sm text-white disabled:opacity-50"
                >
                    {saving
                        ? "Saving..."
                        : product
                            ? "Update Product"
                            : "Create Product"}
                </button>

                <button
                    type="button"
                    disabled={saving}
                    onClick={onCancel}
                    className="border border-black px-8 py-3 text-sm disabled:opacity-50"
                >
                    Cancel
                </button>

            </div>

        </form>
    );
}
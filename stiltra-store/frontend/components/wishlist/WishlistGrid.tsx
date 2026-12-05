"use client";

import ProductCard from "@/components/products/ProductCard";
import { useWishlist } from "@/features/wishlist/wishlist-context";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function WishlistGrid() {
    const {
        products,
        status,
        error,
        refreshWishlist,
    } = useWishlist();

    const router = useRouter();

    useEffect(() => {
        if (status === "unauthenticated") {
            router.replace(
                "/account/login?redirect=/wishlist"
            );
        }
    }, [status, router]);

    if (status === "loading") {
        return (
            <div className="py-20 text-center">
                <p className="text-sm text-gray-500">
                    Loading your wishlist...
                </p>
            </div>
        );
    }

    if (status === "unauthenticated") {
        return (
            <div className="py-20 text-center">
                <h2 className="text-xl font-medium">
                    Sign in to view your wishlist
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    Your saved products are waiting for you.
                </p>

                <a
                    href="/account/login?redirect=/wishlist"
                    className="mt-6 inline-block bg-[#111111] px-8 py-3 text-sm text-white"
                >
                    Sign In
                </a>
            </div>
        );
    }

    if (status === "error") {
        return (
            <div className="py-20 text-center">
                <p className="text-sm text-red-600">
                    {error}
                </p>

                <button
                    onClick={() => void refreshWishlist()}
                    className="mt-5 border border-black px-6 py-3 text-sm"
                >
                    Try Again
                </button>
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="py-20 text-center">
                <div className="text-5xl">♡</div>

                <h2 className="mt-5 text-xl font-medium">
                    Your wishlist is empty
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                    Save the styles you love and find them here later.
                </p>

                <a
                    href="/men"
                    className="mt-6 inline-block bg-[#111111] px-8 py-3 text-sm !text-white"
                >
                    Explore Collection
                </a>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}
                />
            ))}
        </div>
    );
}
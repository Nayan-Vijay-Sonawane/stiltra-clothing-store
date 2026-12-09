"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useWishlist } from "@/features/wishlist/wishlist-context";

interface WishlistButtonProps {
    productId: string;
    className?: string;
}

export default function WishlistButton({
    productId,
    className = "",
}: WishlistButtonProps) {
    const router = useRouter();

    const {
        isWishlisted,
        addProduct,
        removeProduct,
        status,
    } = useWishlist();

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const saved = isWishlisted(productId);

    async function handleToggle(
        event: React.MouseEvent<HTMLButtonElement>
    ) {
        event.preventDefault();
        event.stopPropagation();

        if (loading) return;

        if (status === "unauthenticated") {
            router.push(
                "/account/login?redirect=/wishlist"
            );
            return;
        }

        if (status !== "ready") {
        setMessage(
            "Wishlist is unavailable. Please refresh and try again."
        );
        return;
        }

        setLoading(true);
        setMessage("");

        try {
            if (saved) {
                await removeProduct(productId);
                setMessage("Removed from wishlist");
            } else {
                await addProduct(productId);
                setMessage("Added to wishlist");
            }
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to update wishlist"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className={className}>
            <button
                type="button"
                onClick={handleToggle}
                disabled={loading || status === "loading"}
                aria-label={
                    saved
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                }
                aria-pressed={saved}
                title={
                    saved
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                }
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow-sm transition hover:scale-105 disabled:opacity-50"
            >
                <span
                    className={
                        saved
                            ? "text-red-600"
                            : "text-gray-700"
                    }
                >
                    {saved ? "♥" : "♡"}
                </span>
            </button>

            {message && (
            <p
                role="status"
                className="mt-2 max-w-40 text-xs text-gray-600"
            >
                {message}
            </p>
            )}
        </div>
    );
}
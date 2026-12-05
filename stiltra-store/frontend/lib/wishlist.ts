import type { Product } from "@/types/product";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface WishlistResponse {
    success: boolean;
    message?: string;
    count?: number;
    products?: Product[];
}

async function wishlistRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    if (!API_URL) {
        throw new Error("NEXT_PUBLIC_API_URL is not configured");
    }

    const response = await fetch(
        `${API_URL}/wishlist${endpoint}`,
        {
            ...options,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                ...options.headers,
            },
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Something went wrong"
        );
    }

    return data as T;
}

export async function getWishlist(): Promise<Product[]> {
    const data = await wishlistRequest<WishlistResponse>("");

    return data.products ?? [];
}

export async function addToWishlist(
    productId: string
): Promise<void> {
    await wishlistRequest<WishlistResponse>(
        `/${encodeURIComponent(productId)}`,
        {
            method: "POST",
        }
    );
}

export async function removeFromWishlist(
    productId: string
): Promise<void> {
    await wishlistRequest<WishlistResponse>(
        `/${encodeURIComponent(productId)}`,
        {
            method: "DELETE",
        }
    );
}
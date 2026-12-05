"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

import type { Product } from "@/types/product";

import {
    getWishlist,
    addToWishlist as addWishlistItem,
    removeFromWishlist as removeWishlistItem,
} from "@/lib/wishlist";

type WishlistStatus =
    | "loading"
    | "ready"
    | "unauthenticated"
    | "error";

interface WishlistContextType {
    products: Product[];
    status: WishlistStatus;
    error: string;
    isWishlisted: (productId: string) => boolean;
    addProduct: (productId: string) => Promise<void>;
    removeProduct: (productId: string) => Promise<void>;
    refreshWishlist: () => Promise<void>;
}

const WishlistContext =
    createContext<WishlistContextType | undefined>(
        undefined
    );

export function WishlistProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [products, setProducts] = useState<Product[]>([]);
    const [status, setStatus] = useState<WishlistStatus>("loading");
    const [error, setError] = useState("");

    const refreshWishlist = useCallback(async () => {
        setStatus("loading");
        setError("");

        try {
            const items = await getWishlist();

            setProducts(items);
            setStatus("ready");
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Unable to load wishlist";

            if (
                message.toLowerCase().includes("authentication") ||
                message.toLowerCase().includes("session")
            ) {
                setProducts([]);
                setStatus("unauthenticated");
            } else {
                setError(message);
                setStatus("error");
            }
        }
    }, []);

    useEffect(() => {
        void refreshWishlist();
    }, [refreshWishlist]);

    const isWishlisted = useCallback(
        (productId: string) => {
            return products.some(
                (product) => product.id === productId
            );
        },
        [products]
    );

    const addProduct = useCallback(
        async (productId: string) => {
            await addWishlistItem(productId);
            await refreshWishlist();
        },
        [refreshWishlist]
    );

    const removeProduct = useCallback(
        async (productId: string) => {
            await removeWishlistItem(productId);
            await refreshWishlist();
        },
        [refreshWishlist]
    );

    return (
        <WishlistContext.Provider
            value={{
                products,
                status,
                error,
                isWishlisted,
                addProduct,
                removeProduct,
                refreshWishlist,
            }}
        >
            {children}
        </WishlistContext.Provider>
    );
}

export function useWishlist() {
    const context = useContext(WishlistContext);

    if (!context) {
        throw new Error(
            "useWishlist must be used inside WishlistProvider"
        );
    }

    return context;
}
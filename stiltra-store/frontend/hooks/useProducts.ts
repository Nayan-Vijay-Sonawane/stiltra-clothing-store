"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/types/product";
import {
  getProducts,
  type ProductFilters,
} from "@/lib/product";

export function useProducts(
  filters: ProductFilters = {}
) {
  const {
    audience,
    category,
    search,
    newArrivals,
  } = filters;

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    setIsLoading(true);
    setError(null);

    getProducts(
      { audience, category, search, newArrivals },
      { signal: controller.signal }
    )
      .then(setProducts)
      .catch((error) => {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load products"
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [audience, category, search, newArrivals]);

  return {
    products,
    isLoading,
    error,
  };
}
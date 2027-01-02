import { adminRequest } from "@/lib/admin";

import type {
    AdminProductFields,
    CreateAdminProductPayload,
    AdminProductsResponse,
    AdminProductMutationResponse,
    UpdateAdminProductPayload,
} from "@/types/admin-product";


export async function getAdminProducts(
    page = 1,
    signal?: AbortSignal
): Promise<AdminProductsResponse> {

    return adminRequest<AdminProductsResponse>(
        `/products?page=${page}`,
        { signal }
    );
}


export async function createAdminProduct(
    payload: CreateAdminProductPayload
): Promise<AdminProductMutationResponse> {

    return adminRequest<AdminProductMutationResponse>(
        "/products",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
            },

            body: JSON.stringify(payload),
        }
    );
}


export async function updateAdminProduct(
    productId: string,
    payload: UpdateAdminProductPayload
): Promise<AdminProductMutationResponse> {

    return adminRequest<AdminProductMutationResponse>(
        `/products/${encodeURIComponent(productId)}`,
        {
            method: "PUT",

            headers: {
                "Content-Type": "application/json",
            },

            body: JSON.stringify(payload),
        }
    );
}


export async function updateAdminProductStatus(
    productId: string,
    isActive: boolean
): Promise<AdminProductMutationResponse> {

    return adminRequest<AdminProductMutationResponse>(
        `/products/${encodeURIComponent(productId)}/status`,
        {
            method: "PATCH",

            headers: {
                "Content-Type": "application/json",
            },

            body: JSON.stringify({ isActive }),
        }
    );
}
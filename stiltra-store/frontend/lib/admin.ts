import type { AdminOrdersResponse, UpdateOrderStatusPayload, UpdateOrderStatusResponse, } from "@/types/admin";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function adminRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {

    if (!API_URL) {
        throw new Error(
            "NEXT_PUBLIC_API_URL is not configured"
        );
    }

    const response = await fetch(
        `${API_URL}/admin${endpoint}`,
        {
            ...options,
            credentials: "include",
            cache: "no-store",
        }
    );

    const data = await response.json()
        .catch(() => null);

    if (!response.ok) {
        throw new Error(
            data?.message || "Admin request failed"
        );
    }

    if (!data) {
        throw new Error("Invalid server response");
    }

    return data as T;
}


export async function getAdminOrders(
    page = 1,
    signal?: AbortSignal
): Promise<AdminOrdersResponse> {

    return adminRequest<AdminOrdersResponse>(
        `/orders?page=${page}`,
        { signal }
    );
}


export async function updateOrderStatus(
    orderId: string,
    payload: UpdateOrderStatusPayload
): Promise<UpdateOrderStatusResponse> {

    return adminRequest<UpdateOrderStatusResponse>(
        `/orders/${encodeURIComponent(orderId)}/status`,
        {
            method: "PATCH",

            headers: {
                "Content-Type": "application/json",
            },

            body: JSON.stringify(payload),
        }
    );
}
import type {
    CreateOrderPayload,
    CreateOrderResponse,
    Order,
} from "@/types/order";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function orderRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    if (!API_URL) {
        throw new Error(
            "NEXT_PUBLIC_API_URL is not configured"
        );
    }

    const response = await fetch(
        `${API_URL}/orders${endpoint}`,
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
            data.message || "Unable to process order request"
        );
    }

    return data as T;
}

export async function createOrder(
    payload: CreateOrderPayload
): Promise<CreateOrderResponse> {
    return orderRequest<CreateOrderResponse>("", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

export async function getMyOrders(): Promise<Order[]> {
    const data = await orderRequest<{
        success: boolean;
        orders: Order[];
    }>("/my");

    return data.orders ?? [];
}

export async function getOrderById(
    orderId: string
): Promise<Order> {
    const data = await orderRequest<{
        success: boolean;
        order: Order;
    }>(
        `/${encodeURIComponent(orderId)}`
    );

    return data.order;
}
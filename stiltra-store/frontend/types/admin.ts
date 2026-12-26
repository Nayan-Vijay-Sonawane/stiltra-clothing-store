import type { Order, OrderStatus, } from "@/types/order";

export interface AdminStats {
    totalOrders: number;
    pendingOrders: number;
    shippedOrders: number;
    deliveredOrders: number;
}

export interface AdminPagination {
    page: number;
    limit: number;
    totalPages: number;
}

export interface AdminOrdersResponse {
    success: boolean;
    stats: AdminStats;
    pagination: AdminPagination;
    orders: Order[];
}

export interface UpdateOrderStatusPayload {
    orderStatus: OrderStatus;
    expectedStatus: OrderStatus;
}

export interface UpdateOrderStatusResponse {
    success: boolean;
    message: string;

    order: {
        id: string;
        orderStatus: OrderStatus;
    };
}
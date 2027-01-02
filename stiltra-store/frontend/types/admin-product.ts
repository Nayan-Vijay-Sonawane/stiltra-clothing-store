export interface AdminProductFields {
    name: string;
    category: string;
    audience: "men" | "women";

    price: number;
    originalPrice: number | null;

    image: string;
    images: string[];

    description: string;

    sizes: string[];
    colors: string[];

    stockQuantity: number | null;

    isNewArrival: boolean;
}


export interface AdminProduct extends AdminProductFields {
    id: string;
    slug: string;
    isActive: boolean;
}


export interface CreateAdminProductPayload
    extends AdminProductFields {

    slug: string;
}


export interface AdminProductsResponse {
    success: boolean;

    products: AdminProduct[];

    pagination: {
        page: number;
        limit: number;
        totalProducts: number;
        totalPages: number;
    };
}


export interface AdminProductMutationResponse {
    success: boolean;
    message: string;
    id: string;
}

export interface UpdateAdminProductPayload
    extends AdminProductFields {

    expectedStockQuantity: number | null;
}
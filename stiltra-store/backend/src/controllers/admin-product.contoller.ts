import type { Request, Response } from "express";

import Product from "../models/Product";


// Custom validation error.

class ProductInputError extends Error {
    status: number;

    constructor(message: string, status = 400) {
        super(message);
        this.status = status;
    }
}


// Validate MongoDB product ID.

function isProductId(value: unknown): value is string {
    return (
        typeof value === "string" &&
        /^[a-fA-F0-9]{24}$/.test(value)
    );
}


// Validate request body.

function readBody(value: unknown): Record<string, unknown> {
    if (
        !value ||
        typeof value !== "object" ||
        Array.isArray(value)
    ) {
        throw new ProductInputError("Invalid product information");
    }

    return value as Record<string, unknown>;
}


// Validate text fields.

function readText(
    value: unknown,
    field: string,
    maxLength: number
): string {
    if (
        typeof value !== "string" ||
        value.trim().length === 0 ||
        value.trim().length > maxLength
    ) {
        throw new ProductInputError(
            `Please provide a valid ${field}`
        );
    }

    return value.trim();
}


// Validate product images.
//
// Today we only support images stored inside:
// frontend/public/images/products/

function readImagePath(value: unknown): string {
    const path = readText(value, "image path", 250);

    const validPath =
        /^\/images\/products\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(jpe?g|png|webp|avif)$/i;

    if (!validPath.test(path)) {
        throw new ProductInputError(
            "Image must be a valid local product image path"
        );
    }

    return path;
}


// Validate arrays of sizes and colours.

function readTextArray(
    value: unknown,
    field: string,
    maxItems = 30
): string[] {
    if (
        !Array.isArray(value) ||
        value.length > maxItems
    ) {
        throw new ProductInputError(
            `Invalid ${field}`
        );
    }

    return [
        ...new Set(
            value.map((item) =>
                readText(item, field, 50)
            )
        ),
    ];
}


// Validate prices.

function readPrice(
    value: unknown,
    field: string
): number {
    if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value <= 0 ||
        value > 1000000 ||
        Math.abs(
            value * 100 - Math.round(value * 100)
        ) > 0.000001
    ) {
        throw new ProductInputError(
            `Please provide a valid ${field}`
        );
    }

    return value;
}


// Validate and extract editable product fields.

function readProductFields(
    body: Record<string, unknown>
) {
    const name = readText(body.name, "product name", 120);

    const category = readText(body.category, "category", 80);

    const audience = body.audience;

    if (audience !== "men" && audience !== "women") {
        throw new ProductInputError(
            "Invalid product audience"
        );
    }

    const price = readPrice(body.price, "price");

    const originalPrice =
        body.originalPrice == null
            ? null
            : readPrice(
                body.originalPrice,
                "original price"
            );

    if (
        originalPrice !== null &&
        originalPrice <= price
    ) {
        throw new ProductInputError(
            "Original price must be greater than selling price"
        );
    }

    const image = readImagePath(body.image);

    if (
        !Array.isArray(body.images) ||
        body.images.length > 10
    ) {
        throw new ProductInputError(
            "Invalid product gallery"
        );
    }

    const images = [
        ...new Set(
            body.images.map(readImagePath)
        ),
    ];

    const description = readText(
        body.description,
        "description",
        4000
    );

    const sizes = readTextArray(body.sizes, "sizes");

    const colors = readTextArray(body.colors, "colours");

    const stockQuantity = body.stockQuantity ?? null;

    if (
        stockQuantity !== null &&
        (
            typeof stockQuantity !== "number" ||
            !Number.isSafeInteger(stockQuantity) ||
            stockQuantity < 0 ||
            stockQuantity > 1000000
        )
    ) {
        throw new ProductInputError(
            "Stock must be a non-negative integer"
        );
    }

    const isNewArrival = body.isNewArrival;

    if (typeof isNewArrival !== "boolean") {
        throw new ProductInputError(
            "Invalid new arrival value"
        );
    }

    return {
        name,
        category,
        audience,
        price,
        originalPrice,
        image,
        images,
        description,
        sizes,
        colors,
        stockQuantity,
        isNewArrival,
    };
}


// Handle API errors.

function sendError(
    res: Response,
    error: unknown
): void {
    if (error instanceof ProductInputError) {
        res.status(error.status).json({
            success: false,
            message: error.message,
        });

        return;
    }

    // MongoDB duplicate unique-index error.

    if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === 11000
    ) {
        res.status(409).json({
            success: false,
            message: "A product with this slug already exists",
        });

        return;
    }

    res.status(500).json({
        success: false,
        message: "Unable to process product request",
    });
}


// GET /api/v1/admin/products

export const getAdminProducts = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const pageValue = req.query.page ?? "1";

        if (
            typeof pageValue !== "string" ||
            !/^[1-9]\d*$/.test(pageValue)
        ) {
            throw new ProductInputError(
                "Invalid page number"
            );
        }

        const page = Number(pageValue);
        const limit = 20;

        if (!Number.isSafeInteger(page) || page > 10000) {
            throw new ProductInputError(
                "Invalid page number"
            );
        }

        const [documents, totalProducts] = await Promise.all([

            Product.find()
                .sort({ createdAt: -1, _id: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Product.countDocuments(),

        ]);

        const products = [];

        for (const product of documents) {
            products.push({
                id: String(product._id),
                name: product.name,
                slug: product.slug,
                category: product.category,
                audience: product.audience,
                price: product.price,
                originalPrice: product.originalPrice ?? null,
                image: product.image,
                images: product.images ?? [],
                description: product.description,
                sizes: product.sizes ?? [],
                colors: product.colors ?? [],
                stockQuantity: product.stockQuantity ?? null,
                isNewArrival: product.isNewArrival === true,
                isActive: product.isActive === true,
            });
        }

        res.status(200).json({
            success: true,

            products,

            pagination: {
                page,
                limit,
                totalProducts,
                totalPages: Math.max(
                    1,
                    Math.ceil(totalProducts / limit)
                ),
            },
        });

    } catch (error) {
        sendError(res, error);
    }
};


// POST /api/v1/admin/products

export const createAdminProduct = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const body = readBody(req.body);

        const slug = readText(
            body.slug,
            "product slug",
            120
        ).toLowerCase();

        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
            throw new ProductInputError(
                "Slug must contain lowercase letters, numbers and hyphens"
            );
        }

        const {
            originalPrice,
            ...fields
        } = readProductFields(body);

        if (await Product.exists({ slug })) {
            throw new ProductInputError(
                "A product with this slug already exists",
                409
            );
        }

        const product = await Product.create({
            ...fields,

            ...(originalPrice !== null
                ? { originalPrice }
                : {}),

            slug,

            // New products are initially hidden.

            isActive: false,
        });

        res.status(201).json({
            success: true,
            message: "Product created successfully",

            id: String(product._id),
        });

    } catch (error) {
        sendError(res, error);
    }
};


// PUT /api/v1/admin/products/:productId

export const updateAdminProduct = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const productId = req.params.productId;

        if (!isProductId(productId)) {
            throw new ProductInputError(
                "Invalid product ID"
            );
        }

        const body = readBody(req.body);

        const {
            originalPrice,
            ...fields
        } = readProductFields(body);

        // Remove original price when no discount is configured.

        const update =
            originalPrice === null
                ? {
                    $set: fields,
                    $unset: { originalPrice: 1 },
                }
                : {
                    $set: {
                        ...fields,
                        originalPrice,
                    },
                };

        const expectedStockQuantity = req.body.expectedStockQuantity;

        if (
            expectedStockQuantity !== null &&
            (
                typeof expectedStockQuantity !== "number" ||
                !Number.isInteger(expectedStockQuantity) ||
                expectedStockQuantity < 0 ||
                expectedStockQuantity > 1000000
            )
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid expected stock quantity",
            });
            return;
        }

        const product = await Product.findOneAndUpdate(
            {
                _id: productId,
                stockQuantity: expectedStockQuantity,
            },
            update,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!product) {

        const productExists = await Product.exists({
            _id: productId,
        });

        res.status(productExists ? 409 : 404).json({
            success: false,
            message: productExists
                ? "Inventory has changed. Reload the product before saving."
                : "Product not found",
        });

        return;
    }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",

            id: String(product._id),
        });

    } catch (error) {
        sendError(res, error);
    }
};


// PATCH /api/v1/admin/products/:productId/status

export const updateAdminProductStatus = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const productId = req.params.productId;

        if (!isProductId(productId)) {
            throw new ProductInputError(
                "Invalid product ID"
            );
        }

        const body = readBody(req.body);

        const isActive = body.isActive;

        if (typeof isActive !== "boolean") {
            throw new ProductInputError(
                "Invalid product status"
            );
        }

        const product = await Product.findByIdAndUpdate(
            productId,
            {
                $set: {
                    isActive,
                },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!product) {
            throw new ProductInputError(
                "Product not found",
                404
            );
        }

        res.status(200).json({
            success: true,

            message: isActive
                ? "Product published successfully"
                : "Product deactivated successfully",

            id: String(product._id),
        });

    } catch (error) {
        sendError(res, error);
    }
};
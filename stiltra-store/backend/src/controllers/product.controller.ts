import { Request, Response, NextFunction } from "express";
import Product from "../models/Product";

export const getProducts = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const {
            audience,
            category,
            search,
        } = req.query;

        const filter: Record<string, unknown> = {
            isActive: true,
        };

        if (audience === "men" || audience === "women") {
            filter.audience = audience;
        }

        if (typeof category === "string" && category.trim()) {
            filter.category = category.trim();
        }

        if (typeof search === "string" && search.trim()) {
            filter.name = {
                $regex: search.trim(),
                $options: "i",
            };
        }

        const products = await Product.find(filter)
            .sort({ createdAt: -1 })
            .lean();

        res.status(200).json({
            success: true,
            count: products.length,
            products: products.map((product) => ({
                ...product,
                id: product._id.toString(),
            })),
        });
    } catch (error) {
        next(error);
    }
};

export const getProductBySlug = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const product = await Product.findOne({
            slug: req.params.slug,
            isActive: true,
        }).lean();

        if (!product) {
            res.status(404).json({
                success: false,
                message: "Product not found",
            });
            return;
        }

        res.status(200).json({
            success: true,
            product: {
                ...product,
                id: product._id.toString(),
            },
        });
    } catch (error) {
        next(error);
    }
};
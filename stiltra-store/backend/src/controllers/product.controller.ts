import mongoose from "mongoose";
import Product from "../models/Product";
import { Request, Response, NextFunction } from "express";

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

export const createProduct = async (
    req: Request,
    res: Response,
    next: NextFunction
    ) => {
    try {
        const {
        name,
        slug,
        category,
        audience,
        price,
        originalPrice,
        image,
        images,
        description,
        sizes,
        colors,
        isNewArrival,
        isActive,
        } = req.body;

        const product = await Product.create({
        name,
        slug,
        category,
        audience,
        price,
        originalPrice,
        image,
        images,
        description,
        sizes,
        colors,
        isNewArrival,
        isActive,
        });

        res.status(201).json({
        success: true,
        message: "Product created successfully",
        product: {
            ...product.toObject(),
            id: product._id.toString(),
        },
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

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
      return;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: req.body },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!updatedProduct) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: {
        ...updatedProduct.toObject(),
        id: updatedProduct._id.toString(),
      },
    });
  } catch (error) {
    next(error);
  }
};
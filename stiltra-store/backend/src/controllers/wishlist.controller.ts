import { Request, Response, NextFunction } from "express";
import mongoose, { type HydratedDocument } from "mongoose";

import User from "../models/User";
import Product from "../models/Product";
import type { IProduct } from "../models/Product";

const wishlistProductFields =
  "name slug category audience price originalPrice image images description sizes colors isNewArrival";

// Safely extracts productId from Express route parameters.
const getProductId = (req: Request): string | null => {
  const productId = req.params.productId;

  if (typeof productId !== "string" || !productId.trim()) {
    return null;
  }

  return productId;
};

// GET /api/v1/wishlist
export const getWishlist = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findById(res.locals.userId).populate({
      path: "wishlist",
      select: wishlistProductFields,
      match: { isActive: true },
    });

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    // Remove references to inactive or deleted products.
    const activeProducts = (
      user.wishlist as unknown as Array<
        HydratedDocument<IProduct> | null
      >
    ).filter(
      (product): product is HydratedDocument<IProduct> =>
        product !== null
    );

    res.status(200).json({
      success: true,
      count: activeProducts.length,
      products: activeProducts.map((product) => ({
        ...product.toObject(),
        id: product._id.toString(),
        isNew: product.isNewArrival,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/wishlist/:productId
export const addToWishlist = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const productId = getProductId(req);

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
      return;
    }

    const [user, product] = await Promise.all([
      User.findById(res.locals.userId),
      Product.findOne({
        _id: productId,
        isActive: true,
      }),
    ]);

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    if (!product) {
      res.status(404).json({
        success: false,
        message: "Product not found",
      });
      return;
    }

    const alreadySaved = user.wishlist.some(
      (id) => id.toString() === productId
    );

    if (alreadySaved) {
      res.status(200).json({
        success: true,
        message: "Product is already in your wishlist",
      });
      return;
    }

    user.wishlist.push(product._id);

    await user.save();

    res.status(200).json({
      success: true,
      message: "Product added to wishlist",
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/wishlist/:productId
export const removeFromWishlist = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const productId = getProductId(req);

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
      return;
    }

    const user = await User.findById(res.locals.userId);

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      });
      return;
    }

    user.wishlist = user.wishlist.filter(
      (id) => id.toString() !== productId
    );

    await user.save();

    res.status(200).json({
      success: true,
      message: "Product removed from wishlist",
    });
  } catch (error) {
    next(error);
  }
};
import { Router } from "express";

import {
    getProducts,
    getProductBySlug,
    createProduct,
    updateProduct,
} from "../controllers/product.controller";

import { devProductWrites } from "../middleware/devProductWrites";

const router = Router();

// GET /api/v1/products
router.get("/", getProducts);

// GET /api/v1/products/:slug
router.get("/:slug", getProductBySlug);

// Development-only product management APIs
router.post("/", devProductWrites, createProduct);

router.patch("/:id", devProductWrites, updateProduct);

router.put("/:id", devProductWrites, updateProduct);

export default router;
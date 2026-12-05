import { Router } from "express";

import {
    getProducts,
    getProductBySlug,
} from "../controllers/product.controller";

const router = Router();

// GET /api/v1/products
router.get("/", getProducts);

// GET /api/v1/products/:slug
router.get("/:slug", getProductBySlug);

export default router;
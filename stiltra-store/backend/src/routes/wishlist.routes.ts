import { Router } from "express";

import { protect } from "../middleware/auth.middleware";

import {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
} from "../controllers/wishlist.controller";

const router = Router();

// All wishlist routes require authentication.
router.use(protect);

// GET /api/v1/wishlist
router.get("/", getWishlist);

// POST /api/v1/wishlist/:productId
router.post("/:productId", addToWishlist);

// DELETE /api/v1/wishlist/:productId
router.delete("/:productId", removeFromWishlist);

export default router;
import { Router } from "express";

import { protect } from "../middleware/auth.middleware";

import {
    createOrder,
    getMyOrders,
    getOrderById,
} from "../controllers/order.controller";

const router = Router();

// All order endpoints require authentication.
router.use(protect);

// POST /api/v1/orders
router.post("/", createOrder);

// GET /api/v1/orders/my
router.get("/my", getMyOrders);

// GET /api/v1/orders/:orderId
router.get("/:orderId", getOrderById);

export default router;
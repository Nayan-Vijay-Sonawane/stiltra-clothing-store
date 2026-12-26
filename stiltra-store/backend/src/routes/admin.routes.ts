import { Router } from "express";

import { protect } from "../middleware/auth.middleware";
import { requireAdmin } from "../middleware/admin.middleware";

import { getAdminOrders, updateOrderStatus, } from "../controllers/admin.controller";

const router = Router();

// Admin responses must not be cached.

router.use((req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
});

// Verify authentication and administrator role.

router.use(protect);
router.use(requireAdmin);

// GET /api/v1/admin/orders

router.get("/orders", getAdminOrders);

// PATCH /api/v1/admin/orders/:orderId/status

router.patch(
    "/orders/:orderId/status",

    // Additional protection for cookie-authenticated updates.

    (req, res, next) => {
        const trustedOrigin = process.env.FRONTEND_URL;

        if (
            !trustedOrigin ||
            req.get("Origin") !== trustedOrigin
        ) {
            res.status(403).json({
                success: false,
                message: "Untrusted request origin",
            });
            return;
        }

        if (!req.is("application/json")) {
            res.status(415).json({
                success: false,
                message: "JSON content required",
            });
            return;
        }

        next();
    },

    updateOrderStatus
);

export default router;
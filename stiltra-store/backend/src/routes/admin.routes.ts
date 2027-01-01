import { Router } from "express";
import type { RequestHandler } from "express";

import { protect } from "../middleware/auth.middleware";
import { requireAdmin } from "../middleware/admin.middleware";

import { getAdminOrders, updateOrderStatus } from "../controllers/admin.controller";

import {
    getAdminProducts,
    createAdminProduct,
    updateAdminProduct,
    updateAdminProductStatus,
} from "../controllers/admin-product.contoller";


const router = Router();


// Prevent caching administrative responses.

router.use((req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
});


// Authentication and authorization.

router.use(protect);
router.use(requireAdmin);


// Shared protection for admin mutation requests.

const requireTrustedMutation: RequestHandler = (
    req,
    res,
    next
) => {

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
};


// ORDER MANAGEMENT — DAY 16

router.get(
    "/orders",
    getAdminOrders
);

router.patch(
    "/orders/:orderId/status",
    requireTrustedMutation,
    updateOrderStatus
);


// PRODUCT MANAGEMENT — DAY 17

router.get(
    "/products",
    getAdminProducts
);

router.post(
    "/products",
    requireTrustedMutation,
    createAdminProduct
);

router.put(
    "/products/:productId",
    requireTrustedMutation,
    updateAdminProduct
);

router.patch(
    "/products/:productId/status",
    requireTrustedMutation,
    updateAdminProductStatus
);


export default router;
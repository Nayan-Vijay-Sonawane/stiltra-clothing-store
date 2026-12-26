import type { Request, Response, NextFunction, } from "express";

import mongoose from "mongoose";
import User from "../models/User";

export const requireAdmin = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const userId = res.locals.userId;

        if (
            typeof userId !== "string" ||
            !mongoose.Types.ObjectId.isValid(userId)
        ) {
            res.status(401).json({
                success: false,
                message: "Authentication required",
            });
            return;
        }

        const user = await User.findById(userId)
            .select("role")
            .lean();

        if (!user) {
            res.status(401).json({
                success: false,
                message: "Account not found",
            });
            return;
        }

        if (user.role !== "admin") {
            res.status(403).json({
                success: false,
                message: "Admin access required",
            });
            return;
        }

        next();

    } catch {
        res.status(500).json({
            success: false,
            message: "Unable to verify admin access",
        });
    }
};
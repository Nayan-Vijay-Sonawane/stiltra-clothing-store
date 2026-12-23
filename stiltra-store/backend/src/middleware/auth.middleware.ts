import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface TokenPayload {
    userId: string;
}
 
export const protect = (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
    try {

        const token = req.cookies?.token;

        if(!token) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET!
        ) as TokenPayload;

        res.locals.userId = decoded.userId;

        next();
    }

    catch {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired session",
        });
    }
};

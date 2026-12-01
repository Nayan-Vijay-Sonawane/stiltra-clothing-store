import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User";
import { protect } from "../middleware/auth.middleware";

const router = Router();

const cookieOption = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 24 * 60 * 60 * 1000,
};

const createToken = (userId: string) => {
    return jwt.sign(
        { userId },
        process.env.JWT_SECRET!,
        { expiresIn: "1d" }
  );
};

// REGISTER

router.post("/register", async (req, res) => {
    try{

        const { name, email, password } = req.body;

        if (
            typeof name !== "string" ||
            typeof email !== "string" || 
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid registration details",
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLocaleLowerCase();

        if (cleanName.length < 2 || cleanName.length > 80) {
            return res.status(400).json({
                success: false,
                message: "Name must contain 2-80 characters",
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email"
            });
        }

        if (password.length < 8 || password.length > 72) {
            return res.status(400).json({
                success: false,
                message: "Password must contain 8-72 characters",
            });
        }

        const existingUser = await User.findOne({
            email: cleanEmail,
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name: cleanName,
            email: cleanEmail,
            password: hashedPassword,
        });

        const token = createToken(user._id.toString());

        res.cookie("token", token, cookieOption);

        return res.status(200).json({
            success: true,
            message: "Account created Successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });

    }
        catch (error: any) {
            if (error.code === 11000) {
                return res.status(409).json({
                    success: false,
                    message: "An account with this email already exists"
                });
            }

            return res.status(500).json({
                success: false,
                message: "Registration failed",
            });
        }
});

// LOGIN

router.post("/login", async (req, res) => {
    try{

        const { email, password } = req.body;

        if (
            typeof email !== "string" || 
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase(),
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const token = createToken(user._id.toString());

        res.cookie("token", token, cookieOption);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        });
    }
    catch {
        return res.status(500).json({
            success: false,
            message: "Login failed",
        });
    }
});

// CURRENT CUSTOMER

router.get("/me", protect, async (req, res) => {
    try {

        const user = await User.findById(
            res.locals.userId
        ).select("name email role createdAt");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Account not found",
            });
        }

        return res.json({
            success: true,
            user,
        });
    }

    catch {
        return res.status(500).json({
            success: false,
            message: "unable to retrieve account",
        });
    }
});

// LOGOUT

router.post("/logout", (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: "lax",
        path: "/",
    });

    return res.json({
        success: true,
        message: "Logged out successfully",
    });
});

export default router;
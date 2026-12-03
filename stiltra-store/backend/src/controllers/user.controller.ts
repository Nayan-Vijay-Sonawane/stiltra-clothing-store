import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User";

const phoneRegex = /^[6-9]\d{9}$/;
const pinRegex = /^\d{6}$/;

function validAddress(address: any) {
    return (

        typeof address.fullName === "string" &&
        address.fullName.trim().length >= 2 &&
        typeof address.phone === "string" &&
        phoneRegex.test(address.phone) && 
        typeof address.addressLine1 === "string" &&
        address.addressLine1.trim().length >= 5 &&
        typeof address.city === "string" &&
        address.city.trim().length >= 2 &&
        typeof address.state === "string" &&
        address.state.trim().length >= 2 &&
        typeof address.pincode === "string" &&
        pinRegex.test(address.pincode)
    );
}

// GET CUSTOMER PROFILE

export const getProfile = async (
    req: Request,
    res: Response
) => {
    const user = await User.findById(
        res.locals.userId
    ).select("name email phone addresses createdAt");

    if(!user) {
        return res.status(404).json({
            success: false,
            message: "Customer not found",
        });
    }

    return res.json({
        success: true,
        user,
    });
};

// UPDATE PROFILE

export const updateProfile = async (
    req: Request,
    res: Response,
) => {
    const { name, phone } = req.body;


}
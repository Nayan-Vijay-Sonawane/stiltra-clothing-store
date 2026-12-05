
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

  if (!user) {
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
  res: Response
) => {
  const { name, phone } = req.body;

  if (
    typeof name !== "string" ||
    name.trim().length < 2 ||
    name.trim().length > 80
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid name",
    });
  }

  if (
    phone !== undefined &&
    (typeof phone !== "string" ||
      !phoneRegex.test(phone))
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid Indian mobile number",
    });
  }

  const user = await User.findByIdAndUpdate(
    res.locals.userId,
    {
      name: name.trim(),
      ...(phone !== undefined ? { phone } : {}),
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("name email phone addresses createdAt");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Customer not found",
    });
  }

  return res.json({
    success: true,
    message: "Profile updated successfully",
    user,
  });
};

// CHANGE PASSWORD
export const changePassword = async (
  req: Request,
  res: Response
) => {
  const { currentPassword, newPassword } = req.body;

  if (
    typeof currentPassword !== "string" ||
    typeof newPassword !== "string" ||
    newPassword.length < 8 ||
    newPassword.length > 72
  ) {
    return res.status(400).json({
      success: false,
      message: "Enter valid password details",
    });
  }

  const user = await User.findById(
    res.locals.userId
  ).select("+password");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Customer not found",
    });
  }

  const matches = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!matches) {
    return res.status(400).json({
      success: false,
      message: "Current password is incorrect",
    });
  }

  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();

  return res.json({
    success: true,
    message: "Password changed successfully. Please log in again.",
  });
};

// ADD ADDRESS
export const addAddress = async (
  req: Request,
  res: Response
) => {
  const address = req.body;

  if (!validAddress(address)) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid address details",
    });
  }

  const user = await User.findById(res.locals.userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Customer not found",
    });
  }

  const makeDefault =
    address.isDefault === true || user.addresses.length === 0;

  if (makeDefault) {
    user.addresses.forEach((item) => {
      item.isDefault = false;
    });
  }

  user.addresses.push({
    fullName: address.fullName.trim(),
    phone: address.phone,
    addressLine1: address.addressLine1.trim(),
    addressLine2: address.addressLine2?.trim() || "",
    city: address.city.trim(),
    state: address.state.trim(),
    pincode: address.pincode,
    isDefault: makeDefault,
  });

  await user.save();

  return res.status(201).json({
    success: true,
    message: "Address added successfully",
    addresses: user.addresses,
  });
};

// UPDATE ADDRESS
export const updateAddress = async (
  req: Request,
  res: Response
) => {
  const address = req.body;

  if (!validAddress(address)) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid address details",
    });
  }

  const user = await User.findById(res.locals.userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Customer not found",
    });
  }

    const existing = user.addresses.find(
        (item) => item._id?.toString() === req.params.addressId
    );


  if (!existing) {
    return res.status(404).json({
      success: false,
      message: "Address not found",
    });
  }

  if (address.isDefault === true) {
    user.addresses.forEach((item) => {
      item.isDefault = false;
    });
  }

    existing.fullName = address.fullName.trim();
    existing.phone = address.phone;
    existing.addressLine1 = address.addressLine1.trim();
    existing.addressLine2 = address.addressLine2?.trim() || "";
    existing.city = address.city.trim();
    existing.state = address.state.trim();
    existing.pincode = address.pincode;
    existing.isDefault = address.isDefault === true;

  await user.save();

  return res.json({
    success: true,
    message: "Address updated successfully",
    addresses: user.addresses,
  });
};

// DELETE ADDRESS
export const deleteAddress = async (
  req: Request,
  res: Response
) => {
  const user = await User.findById(res.locals.userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Customer not found",
    });
  }

  const addressIndex = user.addresses.findIndex(
    (item) => item._id?.toString() === req.params.addressId
    );

    if (addressIndex === -1) {
    return res.status(404).json({
        success: false,
        message: "Address not found",
    });
    }

    const wasDefault = user.addresses[addressIndex].isDefault;

    user.addresses.splice(addressIndex, 1);

    if (wasDefault && user.addresses.length > 0) {
        user.addresses[0].isDefault = true;
    }

    await user.save();

    return res.json({
        success: true,
        message: "Address deleted successfully",
        addresses: user.addresses,
    });
};

// SET DEFAULT ADDRESS
export const setDefaultAddress = async (
  req: Request,
  res: Response
) => {
  const user = await User.findById(res.locals.userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "Customer not found",
    });
  }

const address = user.addresses.find(
    (item) => item._id?.toString() === req.params.addressId
);

  if (!address) {
    return res.status(404).json({
      success: false,
      message: "Address not found",
    });
  }

  user.addresses.forEach((item) => {
    item.isDefault = item._id?.toString() === req.params.addressId;
  });

  await user.save();

  return res.json({
    success: true,
    message: "Default address updated",
    addresses: user.addresses,
  });
};

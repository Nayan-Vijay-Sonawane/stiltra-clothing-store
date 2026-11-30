export type PaymentMethodType = "cod" | "upi" | "card";

export interface ShippingAddress {
    fullName: string;
    email: string;
    phone: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    pincode: string;
}

export interface checkoutData {
    shippingAddress: ShippingAddress;
    paymentMethod: PaymentMethodType;
}
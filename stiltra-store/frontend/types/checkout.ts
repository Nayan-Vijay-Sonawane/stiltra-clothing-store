export type PaymentMethodType = "cod" | "upi" | "card";

export interface ShippingAddress {
    fullname: string;
    email: string;
    phone: number;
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
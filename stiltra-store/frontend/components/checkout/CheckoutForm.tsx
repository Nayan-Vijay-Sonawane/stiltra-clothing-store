"use client";

import { useState } from 'react';
import type { ShippingAddress } from '@/types/checkout';

interface checkoutFormProps {
    onContinue: (address: ShippingAddress) => void;
}

const initialAddress: ShippingAddress = {
    fullName: "",
    email: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
};

export default function CheckoutForm({
    onContinue,
}: checkoutFormProps) {

    const [address, setAddress] = useState<ShippingAddress>(initialAddress);

    const [errors, setErrors] = useState<
        Partial<Record<keyof ShippingAddress, string>>    
    >({});

    function handleChange(
        e: React.ChangeEvent<HTMLInputElement>
    ) {
        const { name, value } = e.target;

        setAddress((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    function validateForm() {
        const newErrors: typeof errors = {};

        if(!address.fullName.trim()) {
            newErrors.fullName = "Full name is required";
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email)) {
            newErrors.email = "Enter a valid email address";
        }

        if (!/^[6-9]\d{9}$/.test(address.phone)) {
            newErrors.phone = "Enter a valid 10-digit mobile number";
        }

        if(!address.addressLine1.trim()) {
            newErrors.addressLine1 = "Address is required";
        }

        if(!address.city.trim()) {
            newErrors.city = "Address is required";
        }

        if(!address.state.trim()) {
            newErrors.state = "State is required";
        }

        if (!/^\d{6}$/.test(address.pincode)) {
            newErrors.pincode = "Enter a valid 6-digit PIN code";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    }

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if(validateForm()) {
            onContinue(address);
        }
    }

    const fields: {
        name: keyof ShippingAddress;
        label: string;
        placeholder: string;
        required?: boolean;
        type?: string;

    }[] = [

        {
            name: "fullName",
            label: "Full Name",
            placeholder: "Enter your full name",
            required: true,
        },
        {
            name: "email",
            label: "Email",
            placeholder: "Enter your email",
            required: true,
            type: "email",
        },
        {
            name: "phone",
            label: "Mobile Number",
            placeholder: "10-digit mobile number",
            required: true,
        },
        {
            name: "addressLine1",
            label: "Address Line 1",
            placeholder: "House number, street, area",
            required: true,
        },
        {
            name: "addressLine2",
            label: "Address Line 2",
            placeholder: "Apartment, landmark (optional)",
        },
        {
            name: "city",
            label: "City",
            placeholder: "Enter your city",
            required: true,
        },
        {
            name: "state",
            label: "State",
            placeholder: "Enter your state",
            required: true,
        },
        {
            name: "pincode",
            label: "PIN Code",
            placeholder: "6-digit PIN code",
            required: true,
        },
    ];

    return (

        <form onSubmit={handleSubmit} noValidate>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>

                {fields.map((field) => (
                    <div key={field.name}>
                        <label 
                            htmlFor={field.name}
                            className='block text-sm mb-2'
                        >
                            {field.label}
                            {field.required && " *"}
                        </label>

                        <input
                            id={field.name}
                            name={field.name}
                            type={field.type || "text"}
                            value={address[field.name]}
                            onChange={handleChange}
                            placeholder={field.placeholder}
                            aria-invalid={Boolean(errors[field.name])}
                            aria-describedby={
                                errors[field.name]
                                ? `${field.name}-error`
                                : undefined
                            }
                            
                            className='w-full border border-gray-300 px-4 py-3 text-sm outline-none focus:border-black'
                        >
                            {errors[field.name] && (
                                <p 
                                    id={`${field.name}-error`}
                                    role="alert"
                                    className='text-red-600 text-sm mt-1'
                                >
                                    {errors[field.name]}
                                </p>
                            )}
                        </input>
                    </div>
                ))}

            </div>

            <button 
                type="submit"
                className='mt-7 bg-black text-white px-8 py-4 text-sm uppercase tracking-wider'
            >
                Continue to payment
            </button>

        </form>
    );
}
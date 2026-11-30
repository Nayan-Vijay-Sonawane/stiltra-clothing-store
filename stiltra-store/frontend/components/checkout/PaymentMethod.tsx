"use client";

import type { PaymentMethodType } from "@/types/checkout";

interface Props {
    selectedMethod: PaymentMethodType;
    onChange: (method: PaymentMethodType) => void;
}

const methods: {
    id: PaymentMethodType;
    title: string;
    description: string;
}[] = [
    {
        id: "cod",
        title: "Cash on Delivery",
        description: "Pay when your delivery arrives.",
    },
    {
        id: "upi",
        title: "UPI",
        description: "Google Pay, PhonePe and other UPI apps.",
    },
    {
        id: "card",
        title: "Credit / Debit Card",
        description: "Pay using your bank card.",
    },
];

export default function PaymentMethod({
    selectedMethod,
    onChange,
}: Props) {
    return (

        <section className="border border-neutral-200 bg-white p-6 md:p-8">
            <p className="text-xs tracking-[0.2em] text-neutral-500 uppercase">
                Step 02
            </p>

            <h2 className="text-2xl mb-2 mt-2">
                Payment Method
            </h2>

            <p className="text-sm text-neutral-500 mb-6">
                Selected your preferred payment option.
            </p>

            <div className="space-y-3">
                {methods.map((method) => (
                    <label
                        key={method.id}
                        className={`flex text-start gap-4 p-4 border cursor-pointer transition-colors ${
                            selectedMethod === method.id
                                ? "border-black bg-neutral-50"
                                : "border-neutral-200" 
                        }`}
                    >
                        <input
                            type="radio"
                            name="paymentMethod"
                            value={method.id}
                            checked={selectedMethod === method.id}
                            onChange={() => onChange(method.id)}
                            className="mt-1 accent-black"
                        />

                        <div>
                            <p className="text-sm font-medium">
                                {method.title}
                            </p>

                            <p className="text-xs text-neutral-500 mt-1">
                                {method.description}
                            </p>
                        </div>
                    </label>
                ))}
            </div>

            <p className="text-xs text-neutral-500 mt-5">
                Payment processing will be available after payment
                gateway integration
            </p>
        </section>

    );
}
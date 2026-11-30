"use client";

import CheckoutForm from "./CheckoutForm";
import type { ShippingAddress } from "@/types/checkout";

interface Props {
    onContinue: (address: ShippingAddress) => void;
}

export default function ShippingAddressForm({
    onContinue,
}: Props) {
    return (

        <section className="bg-white border border-neutral-200 p-6 md:p-8">

            <div className="mb-7">
                <p className="text-xs tracking-[0.2em] text-neutral-500 uppercase">
                    Step 01
                </p>

                <h2 className="text-2xl mt-2">
                    Delivery Information
                </h2>

                <p className="text-sm text-neutral-500 mt-2">
                    Where should we deliver your STILTRA order?
                </p>
            </div>

            <CheckoutForm onContinue={onContinue} />

        </section>

    );
}
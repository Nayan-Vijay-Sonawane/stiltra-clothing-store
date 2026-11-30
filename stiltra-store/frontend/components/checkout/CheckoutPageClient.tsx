
"use client";

import { useEffect, useState } from "react";

import ShippingAddressForm from "./ShippingAddressForm";
import PaymentMethod from "./PaymentMethod";
import OrderSummary from "./OrderSummary";
import OrderReview from "./OrderReview";

import type { CartItem } from "@/types/cart";
import type {
  ShippingAddress,
  PaymentMethodType,
} from "@/types/checkout";

import { getCartItems } from "@/lib/cart";

export default function CheckoutPageClient() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [address, setAddress] =
    useState<ShippingAddress | null>(null);

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethodType>("cod");

  const [step, setStep] = useState<
    "address" | "payment" | "review"
  >("address");

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const cartItems = getCartItems();

    setItems(cartItems);
    setIsLoading(false);
  }, []);

  function handleAddressContinue(
    shippingAddress: ShippingAddress
  ) {
    setAddress(shippingAddress);
    setStep("payment");
  }

  function handlePaymentContinue() {
    setStep("review");
  }

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        Loading checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <main className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
        <h1 className="text-3xl mb-4">
          Your shopping bag is empty.
        </h1>

        <p className="text-neutral-500 mb-7">
          Add something you love before checking out.
        </p>

        <a
          href="/men"
          className="bg-black !text-white px-8 py-4 text-sm"
        >
          CONTINUE SHOPPING
        </a>
      </main>
    );
  }

  return (
    <main className="max-w-[1400px] mx-auto px-5 md:px-10 py-12">
      <div className="mb-10">
        <p className="text-xs tracking-[0.2em] text-neutral-500 uppercase">
          STILTRA / Shopping Bag / Checkout
        </p>

        <h1 className="text-4xl md:text-5xl mt-4">
          Checkout
        </h1>

        <p className="text-neutral-500 mt-3">
          Almost yours. Complete your details to continue.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_0.8fr] gap-10 items-start">

        <div className="space-y-6">

          {step === "address" && (
            <ShippingAddressForm
              onContinue={handleAddressContinue}
            />
          )}

          {step === "payment" && address && (
            <>
              <div className="border border-neutral-200 p-6">
                <p className="text-xs text-neutral-500 uppercase tracking-wider">
                  Delivery to
                </p>

                <p className="font-medium mt-2">
                  {address.fullName}
                </p>

                <p className="text-sm text-neutral-500 mt-1">
                  {address.city}, {address.state} - {address.pincode}
                </p>

                <button
                  onClick={() => setStep("address")}
                  className="text-sm underline mt-3"
                >
                  Edit address
                </button>
              </div>

              <PaymentMethod
                selectedMethod={paymentMethod}
                onChange={setPaymentMethod}
              />

              <button
                onClick={handlePaymentContinue}
                className="w-full bg-black text-white py-4 text-sm uppercase tracking-wider"
              >
                Review Order
              </button>
            </>
          )}

          {step === "review" && address && (
            <>
              <OrderReview
                address={address}
                paymentMethod={paymentMethod}
                onEdit={() => setStep("address")}
              />

              <button
                onClick={() => setStep("payment")}
                className="w-full border border-black py-4 text-sm uppercase tracking-wider"
              >
                Back to Payment
              </button>
            </>
          )}

        </div>

        <aside className="lg:sticky lg:top-8">
          <OrderSummary items={items} />
        </aside>

      </div>
    </main>
  );
}

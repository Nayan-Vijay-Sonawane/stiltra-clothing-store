
import type { PaymentMethodType, ShippingAddress } from "@/types/checkout";

interface Props {
  address: ShippingAddress;
  paymentMethod: PaymentMethodType;
  onEdit: () => void;
}

const paymentLabels: Record<PaymentMethodType, string> = {
  cod: "Cash on Delivery",
  upi: "UPI",
  card: "Credit / Debit Card",
};

export default function OrderReview({
  address,
  paymentMethod,
  onEdit,
}: Props) {

  return (

    <section className="border border-neutral-200 bg-white p-6 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <p className="text-xs tracking-[0.2em] text-neutral-500 uppercase">
            Step 03
          </p>

          <h2 className="text-2xl mt-2">
            Review Your Details
          </h2>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="text-sm underline"
        >
          Edit
        </button>
      </div>

      <div className="space-y-6">
        <div>
          <h3 className="text-sm font-medium mb-3">
            Delivery Address
          </h3>

          <div className="text-sm text-neutral-600 space-y-1">
            <p>{address.fullName}</p>
            <p>{address.phone}</p>
            <p>{address.email}</p>
            <p>{address.addressLine1}</p>

            {address.addressLine2 && (
              <p>{address.addressLine2}</p>
            )}

            <p>
              {address.city}, {address.state} - {address.pincode}
            </p>
          </div>
        </div>

        <div className="border-t pt-5">
          <h3 className="text-sm font-medium mb-2">
            Payment Preference
          </h3>

          <p className="text-sm text-neutral-600">
            {paymentLabels[paymentMethod]}
          </p>
        </div>
      </div>

      <p className="text-xs text-neutral-500 mt-7">
        This is a review of your checkout details. No order
        has been placed and no payment has been collected.
      </p>
      
    </section>
  );
}

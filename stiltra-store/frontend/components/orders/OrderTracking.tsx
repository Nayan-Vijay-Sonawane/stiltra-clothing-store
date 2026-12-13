import { OrderStatus } from "@/types/order";

interface OrderTrackingProps {
    status: OrderStatus;
}

const orderSteps = [
    {
        key: "pending",
        label: "Order placed",
        description: "We have received your order.",
    },
    {
        key: "confirmed",
        label: "Confirmed",
        description: "Your order has been confirmed.",
    },
    {
        key: "processing",
        label: "Processing",
        description: "Your order is being prepared.",
    },
    {
        key: "shipped",
        label: "Shipped",
        description: "Your order is on its way.",
    },
    {
        key: "delivered",
        label: "Delivered",
        description: "Your order has been delivered.",
    },
] as const;

export default function OrderTracking ({
    status,
}: OrderTrackingProps ) {

    if(status === "cancelled") {
        return (

            <section className="border border-red-200 bg-red-50 p-6">

                <h2 className="text-lg font-medium text-red-700">
                    Order Cancelled
                </h2>

                <p className="mt-2 text-sm text-re-600">
                    This order has been cancelled.
                </p>
            </section>
        );
    }

    const currentSetup = orderSteps.findIndex(
        (step) => step.key === status
    );

    return (

        <section className="border border-[#E8E5DF] p-6 sm:p-8">
            <h2 className="text-xl font-medium text-[#111111]">
                Track Your Order
            </h2>

            <p className="mt-2 text-sm text-[#6B6B6B]">
                Follow the process of your STILTRA order.
            </p>

            <div className="mt-8">
                {orderSteps.map((step, index) => {
                    const completed = index <= currentSetup;
                    const isLast = index === orderSteps.length - 1;

                    return (

                        <div
                            key={step.key}
                            className="flex gap-4"
                        >
                            <div className="flex flex-col items-center">
                                <div
                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm front-medium ${
                                        completed
                                            ? "border-[#111111] bg-[#111111] text-white"
                                            : "border-[#E8E5DF] bg-white text-6B6B6B"
                                    }`}
                                >
                                    {completed ? "✓" : index + 1}
                                </div>

                                {!isLast && (
                                    <div
                                        className={`my-2 h-12 w-px ${
                                            index < currentSetup
                                                ? "bg-[#111111]"
                                                : "bg-[E8E5DF]"
                                        }`}
                                    />
                                )}
                            </div>

                            <div className={isLast ? "" : "pb-8"}>
                                <h3
                                    className={`text-sm font-medium ${
                                        completed
                                            ? "text-[#111111]"
                                            : "text-[#6B6B6B]" 
                                    }`}
                                >
                                    {step.label}
                                </h3>

                                <p className="mt-1 text-sm text-[#6B6B6B]">
                                    {step.description}
                                </p>

                                {index === currentSetup && (
                                    <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-[#8B7355]">
                                        Current Status
                                    </p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
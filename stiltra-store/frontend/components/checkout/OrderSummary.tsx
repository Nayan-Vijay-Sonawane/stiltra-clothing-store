import { CartItem } from "@/types/cart";
import { formatPrice, getCartSubtotal } from "@/lib/cart";

interface Props {
    items: CartItem[];
}

export default function OrderSummary({ items }: Props) {
    const subtotal = getCartSubtotal(items);

    return (

        <section className="border border-neutral-200 bg-white p-6">
            <h2 className="text-xl mb-6">
                Order Summary
            </h2>

            <div className="space-y-5">
                {items.map((item) => (
                    <div
                        key={`${item.productId}-${item.size}-${item.color}`}
                        className="flex gap-4"
                    >
                        {item.image ? (
                            <img
                                src={item.image}
                                alt={item.name}
                                className="w-20 h-24 object-cover bg-neutral-100"
                            />
                        ) : (
                            <div className="w-20 h-24 bg-neutral-100"/>
                        )}

                        <div className="flex-1">
                            <h3 className="text-sm font-medium">
                                {item.name}
                            </h3>

                            <p className="text-xs text-neutral-500 mt-2">
                                Size: {item.size}
                            </p>

                            <p className="text-xs text-neutral-500">
                                Colour: {item.color}
                            </p>

                            <p className="text-xs text-neutral-500">
                                Quantity: {item.quantity}
                            </p>

                            <p className="text-sm mt-2">
                                {formatPrice(item.price * item.quantity)}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="border-t border-neutral-200 mt-6 pt-5 space-y-3">
                <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="flex justify-between text-sm">
                    <span>Shipping</span>
                    <span>Calculated later</span>
                </div>

                <div className="flex justify-between font-medium text-base border-t pt-4">
                    <span>Product Total</span>
                    <span>{formatPrice(subtotal)}</span>
                </div>
            </div>
        </section>

    );
}
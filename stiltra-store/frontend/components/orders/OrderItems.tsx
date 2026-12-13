import Image from 'next/image';
import Link from 'next/link';

import { formatPrice } from "@/lib/cart";
import type { OrderItem } from "@/types/order";

interface OrderItemProps {
    items: OrderItem[];
}

export default function OrderItems ({
    items,
}: OrderItemProps) {

    return (

        <section className='border border-[#E8E5DF] p-6 sm:p-8'>
            <h2 className='text-xl font-medium text-[#111111]'>
                Items Ordered
            </h2>

            <div className='mt-6 divide-y divide-[#E8E5DF]'>
                {items.map((item, index) => (
                    <div
                        key={`${item.product}-${item.size}-${item.color}-${index}`}
                        className='flex gap-4 py-5'
                    >
                        <div className='relative h-28 w-24 shrink-0 overflow-hidden bg-[#F8F7F4]'>
                            <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="96px"
                                className='object-cover'
                            />
                        </div>

                        <div className='flex flex-1 flex-col justify-between'>
                            <div>
                                <Link
                                href={`/products/${item.slug}`}
                                className='text-sm font-medium text-[#111111] hover:underline'
                                >
                                    {item.name}
                                </Link>

                                {item.size && (
                                    <p className='mt-2 text-xs text-[#6B6B6B]'>
                                        Size: {item.size}
                                    </p>
                                )}

                                {item.color && (
                                    <p className='mt-1 text-xs text-[#6B6B6B]'>
                                        Colour: {item.color}
                                    </p>
                                )}

                                <p className='mt-1 text-xs text-[#6B6B6B]'>
                                    Quantity: {item.quantity}
                                </p>
                            </div>

                            <p className='mt-3 text-sm font-semibold text-[#111111]'>
                                {formatPrice(item.lineTotal)}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
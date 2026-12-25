import Image from "next/image";
import Link from "next/link";

import Badge from "@/components/ui/Badge";
import WishlistButton from "@/components/wishlist/WishlistButton";

import type { Product } from "@/types/product";

interface ProductCardProps {
    product: Product;
}
    
export default function ProductCard({
    product,
}: ProductCardProps) {

    // Added temporarily to check the errors
        console.log("PRODUCT DEBUG:", {
        id: product.id,
        slug: product.slug,
        name: product.name,
        isValidMongoId: /^[a-fA-F0-9]{24}$/.test(product.id),
        });
    return (
        <article className="group relative">

            <div className="relative">

                <Link href={`/products/${product.slug}`}>

                    <div className="relative aspect-[4/3] overflow-hidden bg-[var(--color-border)]">

                        <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />

                        {product.isNew && (
                            <div className="absolute left-3 top-3">
                                <Badge variant="new">
                                    New
                                </Badge>
                            </div>
                        )}

                        {product.originalPrice &&
                            product.originalPrice > product.price && (
                                <div className="absolute right-3 top-3">
                                    <Badge variant="sale">
                                        Sale
                                    </Badge>
                                </div>
                            )}

                    </div>

                </Link>

                <div className="absolute right-3 top-3 z-10">
                    <WishlistButton
                        productId={product.id}
                    />
                </div>
                

            </div>

            <Link href={`/products/${product.slug}`}>

                <div className="pt-3">

                    <p className="text-xs text-[var(--color-secondary)]">
                        {product.category}
                    </p>

                    <h3 className="mt-1 text-sm font-medium text-[var(--color-text)]">
                        {product.name}
                    </h3>

                    <div className="mt-2 flex items-center gap-2">

                        <span className="text-sm font-semibold">
                            ₹{product.price.toLocaleString("en-IN")}
                        </span>

                        {product.originalPrice &&
                            product.originalPrice > product.price && (
                                <span className="text-sm text-gray-400 line-through">
                                    ₹{product.originalPrice.toLocaleString("en-IN")}
                                </span>
                            )}

                    </div>

                </div>

            </Link>

        </article>
    );
}

import ProductListing from "@/components/products/ProductListing";
// import { products } from "@/features/products/data/products";
import { getProducts } from "@/lib/product";

export default async function MenPage() {
    const menProducts = await getProducts({
    audience: "men",
  });

  return (
    <ProductListing
      title="Men's Collection"
      description="Contemporary essentials designed for everyday expression."
      products={menProducts}
    />
  );
}
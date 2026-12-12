import ProductListing from "@/components/products/ProductListing";
// import { products } from "@/features/products/data/products";
import { getProducts } from "@/lib/product";

export default async function WomenPage() {
    const womenProducts = await getProducts({
    audience: "women",
  });

  return (
    <ProductListing
      title="Women's Collection"
      description="Effortless styles designed for comfort and confidence."
      products={womenProducts}
    />
  );
}
import ProductListing from "@/components/products/ProductListing";
import { getProducts } from "@/lib/product";
import { Suspense } from "react";
import CollectionLoading from "@/components/products/CollectionLoading";

async function WomenPageContent() {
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

export default function WomenPage() {
  return (
    <Suspense fallback={<CollectionLoading />}>
      <WomenPageContent />
    </Suspense>
  );
}
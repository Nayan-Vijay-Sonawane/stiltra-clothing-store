import ProductListing from "@/components/products/ProductListing";
import { getProducts } from "@/lib/product";
import { Suspense } from "react";
import CollectionLoading from "@/components/products/CollectionLoading";

async function MenPageContent() {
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

export default function MenPage() {
  return (
    <Suspense fallback={<CollectionLoading />}>
      <MenPageContent />
    </Suspense>
  );
}
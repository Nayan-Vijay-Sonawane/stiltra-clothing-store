import { Suspense } from "react";

import ProductCard from "@/components/products/ProductCard";
import CollectionLoading from "@/components/products/CollectionLoading";

import { getProducts } from "@/lib/product";

async function NewArrivalsPageContent() {
  const products = await getProducts({});

  const newArrivals = products.filter(
    (product) => product.isNew === true
  );

  return (
    <main className="mx-auto min-h-screen max-w-[1440px] px-6 py-12 sm:px-10 lg:px-16 lg:py-16">

      {/* Page Heading */}

      <div className="mb-12">

        <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-accent)]">
          Discover What's New
        </p>

        <h1 className="mt-3 text-4xl font-normal tracking-tight sm:text-5xl">
          New Arrivals
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-7 text-[var(--color-secondary)]">
          Explore the latest additions to STILTRA.
          Contemporary essentials designed for everyday
          comfort, confidence and expression.
        </p>

      </div>

      {/* Collection Header */}

      <div className="mb-8 flex items-center justify-between border-b border-[var(--color-border)] pb-4">

        <h2 className="text-sm font-medium uppercase tracking-widest">
          Latest Collection
        </h2>

        <span className="text-xs text-[var(--color-secondary)]">
          {newArrivals.length} products
        </span>

      </div>

      {/* Product Grid */}

      {newArrivals.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">

          {newArrivals.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}

        </div>
      ) : (
        <div className="py-24 text-center">

          <h2 className="text-3xl font-normal">
            New styles are coming soon.
          </h2>

          <p className="mt-3 text-sm text-[var(--color-secondary)]">
            Check back soon to discover our latest collection.
          </p>

        </div>
      )}

    </main>
  );
}

export default function NewArrivalsPage() {
  return (
    <Suspense fallback={<CollectionLoading />}>
      <NewArrivalsPageContent />
    </Suspense>
  );
}
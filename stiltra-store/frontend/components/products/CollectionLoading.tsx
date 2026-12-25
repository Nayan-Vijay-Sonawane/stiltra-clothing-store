export default function CollectionLoading() {
  return (
    <section
      className="mx-auto max-w-[1440px] px-6 py-12 sm:px-10 lg:px-16"
      role="status"
      aria-label="Loading products"
    >
      <div className="animate-pulse">

        {/* Heading Skeleton */}

        <div className="mb-10 space-y-4">
          <div className="h-4 w-32 bg-[#E8E5DF]" />

          <div className="h-10 w-64 max-w-full bg-[#E8E5DF]" />

          <div className="h-4 w-80 max-w-full bg-[#E8E5DF]" />
        </div>

        {/* Product Skeletons */}

        <div className="grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">

          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index}>

              <div className="aspect-[4/3] bg-[#E8E5DF]" />

              <div className="mt-4 space-y-3">
                <div className="h-3 w-20 bg-[#E8E5DF]" />

                <div className="h-4 w-3/4 bg-[#E8E5DF]" />

                <div className="h-4 w-16 bg-[#E8E5DF]" />
              </div>

            </div>
          ))}

        </div>

      </div>
    </section>
  );
}
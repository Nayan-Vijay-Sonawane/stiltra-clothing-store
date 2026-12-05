import WishlistGrid from "@/components/wishlist/WishlistGrid";

export default function WishlistPage() {
    return (
        <main className="mx-auto min-h-screen max-w-[1440px] px-5 py-12 sm:px-8 lg:px-12">

            <div className="mb-10">

                <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-secondary)]">
                    Your Collection
                </p>

                <h1 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">
                    My Wishlist
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-6 text-[var(--color-secondary)]">
                    Keep all your favourite STILTRA pieces in one place.
                </p>

            </div>

            <WishlistGrid />

        </main>
    );
}
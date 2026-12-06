import OrdersList from "@/components/account/OrdersList";

export default function OrdersPage() {
    return (
        <main className="mx-auto min-h-screen max-w-[1200px] px-6 py-12 sm:px-10">

            <p className="text-xs uppercase tracking-[0.2em] text-[#967d60]">
                STILTRA ACCOUNT
            </p>

            <h1 className="mt-3 text-3xl sm:text-4xl">
                My Orders
            </h1>

            <p className="mt-3 text-sm text-gray-500">
                View your order history and order details.
            </p>

            <div className="mt-10">
                <OrdersList />
            </div>

        </main>
    );
}
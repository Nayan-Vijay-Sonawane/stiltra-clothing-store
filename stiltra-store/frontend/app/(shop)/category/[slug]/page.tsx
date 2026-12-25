interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function CategoryPage({
  params,
}: CategoryPageProps) {
  const { slug } = await params;

  return (
    <main className="mx-auto max-w-7xl px-4 py-16">
      <h1 className="text-3xl font-semibold">
        Category: {slug}
      </h1>

      <p className="mt-4 text-gray-600">
        Products in this category will be available here.
      </p>
    </main>
  );
}
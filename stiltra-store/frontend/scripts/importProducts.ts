import { products } from "../features/products/data/products";

const API_URL =
  process.env.PRODUCT_API_BASE ??
  "http://localhost:5000/api/v1";

const SECRET = process.env.DEV_PRODUCT_WRITE_KEY;

async function importProducts() {
  if (!SECRET) {
    throw new Error("Development product key is missing");
  }

  // Find products that already exist
  const existingResponse = await fetch(`${API_URL}/products`);

  if (!existingResponse.ok) {
    throw new Error("Unable to fetch existing products");
  }

  const existingData = await existingResponse.json();

  const existingSlugs = new Set(
    existingData.products.map(
      (product: { slug: string }) => product.slug
    )
  );

  let created = 0;
  let skipped = 0;

  for (const product of products) {
    if (existingSlugs.has(product.slug)) {
      console.log(`Skipping: ${product.name}`);
      skipped++;
      continue;
    }

    const payload = {
      name: product.name,
      slug: product.slug,
      category: product.category,
      audience: product.audience,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.image,
      images: product.images,
      description: product.description,
      sizes: product.sizes,
      colors: product.colors,
      isNewArrival: product.isNew ?? false,
      isActive: true,
    };

    const response = await fetch(`${API_URL}/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-dev-product-key": SECRET,
      },
      body: JSON.stringify(payload),
    });

    if (response.status === 409) {
      console.log(`Skipping duplicate: ${product.slug}`);
      skipped++;
      continue;
    }

    if (!response.ok) {
      const error = await response.json();
      throw new Error(
        `Failed to import ${product.name}: ${error.message}`
      );
    }

    existingSlugs.add(product.slug);
    created++;

    console.log(`Created: ${product.name}`);
  }

  console.log(
    `Import finished: ${created} created, ${skipped} skipped`
  );
}

importProducts().catch(console.error);
/**
 * One-time development importer using the eight products already defined
 * in frontend/features/products/data/products.ts.
 *
 * Run from the frontend folder:
 *   npm install -D tsx
 *   $env:DEV_PRODUCT_WRITE_KEY="your-secret-from-backend-env"
 *   npx tsx scripts/importProducts.ts
 *
 * Only missing active products are created. Existing slugs are skipped.
 */
import { products } from "../features/products/data/products";

const secret = process.env.DEV_PRODUCT_WRITE_KEY;
const configuredUrl = (process.env.PRODUCT_API_BASE || "http://localhost:5000")
  .replace(/\/+$/, "");
const apiBase = configuredUrl.endsWith("/api/v1")
  ? configuredUrl
  : `${configuredUrl}/api/v1`;

async function main() {
  if (!secret) {
    throw new Error("Set DEV_PRODUCT_WRITE_KEY in this terminal first");
  }

  const existingResponse = await fetch(`${apiBase}/products`);
  if (!existingResponse.ok) throw new Error("GET products failed. Start the backend first.");
  const existing = (await existingResponse.json()) as {
    products: Array<{ slug: string }>;
  };
  const existingSlugs = new Set(existing.products.map((item) => item.slug));

  let created = 0;
  let skipped = 0;

  for (const product of products) {
    if (existingSlugs.has(product.slug)) {
      console.log(`SKIP   ${product.slug} (already exists)`);
      skipped++;
      continue;
    }

    // UI-only and legacy fields are intentionally excluded from MongoDB.
    const { id: _legacyId, isNew, loading: _loading, ...databaseFields } = product;
    const payload = {
      ...databaseFields,
      isNewArrival: isNew === true,
      isActive: true,
    };

    const response = await fetch(`${apiBase}/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-dev-product-key": secret,
      },
      body: JSON.stringify(payload),
    });
    const result = (await response.json()) as { message?: string };
    if (response.status === 409) {
      console.log(`SKIP   ${product.slug} (duplicate slug, possibly inactive)`);
      skipped++;
      continue;
    }
    if (!response.ok) {
      throw new Error(`Could not import ${product.slug}: ${result.message || response.status}`);
    }
    existingSlugs.add(product.slug);
    console.log(`CREATED ${product.slug}`);
    created++;
  }
  console.log(`Import finished: ${created} created, ${skipped} skipped`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

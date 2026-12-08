/**
 * Automated pre-Day-13 product API smoke test (Node.js 18+).
 * Run from the backend folder:
 *   $env:DEV_PRODUCT_WRITE_KEY="your-secret-from-backend-env"
 *   node scripts/testProductApi.mjs
 *
 * Creates a uniquely named test product and deactivates it at the end.
 * It does not delete any real catalog records.
 */

import "dotenv/config";
import assert from "node:assert/strict";

const configuredUrl = (
  process.env.PRODUCT_API_BASE ||
  "http://localhost:5000"
).replace(/\/+$/, "");

const base = configuredUrl.endsWith("/api/v1")
  ? configuredUrl
  : `${configuredUrl}/api/v1`;

const key = process.env.DEV_PRODUCT_WRITE_KEY;

if (!key) {
  throw new Error(
    "DEV_PRODUCT_WRITE_KEY is missing from backend/.env"
  );
}

async function request(path, method = "GET", body = undefined, withKey = false) {
  const response = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(withKey ? { "x-dev-product-key": key } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  let data;
  try {
    data = await response.json();
  } catch {
    data = {};
  }
  return { status: response.status, data };
}

async function main() {
  const slug = `stiltra-api-test-${Date.now()}`;
  const newProduct = {
    name: "STILTRA API Test T-Shirt",
    slug,
    category: "T-Shirts",
    audience: "men",
    price: 799,
    image: "/images/products/mens-tshirt.png",
    images: ["/images/products/mens-tshirt.png"],
    description: "Temporary test product for the pre-Day-13 API checkpoint.",
    sizes: ["S", "M", "L"],
    colors: ["Black", "Grey"],
    isNewArrival: true,
    isActive: true,
  };

  const list = await request("/products");
  assert.equal(list.status, 200, "GET /products must return 200");
  assert.ok(Array.isArray(list.data.products), "GET response must contain products[]");
  console.log("PASS  GET /products");

  const denied = await request("/products", "POST", newProduct);
  assert.equal(denied.status, 401, "POST without key must return 401");
  console.log("PASS  POST without key denied");

  const created = await request("/products", "POST", newProduct, true);
  assert.equal(created.status, 201, `POST failed: ${JSON.stringify(created.data)}`);
  const id = created.data.product?.id;
  assert.ok(id, "POST must return product.id");
  console.log(`PASS  POST /products (id=${id})`);

  const detail = await request(`/products/${slug}`);
  assert.equal(detail.status, 200, "GET product by slug must return 200");
  assert.equal(detail.data.product.id, id);
  console.log("PASS  GET /products/:slug");

  const filtered = await request("/products?audience=men&isNewArrival=true");
  assert.equal(filtered.status, 200);
  assert.ok(filtered.data.products.some((p) => p.id === id));
  console.log("PASS  GET with audience/new-arrival filters");

  const patched = await request(`/products/${id}`, "PATCH", { price: 749 }, true);
  assert.equal(patched.status, 200, `PATCH failed: ${JSON.stringify(patched.data)}`);
  assert.equal(patched.data.product.price, 749);
  console.log("PASS  PATCH /products/:id");

  const put = await request(
    `/products/${id}`,
    "PUT",
    { name: "Updated STILTRA API Test T-Shirt" },
    true
  );
  assert.equal(put.status, 200, `PUT failed: ${JSON.stringify(put.data)}`);
  assert.equal(put.data.product.name, "Updated STILTRA API Test T-Shirt");
  console.log("PASS  PUT /products/:id");

  const hidden = await request(`/products/${id}`, "PATCH", { isActive: false }, true);
  assert.equal(hidden.status, 200);
  const noLongerPublic = await request(`/products/${slug}`);
  assert.equal(noLongerPublic.status, 404);
  console.log("PASS  Inactive product hidden from public GET");

  console.log("\nAll pre-Day-13 product API smoke tests passed.");
  console.log("Note: One inactive test product remains in MongoDB.");
}

main().catch((error) => {
  console.error("FAIL ", error);
  process.exitCode = 1;
});

import type { Product } from "@/types/product";

const configuredUrl = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

const API_BASE = configuredUrl.endsWith("/api/v1")
  ? configuredUrl
  : `${configuredUrl}/api/v1`;

interface ApiProduct {
  _id: string;
  id?: string;
  slug: string;
  name: string;
  category: string;
  audience: "men" | "women";
  price: number;
  originalPrice?: number;
  image: string;
  images: string[];
  description: string;
  sizes: string[];
  colors: string[];
  isNewArrival: boolean;
  isActive: boolean;
}

export interface ProductFilters {
  audience?: "men" | "women";
  category?: string;
  search?: string;
  newArrivals?: boolean;
}

function normalizeProduct(raw: ApiProduct): Product {
  return {
    id: raw.id ?? raw._id,
    slug: raw.slug,
    name: raw.name,
    category: raw.category,
    audience: raw.audience,
    price: raw.price,
    originalPrice: raw.originalPrice,
    image: raw.image,
    images: raw.images ?? [],
    description: raw.description,
    sizes: raw.sizes ?? [],
    colors: raw.colors ?? [],
    isNew: raw.isNewArrival,
    loading: "lazy",
  };
}

async function checkResponse(
  response: Response
): Promise<void> {
  if (response.ok) return;

  let message = `Product API failed: ${response.status}`;

  try {
    const body = await response.json();
    if (body.message) message = body.message;
  } catch {
    // Keep the HTTP error
  }

  throw new Error(message);
}

export async function getProducts(
  filters: ProductFilters = {},
  options: { signal?: AbortSignal } = {}
): Promise<Product[]> {
  const params = new URLSearchParams();

  if (filters.audience) {
    params.set("audience", filters.audience);
  }

  if (filters.category) {
    params.set("category", filters.category);
  }

  if (filters.search) {
    params.set("search", filters.search);
  }

  if (filters.newArrivals) {
    params.set("isNewArrival", "true");
  }

  const query = params.toString();

  const response = await fetch(
    `${API_BASE}/products${query ? `?${query}` : ""}`,
    {
      cache: "no-store",
      signal: options.signal,
    }
  );

  await checkResponse(response);

  const data = await response.json();

  return data.products.map(normalizeProduct);
}

export async function getProductBySlug(
  slug: string,
  options: { signal?: AbortSignal } = {}
): Promise<Product | null> {
  const response = await fetch(
    `${API_BASE}/products/${encodeURIComponent(slug)}`,
    {
      cache: "no-store",
      signal: options.signal,
    }
  );
  

  if (response.status === 404) return null;

  await checkResponse(response);

  const data = await response.json();

  return normalizeProduct(data.product);
}
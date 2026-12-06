import type { Category, Product, ProductFilters } from "@/types";
import type { CategoriesResponse, ProductsListResponse } from "./types";

function buildParams(filters: ProductFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.minPrice != null) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice != null) params.set("maxPrice", String(filters.maxPrice));
  if (filters.materials?.length) params.set("materials", filters.materials.join(","));
  if (filters.collection) params.set("collection", filters.collection);
  if (filters.sort) params.set("sort", filters.sort);
  if (filters.q) params.set("q", filters.q);
  return params;
}

export async function fetchProducts(filters: ProductFilters = {}): Promise<Product[]> {
  const params = buildParams({ category: "all", ...filters });
  const res = await fetch(`/api/products?${params}`);
  if (!res.ok) throw new Error("Failed to fetch products");
  const data = (await res.json()) as ProductsListResponse;
  return data.products;
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const params = new URLSearchParams({ slug });
  const res = await fetch(`/api/products?${params}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to fetch product");
  return (await res.json()) as Product;
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch("/api/categories");
  if (!res.ok) throw new Error("Failed to fetch categories");
  const data = (await res.json()) as CategoriesResponse;
  return data.categories;
}

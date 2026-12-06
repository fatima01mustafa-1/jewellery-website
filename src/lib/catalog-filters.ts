import type { ProductCollection, ProductMaterial, ProductFilters, ProductSort } from "@/types";

export const MATERIAL_OPTIONS: { id: ProductMaterial; label: string }[] = [
  { id: "22k-gold", label: "22K Gold" },
  { id: "kundan", label: "Kundan" },
  { id: "polki", label: "Polki" },
  { id: "meenakari", label: "Meenakari" },
  { id: "pearls", label: "Pearls" },
  { id: "emerald", label: "Emerald" },
  { id: "ruby", label: "Ruby" },
];

export const COLLECTION_OPTIONS: { id: ProductCollection; label: string }[] = [
  { id: "bridal", label: "Bridal" },
  { id: "festive", label: "Festive" },
  { id: "heritage", label: "Heritage" },
  { id: "everyday", label: "Everyday" },
];

export const SORT_OPTIONS = [
  { id: "popular", label: "Popular" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "newest", label: "Newest" },
] as const;

export interface CatalogFilters {
  category: string;
  minPrice: number;
  maxPrice: number;
  materials: ProductMaterial[];
  collection: string;
  sort: string;
  q: string;
}

export const DEFAULT_FILTERS: CatalogFilters = {
  category: "all",
  minPrice: 0,
  maxPrice: 5000,
  materials: [],
  collection: "",
  sort: "popular",
  q: "",
};

export function filtersFromSearchParams(
  params: URLSearchParams,
  priceBounds: { min: number; max: number }
): CatalogFilters {
  return {
    category: params.get("category") ?? "all",
    minPrice: Number(params.get("minPrice") ?? priceBounds.min),
    maxPrice: Number(params.get("maxPrice") ?? priceBounds.max),
    materials: (params.get("materials")?.split(",").filter(Boolean) ??
      []) as ProductMaterial[],
    collection: params.get("collection") ?? "",
    sort: params.get("sort") ?? "popular",
    q: params.get("q") ?? "",
  };
}

export function filtersToSearchParams(
  filters: CatalogFilters,
  priceBounds: { min: number; max: number }
): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.category !== "all") params.set("category", filters.category);
  if (filters.minPrice > priceBounds.min) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice < priceBounds.max) params.set("maxPrice", String(filters.maxPrice));
  if (filters.materials.length) params.set("materials", filters.materials.join(","));
  if (filters.collection) params.set("collection", filters.collection);
  if (filters.sort !== "popular") params.set("sort", filters.sort);
  if (filters.q) params.set("q", filters.q);
  return params;
}

export function hasActivePriceFilter(
  filters: CatalogFilters,
  priceBounds: { min: number; max: number }
): boolean {
  return filters.minPrice > priceBounds.min || filters.maxPrice < priceBounds.max;
}

export function toProductFilters(
  filters: CatalogFilters,
  priceBounds: { min: number; max: number }
): ProductFilters {
  return {
    category: filters.category,
    minPrice: filters.minPrice > priceBounds.min ? filters.minPrice : undefined,
    maxPrice: filters.maxPrice < priceBounds.max ? filters.maxPrice : undefined,
    materials: filters.materials.length ? filters.materials : undefined,
    collection: filters.collection
      ? (filters.collection as ProductCollection)
      : undefined,
    sort: filters.sort as ProductSort,
    q: filters.q || undefined,
  };
}

export function clearCatalogFilters(
  priceBounds: { min: number; max: number }
): CatalogFilters {
  return {
    category: "all",
    minPrice: priceBounds.min,
    maxPrice: priceBounds.max,
    materials: [],
    collection: "",
    sort: "popular",
    q: "",
  };
}

export function catalogFiltersHref(
  filters: CatalogFilters,
  priceBounds: { min: number; max: number }
): string {
  const params = filtersToSearchParams(filters, priceBounds);
  const qs = params.toString();
  return qs ? `/collections?${qs}` : "/collections";
}

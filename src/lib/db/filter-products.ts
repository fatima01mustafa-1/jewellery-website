import type { Product, ProductFilters, ProductSort } from "@/types";

function sortProducts(items: Product[], sort: ProductSort = "popular"): Product[] {
  const sorted = [...items];
  switch (sort) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "newest":
      return sorted.reverse();
    case "popular":
    default:
      return sorted.sort((a, b) => {
        const score = (p: Product) =>
          (p.bestSeller ? 2 : 0) + (p.featured ? 1 : 0);
        return score(b) - score(a);
      });
  }
}

export function filterProducts(items: Product[], filters: ProductFilters = {}): Product[] {
  let result = [...items];

  if (filters.category && filters.category !== "all") {
    result = result.filter((p) => p.category === filters.category);
  }

  if (filters.minPrice != null) {
    result = result.filter((p) => p.price >= filters.minPrice!);
  }

  if (filters.maxPrice != null) {
    result = result.filter((p) => p.price <= filters.maxPrice!);
  }

  if (filters.materials && filters.materials.length > 0) {
    result = result.filter((p) =>
      filters.materials!.some((m) => p.materials?.includes(m))
    );
  }

  if (filters.collection) {
    result = result.filter((p) => p.collection === filters.collection);
  }

  if (filters.q) {
    const q = filters.q.toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.subtitle?.toLowerCase().includes(q)
    );
  }

  return sortProducts(result, filters.sort);
}

export function getPriceBounds(items: Product[]): { min: number; max: number } {
  if (items.length === 0) return { min: 0, max: 20000 };
  const prices = items.map((p) => p.price);
  return { min: Math.min(...prices), max: Math.max(...prices) };
}

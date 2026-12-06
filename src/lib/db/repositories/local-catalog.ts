import { categories } from "@/lib/data/categories";
import { products } from "@/lib/data/products";
import { filterProducts } from "@/lib/db/filter-products";
import type { ProductFilters } from "@/types";
import type { CatalogRepository } from "./types";

export const localCatalogRepository: CatalogRepository = {
  async getAllProducts() {
    return products;
  },

  async getProductBySlug(slug: string) {
    return products.find((p) => p.slug === slug) ?? null;
  },

  async getProductsByCategory(category: string) {
    if (category === "all") return products;
    return products.filter((p) => p.category === category);
  },

  async getFilteredProducts(filters: ProductFilters) {
    return filterProducts(products, filters);
  },

  async getBestSellers() {
    return products.filter((p) => p.bestSeller);
  },

  async getAllCategories() {
    return categories;
  },
};

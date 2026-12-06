import type { Category, NewsletterEntry, Product, ProductFilters } from "@/types";

export interface CatalogRepository {
  getAllProducts(): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product | null>;
  getProductsByCategory(category: string): Promise<Product[]>;
  getFilteredProducts(filters: ProductFilters): Promise<Product[]>;
  getBestSellers(): Promise<Product[]>;
  getAllCategories(): Promise<Category[]>;
}

export interface NewsletterRepository {
  getSubscribers(): Promise<NewsletterEntry[]>;
  addSubscriber(email: string): Promise<{ success: boolean; message: string }>;
}

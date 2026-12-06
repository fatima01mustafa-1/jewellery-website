import type { Category, Product } from "@/types";

export interface ProductsListResponse {
  products: Product[];
  count: number;
}

export interface CategoriesResponse {
  categories: Category[];
}

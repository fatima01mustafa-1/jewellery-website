import { getCatalogRepository, getNewsletterRepository } from "./repositories/factory";
import type { ProductFilters } from "@/types";

const catalog = getCatalogRepository();
const newsletter = getNewsletterRepository();

export const getAllProducts = () => catalog.getAllProducts();
export const getProductBySlug = (slug: string) => catalog.getProductBySlug(slug);
export const getProductsByCategory = (category: string) =>
  catalog.getProductsByCategory(category);
export const getFilteredProducts = (filters: ProductFilters) =>
  catalog.getFilteredProducts(filters);
export const getBestSellers = () => catalog.getBestSellers();
export const getAllCategories = () => catalog.getAllCategories();

export const getNewsletterSubscribers = () => newsletter.getSubscribers();
export const addNewsletterSubscriber = (email: string) => newsletter.addSubscriber(email);

export type ProductMaterial =
  | "22k-gold"
  | "kundan"
  | "polki"
  | "meenakari"
  | "pearls"
  | "emerald"
  | "ruby";

export type ProductCollection = "bridal" | "festive" | "heritage" | "everyday";

export type ProductSort = "popular" | "price-asc" | "price-desc" | "newest";

export interface ProductFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  materials?: ProductMaterial[];
  collection?: ProductCollection;
  sort?: ProductSort;
  q?: string;
}
export type ProductCategory =
  | "necklaces"
  | "chokers"
  | "earrings"
  | "bracelets"
  | "rings"
  | "heritage-pearls";

export type ProductBadge =
  | "heirloom-grade"
  | "limited-edition"
  | "signature-craft"
  | "one-of-a-kind"
  | "heritage-masterpiece";

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle?: string;
  description: string;
  price: number;
  currency: "PKR" | "USD" | "GBP";
  category: ProductCategory;
  images: string[];
  badge?: ProductBadge;
  featured?: boolean;
  bestSeller?: boolean;
  materials?: ProductMaterial[];
  collection?: ProductCollection;
  specifications?: Record<string, string>;
  careGuide?: string;
  shippingInfo?: string;
}

export interface Category {
  id: ProductCategory;
  name: string;
  slug: string;
  pieceCount: number;
  image: string;
  description: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface NewsletterEntry {
  email: string;
  subscribedAt: string;
}

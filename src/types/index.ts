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
  currency: "USD" | "GBP";
  category: ProductCategory;
  images: string[];
  badge?: ProductBadge;
  featured?: boolean;
  bestSeller?: boolean;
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

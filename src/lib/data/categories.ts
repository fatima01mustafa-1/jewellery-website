import type { Category } from "@/types";
import { products } from "./products";

function countCategory(slug: Category["slug"]) {
  return products.filter((p) => p.category === slug).length;
}

export const categories: Category[] = [
  {
    id: "necklaces",
    name: "Necklaces",
    slug: "necklaces",
    pieceCount: countCategory("necklaces"),
    image: "/images/categories/necklaces-emerald-pearl.png",
    description: "Statement necklaces for bridal and festive occasions.",
  },
  {
    id: "chokers",
    name: "Chokers",
    slug: "chokers",
    pieceCount: countCategory("chokers"),
    image: "/images/categories/chokers-tahitian-rose.png",
    description: "Chokers with pearl and stone accents.",
  },
  {
    id: "earrings",
    name: "Earrings",
    slug: "earrings",
    pieceCount: countCategory("earrings"),
    image: "/images/categories/earrings-bird-pearl.png",
    description: "Chandbalis, jhumkas and ear chains.",
  },
  {
    id: "rings",
    name: "Rings",
    slug: "rings",
    pieceCount: countCategory("rings"),
    image: "/images/products/sovereign-sapphire-band.png",
    description: "Statement and everyday rings.",
  },
  {
    id: "bracelets",
    name: "Bracelets",
    slug: "bracelets",
    pieceCount: countCategory("bracelets"),
    image: "/images/products/ruby-blossom-bracelet.png",
    description: "Bangles, cuffs and bracelets.",
  },
];

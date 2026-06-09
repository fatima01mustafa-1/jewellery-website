import type { Category } from "@/types";

export const categories: Category[] = [
  {
    id: "necklaces",
    name: "Necklaces",
    slug: "necklaces",
    pieceCount: 42,
    image: "/images/categories/necklaces-emerald-pearl.png",
    description:
      "Ornate antique necklaces with emeralds, pearls, and gold filigree.",
  },
  {
    id: "chokers",
    name: "Chokers",
    slug: "chokers",
    pieceCount: 18,
    image: "/images/categories/chokers-tahitian-rose.png",
    description: "Vintage chokers with pearl work and regal centerpieces.",
  },
  {
    id: "earrings",
    name: "Earrings",
    slug: "earrings",
    pieceCount: 56,
    image: "/images/categories/earrings-bird-pearl.png",
    description: "Chandelier drops, chandbalis, and heirloom ear chains.",
  },
];

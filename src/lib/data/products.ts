import type { Product } from "@/types";

export const products: Product[] = [
  {
    id: "emerald-pearl-choker",
    slug: "emerald-pearl-choker",
    name: "Handcrafted Emerald & Pearl Choker",
    description:
      "An exquisite testament to artisanal mastery, this choker features hand-selected Zambian emeralds entwined with luminous South Sea pearls. Set in 18k antique-finished gold, each piece is a singular heirloom intended for the most discerning collections.",
    price: 12450,
    currency: "USD",
    category: "chokers",
    images: [
      "/images/products/emerald-pearl-choker.png",
      "/images/categories/necklaces-emerald-pearl.png",
      "/images/categories/chokers-tahitian-rose.png",
    ],
    badge: "limited-edition",
    featured: true,
    specifications: {
      Gemstones: "4.5ct Natural Zambian Emeralds",
      Pearls: "12mm AAA Grade South Sea Pearls",
      Metal: "18k Recycled Yellow Gold",
      Length: '14" with 2" adjustable extender',
    },
    careGuide:
      "To preserve the lustre of your pearls and emeralds, avoid contact with perfumes and cosmetics. Clean gently with a soft, lint-free cloth after each wear and store in the provided silk-lined box.",
    shippingInfo:
      "Complimentary white-glove shipping worldwide. Includes a GIA certificate and a unique provenance dossier detailing the history of the materials.",
  },
  {
    id: "imperial-kundan-mala",
    slug: "imperial-kundan-mala",
    name: "Imperial Kundan Mala",
    subtitle: "Antique Gold & Uncut Diamonds",
    description:
      "A macro masterpiece of royal Kundan craftsmanship featuring brilliant white stones in antique gold with silver accents.",
    price: 18400,
    currency: "USD",
    category: "necklaces",
    images: ["/images/products/imperial-kundan-mala.png"],
    badge: "heritage-masterpiece",
    featured: true,
  },
  {
    id: "verdant-matinee",
    slug: "verdant-matinee",
    name: "The Verdant Matinee",
    subtitle: "Emerald, Blue Enamel & Basra Pearls",
    description:
      "A stunning emerald and pearl brooch with blue-enameled gold petals and diamond accents.",
    price: 12850,
    currency: "USD",
    category: "necklaces",
    images: ["/images/products/verdant-matinee.png"],
    featured: true,
  },
  {
    id: "celestial-spectrum",
    slug: "celestial-spectrum",
    name: "Celestial Spectrum",
    subtitle: "Multi-Gemstone & Tahitian Pearl",
    description:
      "A vibrant Navratna-style necklace with dark grey pearls and a teardrop carnelian pendant.",
    price: 9200,
    currency: "USD",
    category: "necklaces",
    images: ["/images/products/celestial-spectrum-necklace.png"],
    featured: true,
  },
  {
    id: "empress-solitaire",
    slug: "empress-solitaire",
    name: "The Empress Solitaire",
    description: "Vintage gold ring with ornate basket setting and brilliant solitaire.",
    price: 4850,
    currency: "USD",
    category: "rings",
    images: ["/images/products/imperial-kundan-mala.png"],
    badge: "heirloom-grade",
    bestSeller: true,
  },
  {
    id: "victorian-pearl-drops",
    slug: "victorian-pearl-drops",
    name: "Victorian Pearl Drops",
    description: "Antique Victorian gold earrings with enameling and seed pearls.",
    price: 2100,
    currency: "USD",
    category: "earrings",
    images: ["/images/products/victorian-pearl-drops.png"],
    badge: "limited-edition",
    bestSeller: true,
  },
  {
    id: "ruby-blossom-bangle",
    slug: "ruby-blossom-bangle",
    name: "Ruby Blossom Bangle",
    description:
      "Delicate antique gold bracelet with rubies and diamonds in a floral pattern.",
    price: 3400,
    currency: "USD",
    category: "bracelets",
    images: ["/images/products/ruby-blossom-bracelet.png"],
    badge: "signature-craft",
    bestSeller: true,
  },
  {
    id: "royal-sapphire-crest",
    slug: "royal-sapphire-crest",
    name: "Royal Sapphire Crest",
    description: "Regal sapphire and diamond brooch in fleur-de-lis form.",
    price: 6200,
    currency: "USD",
    category: "rings",
    images: ["/images/products/sovereign-sapphire-band.png"],
    badge: "one-of-a-kind",
    bestSeller: true,
  },
  {
    id: "jade-peacock-chandbalis",
    slug: "jade-peacock-chandbalis",
    name: "Jade & Pearl Peacock Jhumkas",
    subtitle: "Traditional",
    description: "Antique gold chandbalis with carved jade and peacock motifs.",
    price: 6400,
    currency: "USD",
    category: "earrings",
    images: ["/images/products/jade-peacock-chandbalis.png"],
  },
  {
    id: "veda-ruby-chandbalis",
    slug: "veda-ruby-chandbalis",
    name: "Veda Ruby Chandbalis",
    subtitle: "22K Gold & Pigeon Blood Rubies",
    description: "Gold earrings with filigree work, rubies, and seed pearls.",
    price: 5600,
    currency: "USD",
    category: "earrings",
    images: ["/images/products/meenakari-ear-chains.png"],
    badge: "limited-edition",
    featured: true,
  },
  {
    id: "sovereign-band",
    slug: "sovereign-band",
    name: "The Sovereign Band",
    subtitle: "Deep Blue Sapphire & Oxidized Silver",
    description: "Majestic gold signet ring with faceted sapphire and micro-diamonds.",
    price: 7950,
    currency: "USD",
    category: "rings",
    images: ["/images/products/sovereign-sapphire-band.png"],
    featured: true,
  },
  {
    id: "heritage-floral-bangles",
    slug: "heritage-floral-bangles",
    name: "Heritage Floral Bangles",
    subtitle: "24K Gold Filigree Work",
    description: "Heavy gold bangles with floral engravings and emerald studs.",
    price: 11200,
    currency: "USD",
    category: "bracelets",
    images: ["/images/products/ruby-blossom-bracelet.png"],
    featured: true,
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(category: string): Product[] {
  if (category === "all") return products;
  return products.filter((p) => p.category === category);
}

export function getBestSellers(): Product[] {
  return products.filter((p) => p.bestSeller);
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.featured);
}

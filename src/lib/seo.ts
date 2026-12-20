import type { Metadata } from "next";
import { COLLECTION_OPTIONS } from "@/lib/catalog-filters";
import type { Category, Product, ProductCollection } from "@/types";

export const SITE_URL = "https://www.jhumk.com";
export const SITE_NAME = "jhumK";
export const DEFAULT_TITLE = "jhumK | Statement Jewellery";
export const DEFAULT_DESCRIPTION =
  "jhumK — distinctive jewellery for every occasion. Shop necklaces, earrings, bracelets and rings.";
export const DEFAULT_OG_IMAGE = "/images/hero/heritage-polki-mala.png";
export const DEFAULT_OG_IMAGE_ALT = "jhumK statement jewellery set";

const COLLECTION_IDS = new Set<string>(COLLECTION_OPTIONS.map((option) => option.id));

export function searchParamsFromRecord(
  params: Record<string, string | string[] | undefined>
): URLSearchParams {
  const urlParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (typeof value === "string") urlParams.set(key, value);
  });
  return urlParams;
}

export function productMetaDescription(product: Product): string {
  const lead = product.subtitle
    ? `${product.name}, ${product.subtitle}.`
    : `${product.name}.`;
  return `${lead} ${product.description} Shop this piece from jhumK.`;
}

export function collectionIndexDescription(): string {
  return "Shop the jhumK collection of statement jewellery, including necklaces, chokers, earrings, bracelets and rings.";
}

export function categoryMetaDescription(category: Category): string {
  return `${category.name} from jhumK. ${category.description} Shop the jhumK collection.`;
}

export function namedCollectionMetaDescription(label: string): string {
  return `Shop the ${label} collection from jhumK.`;
}

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  absoluteTitle?: boolean;
  index?: boolean;
}

export function buildPageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  imageAlt = DEFAULT_OG_IMAGE_ALT,
  absoluteTitle = false,
  index = true,
}: PageMetadataInput): Metadata {
  const socialTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const canonical = path;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical,
    },
    robots: index
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title: socialTitle,
      description,
      url: canonical,
      type: "website",
      siteName: SITE_NAME,
      locale: "en_PK",
      images: [
        {
          url: image,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [image],
    },
  };
}

export function homepageMetadata(): Metadata {
  return buildPageMetadata({
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    path: "/",
    absoluteTitle: true,
  });
}

export function productPageMetadata(product: Product): Metadata {
  return buildPageMetadata({
    title: product.name,
    description: productMetaDescription(product),
    path: `/products/${product.slug}`,
    image: product.images[0] ?? DEFAULT_OG_IMAGE,
    imageAlt: product.name,
  });
}

export function productNotFoundMetadata(): Metadata {
  return {
    title: "Product Not Found",
    robots: { index: false, follow: true },
  };
}

interface CollectionSeoInput {
  searchParams: URLSearchParams;
  categories: Category[];
  products: Product[];
}

function firstParam(params: URLSearchParams, key: string): string {
  return params.get(key)?.trim() ?? "";
}

function hasNonCanonicalCollectionParams(params: URLSearchParams): boolean {
  const sort = firstParam(params, "sort");
  const query = firstParam(params, "q");
  const materials = firstParam(params, "materials");
  return Boolean(
    (sort && sort !== "popular") ||
      query ||
      materials ||
      params.has("minPrice") ||
      params.has("maxPrice")
  );
}

function collectionImage(
  products: Product[],
  collection: ProductCollection
): { image: string; imageAlt: string } {
  const match = products.find((product) => product.collection === collection);
  if (match?.images[0]) {
    return { image: match.images[0], imageAlt: match.name };
  }
  return { image: DEFAULT_OG_IMAGE, imageAlt: DEFAULT_OG_IMAGE_ALT };
}

export function collectionPageMetadata({
  searchParams,
  categories,
  products,
}: CollectionSeoInput): Metadata {
  const categorySlug = firstParam(searchParams, "category");
  const collectionSlug = firstParam(searchParams, "collection");
  const category =
    categorySlug && categorySlug !== "all"
      ? categories.find((item) => item.slug === categorySlug)
      : undefined;
  const namedCollection = COLLECTION_IDS.has(collectionSlug)
    ? COLLECTION_OPTIONS.find((item) => item.id === collectionSlug)
    : undefined;
  const extraParams = hasNonCanonicalCollectionParams(searchParams);
  const unknownCategory = Boolean(categorySlug && categorySlug !== "all" && !category);
  const unknownCollection = Boolean(collectionSlug && !namedCollection);
  const mixedFacets = Boolean(category && namedCollection);

  const indexable =
    !extraParams && !unknownCategory && !unknownCollection && !mixedFacets;

  if (indexable && category) {
    return buildPageMetadata({
      title: category.name,
      description: categoryMetaDescription(category),
      path: `/collections?category=${category.slug}`,
      image: category.image,
      imageAlt: category.name,
    });
  }

  if (indexable && namedCollection) {
    const visual = collectionImage(products, namedCollection.id);
    return buildPageMetadata({
      title: `${namedCollection.label} Collection`,
      description: namedCollectionMetaDescription(namedCollection.label),
      path: `/collections?collection=${namedCollection.id}`,
      image: visual.image,
      imageAlt: visual.imageAlt,
    });
  }

  if (indexable) {
    return buildPageMetadata({
      title: "Collection",
      description: collectionIndexDescription(),
      path: "/collections",
    });
  }

  const canonicalPath = category
    ? `/collections?category=${category.slug}`
    : namedCollection
      ? `/collections?collection=${namedCollection.id}`
      : "/collections";

  const fallbackTitle = category
    ? category.name
    : namedCollection
      ? `${namedCollection.label} Collection`
      : "Collection";
  const fallbackDescription = category
    ? categoryMetaDescription(category)
    : namedCollection
      ? namedCollectionMetaDescription(namedCollection.label)
      : collectionIndexDescription();
  const fallbackImage = category?.image ?? DEFAULT_OG_IMAGE;
  const fallbackAlt = category?.name ?? DEFAULT_OG_IMAGE_ALT;

  return buildPageMetadata({
    title: fallbackTitle,
    description: fallbackDescription,
    path: canonicalPath,
    image: fallbackImage,
    imageAlt: fallbackAlt,
    index: false,
  });
}

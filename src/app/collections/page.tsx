import type { Metadata } from "next";
import { Suspense } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CollectionCatalog } from "@/components/collections/CollectionCatalog";
import { getAllCategories, getAllProducts, getFilteredProducts } from "@/lib/db";
import { filtersFromSearchParams } from "@/lib/catalog-filters";
import { getPriceBounds } from "@/lib/db/filter-products";
import { collectionPageMetadata, searchParamsFromRecord } from "@/lib/seo";

interface CollectionsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  searchParams,
}: CollectionsPageProps): Promise<Metadata> {
  const params = searchParamsFromRecord(await searchParams);
  const [categories, products] = await Promise.all([
    getAllCategories(),
    getAllProducts(),
  ]);
  return collectionPageMetadata({
    searchParams: params,
    categories,
    products,
  });
}

export default async function CollectionsPage({ searchParams }: CollectionsPageProps) {
  const params = await searchParams;
  const urlParams = searchParamsFromRecord(params);

  const allProducts = await getAllProducts();
  const categories = await getAllCategories();
  const priceBounds = getPriceBounds(allProducts);
  const filters = filtersFromSearchParams(urlParams, priceBounds);

  const products = await getFilteredProducts({
    category: filters.category,
    minPrice: filters.minPrice > priceBounds.min ? filters.minPrice : undefined,
    maxPrice: filters.maxPrice < priceBounds.max ? filters.maxPrice : undefined,
    materials: filters.materials.length ? filters.materials : undefined,
    collection: filters.collection
      ? (filters.collection as "bridal" | "festive" | "heritage" | "everyday")
      : undefined,
    sort: filters.sort as "popular" | "price-asc" | "price-desc" | "newest",
    q: filters.q || undefined,
  });

  return (
    <>
      <Navbar />
      <main className="pt-28 md:pt-32 pb-24 md:pb-28">
        <Suspense
          fallback={
            <div className="px-margin-desktop max-w-container-max mx-auto py-20 text-center text-on-surface-variant">
              Loading collection…
            </div>
          }
        >
          <CollectionCatalog
            initialProducts={products}
            categories={categories}
            allProducts={allProducts}
          />
        </Suspense>
      </main>
      <Footer variant="product" />
    </>
  );
}

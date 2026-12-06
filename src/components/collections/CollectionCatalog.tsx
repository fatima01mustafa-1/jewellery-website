"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Category, Product } from "@/types";
import { ProductCard } from "@/components/ui/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import { CollectionSidebar } from "./CollectionSidebar";
import { CollectionToolbar } from "./CollectionToolbar";
import { ActiveFilterTags } from "./ActiveFilterTags";
import {
  catalogFiltersHref,
  clearCatalogFilters,
  filtersFromSearchParams,
  toProductFilters,
  type CatalogFilters,
} from "@/lib/catalog-filters";
import { filterProducts, getPriceBounds } from "@/lib/db/filter-products";

interface CollectionCatalogProps {
  initialProducts: Product[];
  categories: Category[];
  allProducts: Product[];
}

export function CollectionCatalog({
  initialProducts,
  categories,
  allProducts,
}: CollectionCatalogProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const priceBounds = useMemo(() => getPriceBounds(allProducts), [allProducts]);
  const paramsKey = searchParams.toString();

  const urlFilters = useMemo(
    () => filtersFromSearchParams(new URLSearchParams(paramsKey), priceBounds),
    [paramsKey, priceBounds]
  );

  const [pendingFilters, setPendingFilters] = useState<CatalogFilters | null>(null);
  const [searchInput, setSearchInput] = useState(urlFilters.q);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const priceDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filters = pendingFilters ?? urlFilters;

  const products = useMemo(() => {
    if (!pendingFilters) {
      const urlProductFilters = toProductFilters(urlFilters, priceBounds);
      const clientCount = filterProducts(allProducts, urlProductFilters).length;
      if (clientCount === initialProducts.length) {
        return initialProducts;
      }
    }
    return filterProducts(allProducts, toProductFilters(filters, priceBounds));
  }, [allProducts, filters, priceBounds, pendingFilters, urlFilters, initialProducts]);

  useEffect(() => {
    setPendingFilters(null);
    setSearchInput(urlFilters.q);
  }, [paramsKey, urlFilters.q]);

  useEffect(() => {
    return () => {
      if (priceDebounceRef.current) clearTimeout(priceDebounceRef.current);
    };
  }, []);

  const updateFilters = useCallback(
    (next: CatalogFilters) => {
      setPendingFilters(next);
      router.replace(catalogFiltersHref(next, priceBounds), { scroll: false });
    },
    [router, priceBounds]
  );

  const updatePriceFilters = useCallback(
    (next: CatalogFilters) => {
      setPendingFilters(next);
      if (priceDebounceRef.current) clearTimeout(priceDebounceRef.current);
      priceDebounceRef.current = setTimeout(() => {
        router.replace(catalogFiltersHref(next, priceBounds), { scroll: false });
      }, 300);
    },
    [router, priceBounds]
  );

  function handleSearch() {
    updateFilters({ ...filters, q: searchInput.trim() });
  }

  function handleSortChange(sort: string) {
    updateFilters({ ...filters, sort });
  }

  function handleClearAll() {
    setSearchInput("");
    updateFilters(clearCatalogFilters(priceBounds));
  }

  function removeFilter(key: keyof CatalogFilters, value?: string) {
    const next = { ...filters };
    switch (key) {
      case "category":
        next.category = "all";
        break;
      case "materials":
        next.materials = value
          ? next.materials.filter((m) => m !== value)
          : [];
        break;
      case "collection":
        next.collection = "";
        break;
      case "q":
        next.q = "";
        setSearchInput("");
        break;
      case "minPrice":
        next.minPrice = priceBounds.min;
        next.maxPrice = priceBounds.max;
        break;
    }
    updateFilters(next);
  }

  const categoryList = categories.map((c) => ({ slug: c.slug, name: c.name }));

  return (
    <div className="px-margin-desktop max-w-container-max mx-auto">
      <CollectionToolbar
        query={searchInput}
        sort={filters.sort}
        onQueryChange={setSearchInput}
        onSortChange={handleSortChange}
        onSearch={handleSearch}
        onOpenFilters={() => setMobileFiltersOpen(true)}
      />

      <ActiveFilterTags
        filters={filters}
        categories={categoryList}
        priceBounds={priceBounds}
        onRemove={removeFilter}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-10 lg:gap-14">
        <CollectionSidebar
          categories={categoryList}
          priceBounds={priceBounds}
          filters={filters}
          onFiltersChange={updateFilters}
          onPriceChange={updatePriceFilters}
          onClearAll={handleClearAll}
          className="hidden lg:block sticky top-28 self-start"
        />

        {mobileFiltersOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <button
              type="button"
              className="absolute inset-0 bg-on-surface/40"
              onClick={() => setMobileFiltersOpen(false)}
              aria-label="Close filters"
            />
            <div className="absolute left-0 top-0 bottom-0 w-[min(320px,85vw)] bg-surface p-6 overflow-y-auto shadow-xl">
              <CollectionSidebar
                categories={categoryList}
                priceBounds={priceBounds}
                filters={filters}
                onFiltersChange={(next) => {
                  updateFilters(next);
                  setMobileFiltersOpen(false);
                }}
                onPriceChange={updatePriceFilters}
                onClearAll={handleClearAll}
              />
            </div>
          </div>
        )}

        <div>
          <p className="text-sm text-on-surface-variant mb-8 tracking-wide">
            {products.length} {products.length === 1 ? "piece" : "pieces"}
          </p>

          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-gutter md:gap-8">
              {products.map((product, i) => (
                <Reveal key={product.id} delay={(i % 3) * 60}>
                  <ProductCard product={product} variant="catalogue" />
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="text-center text-on-surface-variant py-20 border border-outline-variant/50 bg-surface max-w-md mx-auto rounded-sm">
              No pieces match your filters. Try adjusting your selection.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import {
  COLLECTION_OPTIONS,
  hasActivePriceFilter,
  MATERIAL_OPTIONS,
  type CatalogFilters,
} from "@/lib/catalog-filters";

interface ActiveFilterTagsProps {
  filters: CatalogFilters;
  categories: { slug: string; name: string }[];
  priceBounds: { min: number; max: number };
  onRemove: (key: keyof CatalogFilters, value?: string) => void;
}

export function ActiveFilterTags({
  filters,
  categories,
  priceBounds,
  onRemove,
}: ActiveFilterTagsProps) {
  const tags: { key: keyof CatalogFilters; label: string; value?: string }[] = [];

  if (filters.category !== "all") {
    const cat = categories.find((c) => c.slug === filters.category);
    tags.push({ key: "category", label: cat?.name ?? filters.category });
  }

  filters.materials.forEach((m) => {
    const mat = MATERIAL_OPTIONS.find((o) => o.id === m);
    tags.push({ key: "materials", label: mat?.label ?? m, value: m });
  });

  if (filters.collection) {
    const col = COLLECTION_OPTIONS.find((o) => o.id === filters.collection);
    tags.push({ key: "collection", label: col?.label ?? filters.collection });
  }

  if (filters.q) {
    tags.push({ key: "q", label: `"${filters.q}"` });
  }

  if (hasActivePriceFilter(filters, priceBounds)) {
    tags.push({
      key: "minPrice",
      label: `$${filters.minPrice.toLocaleString()} – $${filters.maxPrice.toLocaleString()}`,
    });
  }

  if (tags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 mb-8">
      {tags.map((tag, i) => (
        <button
          key={`${tag.key}-${tag.value ?? tag.label}-${i}`}
          type="button"
          onClick={() => onRemove(tag.key, tag.value)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full border border-primary/25 bg-primary/5 text-primary hover:bg-primary/10 transition-colors"
        >
          {tag.label}
          <span aria-hidden className="text-primary/60">
            ×
          </span>
        </button>
      ))}
    </div>
  );
}

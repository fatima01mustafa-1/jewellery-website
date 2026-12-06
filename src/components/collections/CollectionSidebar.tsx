"use client";

import type { ProductMaterial } from "@/types";
import {
  COLLECTION_OPTIONS,
  MATERIAL_OPTIONS,
  type CatalogFilters,
} from "@/lib/catalog-filters";

interface CollectionSidebarProps {
  categories: { slug: string; name: string }[];
  priceBounds: { min: number; max: number };
  filters: CatalogFilters;
  onFiltersChange: (filters: CatalogFilters) => void;
  onPriceChange: (filters: CatalogFilters) => void;
  onClearAll: () => void;
  className?: string;
}

export function CollectionSidebar({
  categories,
  priceBounds,
  filters,
  onFiltersChange,
  onPriceChange,
  onClearAll,
  className = "",
}: CollectionSidebarProps) {
  function toggleMaterial(material: ProductMaterial) {
    const materials = filters.materials.includes(material)
      ? filters.materials.filter((m) => m !== material)
      : [...filters.materials, material];
    onFiltersChange({ ...filters, materials });
  }

  function toggleCategory(slug: string) {
    onFiltersChange({
      ...filters,
      category: filters.category === slug ? "all" : slug,
    });
  }

  return (
    <aside className={`space-y-8 ${className}`}>
      <div className="flex items-center justify-between">
        <h2 className="font-label-md text-antique-gold">Filters</h2>
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs text-on-surface-variant hover:text-primary transition-colors"
        >
          Clear all
        </button>
      </div>

      <div>
        <h3 className="text-sm font-medium text-on-surface mb-4">Price Range</h3>
        <input
          type="range"
          min={priceBounds.min}
          max={priceBounds.max}
          step={100}
          value={filters.maxPrice}
          onChange={(e) =>
            onPriceChange({ ...filters, maxPrice: Number(e.target.value) })
          }
          className="w-full accent-primary"
        />
        <div className="flex gap-3 mt-3">
          <label className="flex-1">
            <span className="text-[10px] uppercase tracking-wider text-on-surface-variant">
              From
            </span>
            <input
              type="number"
              value={filters.minPrice}
              min={priceBounds.min}
              max={filters.maxPrice}
              onChange={(e) =>
                onPriceChange({ ...filters, minPrice: Number(e.target.value) })
              }
              className="mt-1 w-full border border-outline-variant/60 bg-surface px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-primary/40"
            />
          </label>
          <label className="flex-1">
            <span className="text-[10px] uppercase tracking-wider text-on-surface-variant">
              To
            </span>
            <input
              type="number"
              value={filters.maxPrice}
              min={filters.minPrice}
              max={priceBounds.max}
              onChange={(e) =>
                onPriceChange({ ...filters, maxPrice: Number(e.target.value) })
              }
              className="mt-1 w-full border border-outline-variant/60 bg-surface px-3 py-2 text-sm rounded-sm focus:outline-none focus:border-primary/40"
            />
          </label>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-on-surface mb-4">Category</h3>
        <ul className="space-y-2.5">
          {categories.map((cat) => (
            <li key={cat.slug}>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.category === cat.slug}
                  onChange={() => toggleCategory(cat.slug)}
                  className="h-4 w-4 rounded-sm border-outline-variant accent-primary"
                />
                <span className="text-sm text-on-surface-variant group-hover:text-on-surface transition-colors">
                  {cat.name}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-sm font-medium text-on-surface mb-4">Material</h3>
        <ul className="space-y-2.5">
          {MATERIAL_OPTIONS.map((mat) => (
            <li key={mat.id}>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={filters.materials.includes(mat.id)}
                  onChange={() => toggleMaterial(mat.id)}
                  className="h-4 w-4 rounded-sm border-outline-variant accent-primary"
                />
                <span className="text-sm text-on-surface-variant group-hover:text-on-surface transition-colors">
                  {mat.label}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-sm font-medium text-on-surface mb-4">Collection</h3>
        <select
          value={filters.collection}
          onChange={(e) =>
            onFiltersChange({ ...filters, collection: e.target.value })
          }
          className="w-full border border-outline-variant/60 bg-surface px-3 py-2.5 text-sm rounded-sm focus:outline-none focus:border-primary/40"
        >
          <option value="">All Collections</option>
          {COLLECTION_OPTIONS.map((col) => (
            <option key={col.id} value={col.id}>
              {col.label}
            </option>
          ))}
        </select>
      </div>
    </aside>
  );
}

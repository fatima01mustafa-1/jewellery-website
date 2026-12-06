"use client";

import { SORT_OPTIONS } from "@/lib/catalog-filters";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

interface CollectionToolbarProps {
  query: string;
  sort: string;
  onQueryChange: (q: string) => void;
  onSortChange: (sort: string) => void;
  onSearch: () => void;
  onOpenFilters?: () => void;
}

export function CollectionToolbar({
  query,
  sort,
  onQueryChange,
  onSortChange,
  onSearch,
  onOpenFilters,
}: CollectionToolbarProps) {
  return (
    <div className="space-y-6 mb-10">
      <h1 className="font-headline-lg text-headline-md text-on-surface text-center">
        Product Catalog
      </h1>

      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
        {onOpenFilters && (
          <button
            type="button"
            onClick={onOpenFilters}
            className="lg:hidden btn-outline py-2.5 px-5 text-xs shrink-0"
          >
            Filters
          </button>
        )}

        <form
          className="flex-1 relative"
          onSubmit={(e) => {
            e.preventDefault();
            onSearch();
          }}
        >
          <MaterialIcon
            name="search"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg pointer-events-none"
          />
          <input
            type="search"
            placeholder="Search pieces..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            className="w-full border border-outline-variant/60 bg-surface pl-11 pr-4 py-3 text-sm rounded-full focus:outline-none focus:border-primary/40"
          />
        </form>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="sort-select" className="text-xs text-on-surface-variant whitespace-nowrap">
            Sort by
          </label>
          <select
            id="sort-select"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="border border-outline-variant/60 bg-surface px-4 py-3 text-sm rounded-full focus:outline-none focus:border-primary/40"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

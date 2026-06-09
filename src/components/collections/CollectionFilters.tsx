"use client";

import { useRouter, useSearchParams } from "next/navigation";

const filters = [
  { id: "all", label: "All" },
  { id: "necklaces", label: "Necklaces" },
  { id: "chokers", label: "Chokers" },
  { id: "earrings", label: "Earrings" },
  { id: "rings", label: "Rings" },
  { id: "bracelets", label: "Bracelets" },
];

export function CollectionFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const active = searchParams.get("category") ?? "all";

  function setCategory(category: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (category === "all") params.delete("category");
    else params.set("category", category);
    router.push(`/collections?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap justify-center gap-2 md:gap-3" role="tablist" aria-label="Filter collection">
      {filters.map((filter) => {
        const isActive = active === filter.id;
        return (
          <button
            key={filter.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => setCategory(filter.id)}
            className={`px-5 py-2.5 text-sm tracking-wide transition-all duration-200 border ${
              isActive
                ? "border-primary-container bg-primary-container text-on-primary"
                : "border-outline-variant/80 text-on-surface-variant hover:border-primary hover:text-primary bg-transparent"
            }`}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}

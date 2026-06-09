"use client";

import { useState } from "react";
import Image from "next/image";
import type { Product } from "@/types";
import { Badge } from "@/components/ui/Badge";

interface ProductGalleryProps {
  product: Product;
}

export function ProductGallery({ product }: ProductGalleryProps) {
  const images = product.images;
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSrc = images[activeIndex] ?? images[0];

  return (
    <div className="space-y-4 md:space-y-5">
      <div className="archival-frame lustre-shadow">
        <div className="archival-frame-inner relative aspect-[4/5]">
          <Image
            key={activeSrc}
            src={activeSrc}
            alt={product.name}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
          {product.badge && (
            <div className="absolute top-4 left-4 z-10">
              <Badge badge={product.badge} />
            </div>
          )}
        </div>
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-3 md:gap-4">
          {images.slice(0, 3).map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`archival-frame p-2 transition-[border-color,box-shadow] duration-200 ${
                activeIndex === index
                  ? "border-primary/40 ring-1 ring-primary/20"
                  : "opacity-80 hover:opacity-100"
              }`}
              aria-label={`View image ${index + 1}`}
              aria-current={activeIndex === index}
            >
              <div className="relative aspect-square overflow-hidden bg-surface-container-low">
                <Image
                  src={src}
                  alt={`${product.name} — view ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="120px"
                />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

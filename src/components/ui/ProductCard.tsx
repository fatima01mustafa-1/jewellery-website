import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/utils/format";
import { Badge } from "@/components/ui/Badge";

interface ProductCardProps {
  product: Product;
  variant?: "grid" | "catalogue" | "compact" | "minimal";
}

export function ProductCard({ product, variant = "grid" }: ProductCardProps) {
  const href = `/products/${product.slug}`;
  const isCompact = variant === "compact";
  const isCatalogue = variant === "catalogue" || variant === "minimal";

  const aspectClass = isCompact ? "aspect-[3/4]" : isCatalogue ? "aspect-square" : "aspect-[4/5]";
  const imagePadding = variant === "catalogue" ? "p-5 md:p-6" : "";
  const imageFit = variant === "catalogue" ? "object-contain" : "object-cover";

  return (
    <Link href={href} className="group block">
      <div
        className={`archival-frame transition-[box-shadow,transform,border-color] duration-300 group-hover:lustre-shadow-sm group-hover:-translate-y-0.5 group-hover:border-primary/20 mb-5`}
      >
        <div className={`archival-frame-inner relative ${aspectClass} overflow-hidden`}>
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className={`${imageFit} ${imagePadding} transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
            sizes={
              isCatalogue
                ? "(max-width: 640px) 50vw, 25vw"
                : "(max-width: 768px) 100vw, 33vw"
            }
          />
          {product.badge && (
            <div className="absolute top-3 left-3 z-10">
              <Badge badge={product.badge} />
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-on-surface/0 group-hover:bg-on-surface/15 transition-colors duration-300">
            <span className="font-label-md text-[10px] text-surface opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 tracking-[0.2em]">
              View Piece
            </span>
          </div>
        </div>
      </div>

      <div className={variant === "grid" ? "text-center px-1" : ""}>
        <h3
          className={`font-headline-md text-on-surface group-hover:text-primary transition-colors duration-200 ${isCatalogue ? "text-base leading-snug" : ""}`}
        >
          {product.name}
        </h3>
        {product.subtitle && (
          <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">{product.subtitle}</p>
        )}
        <p className="font-display-lg text-primary mt-2 text-base tracking-wide">
          {formatPrice(product.price, product.currency)}
        </p>
      </div>
    </Link>
  );
}

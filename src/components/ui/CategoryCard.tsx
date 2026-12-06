import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types";

interface CategoryCardProps {
  category: Category;
  compact?: boolean;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Link href={`/collections?category=${category.slug}`} className="group block">
      <div className="archival-frame transition-[box-shadow,transform] duration-300 group-hover:lustre-shadow-sm group-hover:-translate-y-0.5">
        <div className="archival-frame-inner aspect-[4/5]">
          <Image
            src={category.image}
            alt={category.name}
            fill
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-on-surface/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
      </div>
      <div className="mt-6 text-center">
        <h3 className="font-headline-md text-on-surface group-hover:text-primary transition-colors duration-200">
          {category.name}
        </h3>
        <p className="text-sm text-on-surface-variant mt-1.5">
          {category.pieceCount} {category.pieceCount === 1 ? "piece" : "pieces"}
        </p>
      </div>
    </Link>
  );
}

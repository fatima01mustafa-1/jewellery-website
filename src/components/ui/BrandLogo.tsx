import Image from "next/image";
import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
  priority?: boolean;
}

const sizeMap = {
  sm: { width: 128, height: 128, className: "h-10 w-10 md:h-11 md:w-11" },
  md: { width: 160, height: 160, className: "h-12 w-12 md:h-14 md:w-14" },
  lg: { width: 200, height: 200, className: "h-16 w-16 md:h-20 md:w-20" },
};

const wordmarkClass = {
  sm: "text-xl md:text-2xl",
  md: "text-2xl md:text-3xl",
  lg: "text-3xl md:text-4xl",
};

export function BrandLogo({
  href = "/",
  size = "md",
  showWordmark = true,
  className = "",
  priority = false,
}: BrandLogoProps) {
  const dims = sizeMap[size];

  const mark = (
    <span className={`inline-flex items-center gap-2.5 md:gap-3 ${className}`}>
      <Image
        src="/images/brand/jhumk-logo.png"
        alt=""
        width={dims.width}
        height={dims.height}
        className={`${dims.className} rounded-full object-cover shrink-0`}
        priority={priority}
        aria-hidden
      />
      {showWordmark && (
        <span
          className={`font-display-lg text-on-surface tracking-tight leading-none ${wordmarkClass[size]}`}
        >
          jhum<span className="text-primary">K</span>
        </span>
      )}
    </span>
  );

  if (!href) {
    return (
      <span className="inline-flex" role="img" aria-label="jhumK">
        {mark}
      </span>
    );
  }

  return (
    <Link href={href} className="shrink-0 inline-flex" aria-label="jhumK home">
      {mark}
    </Link>
  );
}

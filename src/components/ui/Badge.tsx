import { badgeLabel } from "@/lib/utils/format";

interface BadgeProps {
  badge: string;
  className?: string;
}

export function Badge({ badge, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-block bg-surface/95 backdrop-blur-sm px-3 py-1.5 font-label-md text-[10px] text-primary border border-outline-variant/60 tracking-[0.16em] ${className}`}
    >
      {badgeLabel(badge)}
    </span>
  );
}

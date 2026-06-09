interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className = "",
}: SectionHeadingProps) {
  const alignClass = align === "center" ? "text-center mx-auto" : "text-left";

  return (
    <header className={`max-w-2xl ${alignClass} ${className}`}>
      {eyebrow && <p className="font-label-md text-antique-gold mb-4">{eyebrow}</p>}
      <h2 className="font-headline-lg text-on-surface">{title}</h2>
      <div className={`gold-rule mt-6 ${align === "center" ? "mx-auto" : ""}`} />
      {description && (
        <p className="text-body-md text-on-surface-variant mt-6 max-w-lg">{description}</p>
      )}
    </header>
  );
}

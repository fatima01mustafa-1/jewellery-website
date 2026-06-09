export function LustreDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`relative py-12 flex items-center justify-center ${className}`}>
      <div className="w-full max-w-4xl h-px bg-primary-fixed relative diamond-divider" />
    </div>
  );
}

export function DiamondDividerRow({ className = "" }: { className?: string }) {
  return (
    <div className={`py-20 flex justify-center items-center gap-8 max-w-container-max mx-auto px-margin-desktop ${className}`}>
      <div className="h-px bg-outline-variant flex-1" />
      <span
        className="material-symbols-outlined text-primary opacity-50"
        style={{ fontVariationSettings: "'FILL' 1, 'wght' 300, 'GRAD' 0, 'opsz' 24" }}
      >
        diamond
      </span>
      <div className="h-px bg-outline-variant flex-1" />
    </div>
  );
}

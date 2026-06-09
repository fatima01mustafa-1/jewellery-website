"use client";

export function WishlistButton() {
  return (
    <button
      type="button"
      className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/60 backdrop-blur-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
      aria-label="Add to wishlist"
      onClick={(e) => e.preventDefault()}
    >
      <span className="material-symbols-outlined text-primary">favorite</span>
    </button>
  );
}

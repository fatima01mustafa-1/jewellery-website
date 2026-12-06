"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useCart } from "@/lib/cart/store";

const navLinks = [
  { href: "/collections", label: "Collection" },
  { href: "/#about", label: "About" },
] as const;

interface NavbarProps {
  variant?: "default" | "minimal";
}

function BrandMark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex justify-center ${className}`}>
      <BrandLogo size="md" showWordmark priority />
    </span>
  );
}

export function Navbar({ variant = "default" }: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  const linkClass = (href: string) => {
    const active =
      pathname === href ||
      (href === "/collections" && pathname.startsWith("/collections"));
    return `font-label-md text-[11px] transition-colors duration-200 ${
      active ? "text-primary" : "text-on-surface-variant hover:text-primary"
    }`;
  };

  const barClass = `fixed top-0 w-full z-50 transition-[background-color,box-shadow,border-color,backdrop-filter] duration-300 border-b ${
    scrolled || menuOpen
      ? "bg-background/92 backdrop-blur-md border-outline-variant shadow-[0_1px_0_rgba(41,28,25,0.04)]"
      : "bg-transparent border-transparent"
  }`;

  if (variant === "minimal") {
    return (
      <nav className={barClass} aria-label="Main">
        <div className="flex items-center justify-between px-margin-desktop py-3 md:py-4 max-w-container-max mx-auto">
          <div className="w-20" aria-hidden />
          <BrandMark className="text-center" />
          <NavActions />
        </div>
      </nav>
    );
  }

  return (
    <nav className={barClass} aria-label="Main">
      <div className="hidden md:grid md:grid-cols-[1fr_auto_1fr] items-center px-margin-desktop py-4 max-w-container-max mx-auto gap-4">
        <div className="flex items-center gap-10">
          {navLinks.map((link) => (
            <Link key={link.label} href={link.href} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
        </div>
        <BrandMark className="text-center justify-self-center" />
        <NavActions className="justify-self-end" />
      </div>

      <div className="relative flex md:hidden items-center justify-between px-margin-desktop py-3 max-w-container-max mx-auto gap-3">
        <button
          type="button"
          className="text-on-surface-variant hover:text-primary transition-colors p-1 -ml-1"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <MaterialIcon name={menuOpen ? "close" : "menu"} />
        </button>
        <BrandLogo size="sm" showWordmark priority className="min-w-0" />
        <NavActions />
      </div>

      {menuOpen ? (
        <div
          id={menuId}
          className="md:hidden border-t border-outline-variant/60 bg-background/98 backdrop-blur-md"
        >
          <ul className="px-margin-desktop py-4 space-y-1 max-w-container-max mx-auto">
            {navLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  className={`block py-3 ${linkClass(link.href)}`}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </nav>
  );
}

function NavActions({ className = "" }: { className?: string }) {
  const { itemCount, hydrated } = useCart();
  const bagLabel =
    !hydrated || itemCount === 0
      ? "Shopping bag, empty"
      : `Shopping bag, ${itemCount} ${itemCount === 1 ? "item" : "items"}`;

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <Link
        href="/collections"
        className="text-on-surface-variant hover:text-primary transition-colors p-1"
        aria-label="Browse collection"
      >
        <MaterialIcon name="search" />
      </Link>
      <Link
        href="/checkout"
        className="relative inline-flex items-center gap-1.5 text-on-surface-variant hover:text-primary transition-colors p-1"
        aria-label={bagLabel}
      >
        <MaterialIcon name="shopping_bag" />
        {hydrated && itemCount > 0 ? (
          <span
            className="min-w-[1.25rem] h-5 px-1 inline-flex items-center justify-center rounded-full bg-primary text-on-primary text-[10px] font-label-md tabular-nums leading-none"
            aria-hidden
          >
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        ) : (
          <span className="sr-only">{hydrated ? "Empty" : "Loading"}</span>
        )}
      </Link>
    </div>
  );
}

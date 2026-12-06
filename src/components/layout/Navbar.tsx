"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { BrandLogo } from "@/components/ui/BrandLogo";

const navLinks = [
  { href: "/collections", label: "Collection" },
  { href: "#about", label: "About" },
];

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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkClass = (href: string) => {
    const active =
      pathname === href ||
      (href === "/collections" && pathname.startsWith("/collections"));
    return `font-label-md text-[11px] transition-colors duration-200 ${
      active ? "text-primary" : "text-on-surface-variant hover:text-primary"
    }`;
  };

  const barClass = `fixed top-0 w-full z-50 transition-[background-color,box-shadow,border-color,backdrop-filter] duration-300 border-b ${
    scrolled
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
        <BrandLogo size="sm" showWordmark priority className="min-w-0" />
        <NavActions />
      </div>
    </nav>
  );
}

function NavActions({ className = "" }: { className?: string }) {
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
        className="text-on-surface-variant hover:text-primary transition-colors p-1"
        aria-label="Shopping bag"
      >
        <MaterialIcon name="shopping_bag" />
      </Link>
    </div>
  );
}

import Link from "next/link";
import { categories } from "@/lib/data/categories";
import { NewsletterForm } from "@/components/home/NewsletterForm";

const extraCategories = [
  { slug: "rings", name: "Rings" },
  { slug: "bracelets", name: "Bracelets" },
];

interface FooterProps {
  variant?: "default" | "checkout" | "product";
}

export function Footer({ variant = "default" }: FooterProps) {
  const collectionLinks = [
    { href: "/collections", label: "All Pieces" },
    ...categories.map((c) => ({
      href: `/collections?category=${c.slug}`,
      label: c.name,
    })),
    ...extraCategories.map((c) => ({
      href: `/collections?category=${c.slug}`,
      label: c.name,
    })),
  ];

  if (variant === "product" || variant === "checkout") {
    return (
      <footer className="border-t border-outline-variant/50 py-10 md:py-12 bg-background">
        <div className="px-margin-desktop max-w-container-max mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
          <Link href="/" className="font-display-lg text-headline-md">
            <span className="italic text-primary">Heritage</span> Lustre
          </Link>
          <p className="text-xs text-on-surface-variant tracking-wide">
            © {new Date().getFullYear()} Heritage Lustre
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-outline-variant/50 pt-16 md:pt-20 pb-10 bg-surface/50">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 px-margin-desktop max-w-container-max mx-auto">
        <div className="md:col-span-4">
          <Link href="/" className="font-display-lg text-headline-md inline-block">
            <span className="italic text-primary">Heritage</span> Lustre
          </Link>
          <p className="text-sm text-on-surface-variant mt-5 max-w-xs leading-relaxed">
            Curated royal heritage jewellery since 1924. Mayfair, London.
          </p>
        </div>

        <div className="md:col-span-4">
          <h5 className="font-label-md text-antique-gold mb-6">Collection</h5>
          <ul className="space-y-3 text-sm text-on-surface-variant">
            {collectionLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="hover:text-primary transition-colors duration-200"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <h5 className="font-label-md text-antique-gold mb-6">Private List</h5>
          <p className="text-sm text-on-surface-variant mb-5 leading-relaxed">
            Private releases and viewing invitations.
          </p>
          <NewsletterForm compact />
        </div>
      </div>

      <div className="royal-line max-w-container-max mx-auto mt-16 mb-8" />

      <p className="text-center text-[11px] text-on-surface-variant tracking-[0.12em] uppercase">
        © {new Date().getFullYear()} Heritage Lustre. All rights reserved.
      </p>
    </footer>
  );
}

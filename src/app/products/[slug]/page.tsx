import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductInfo } from "@/components/product/ProductInfo";
import { SimilarProducts } from "@/components/product/SimilarProducts";
import { Container } from "@/components/ui/Container";
import { getAllProducts, getProductBySlug } from "@/lib/db";
import { productNotFoundMetadata, productPageMetadata } from "@/lib/seo";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return productNotFoundMetadata();
  return productPageMetadata(product);
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const categoryLabel =
    product.category.charAt(0).toUpperCase() + product.category.slice(1).replace("-", " ");

  return (
    <>
      <Navbar />
      <main className="pt-28 md:pt-32 pb-16 md:pb-20">
        <Container>
          <nav className="mb-10 md:mb-12 text-xs text-on-surface-variant tracking-wide" aria-label="Breadcrumb">
            <Link href="/collections" className="hover:text-primary transition-colors">
              Collection
            </Link>
            <span className="mx-2 opacity-40" aria-hidden>
              /
            </span>
            <Link
              href={`/collections?category=${product.category}`}
              className="hover:text-primary transition-colors"
            >
              {categoryLabel}
            </Link>
            <span className="mx-2 opacity-40" aria-hidden>
              /
            </span>
            <span className="text-on-surface">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
            <ProductGallery product={product} />
            <ProductInfo product={product} />
          </div>
        </Container>
      </main>
      <SimilarProducts current={product} />
      <Footer variant="product" />
    </>
  );
}

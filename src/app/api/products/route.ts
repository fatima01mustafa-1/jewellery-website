import { NextResponse } from "next/server";
import { getFilteredProducts, getProductBySlug } from "@/lib/db";
import type { ProductCollection, ProductMaterial, ProductSort } from "@/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");

  if (slug) {
    const product = await getProductBySlug(slug);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json(product);
  }

  const category = searchParams.get("category") ?? "all";
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const materials = searchParams.get("materials");
  const collection = searchParams.get("collection") as ProductCollection | null;
  const sort = (searchParams.get("sort") as ProductSort) ?? "popular";
  const q = searchParams.get("q") ?? undefined;

  const products = await getFilteredProducts({
    category,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    materials: materials
      ? (materials.split(",").filter(Boolean) as ProductMaterial[])
      : undefined,
    collection: collection ?? undefined,
    sort,
    q,
  });

  return NextResponse.json({ products, count: products.length });
}

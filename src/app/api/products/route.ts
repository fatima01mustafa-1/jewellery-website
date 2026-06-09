import { NextResponse } from "next/server";
import { products, getProductsByCategory } from "@/lib/data/products";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") ?? "all";
  const slug = searchParams.get("slug");

  if (slug) {
    const product = products.find((p) => p.slug === slug);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json(product);
  }

  const data = getProductsByCategory(category);
  return NextResponse.json({ products: data, count: data.length });
}

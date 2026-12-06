import { getAllProducts } from "@/lib/db";
import { TabbedProductsClient } from "./TabbedProductsClient";

export async function TabbedProducts() {
  const all = await getAllProducts();
  const earrings = all.filter((p) => p.category === "earrings").slice(0, 4);
  const necklaces = all
    .filter((p) => p.category === "necklaces" || p.category === "chokers")
    .slice(0, 4);

  return <TabbedProductsClient earrings={earrings} necklaces={necklaces} />;
}

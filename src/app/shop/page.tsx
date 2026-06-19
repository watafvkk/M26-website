import { Suspense } from "react";
import { getProducts } from "@/lib/catalog/store";
import { getSummariesForProducts } from "@/lib/catalog/ratings-store";
import { attachRatingToProduct } from "@/lib/catalog/product-rating";
import ShopPageClient from "./ShopPageClient";

export default function ShopPageWrapper() {
  const products = getProducts();
  const summaries = getSummariesForProducts(products.map((p) => p.id));
  const productsWithRatings = products.map((p) =>
    attachRatingToProduct(p, summaries[p.id] ?? { ratingAvg: 0, ratingCount: 0 }),
  );

  return (
    <Suspense fallback={<div className="py-20 text-center text-muted">Memuat...</div>}>
      <ShopPageClient products={productsWithRatings} />
    </Suspense>
  );
}

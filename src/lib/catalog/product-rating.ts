import type { Product } from "@/lib/data/products";
import type { ProductRatingSummary } from "./ratings-types";

export type ProductWithRating = Product & ProductRatingSummary;

export function attachRatingToProduct(
  product: Product,
  summary: ProductRatingSummary,
): ProductWithRating {
  return { ...product, ...summary };
}

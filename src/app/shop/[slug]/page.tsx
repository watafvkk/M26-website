import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/catalog/store";
import { getProductRatingSummary } from "@/lib/catalog/ratings-store";
import { getSiteBranding } from "@/lib/settings/store";
import { ProductDetailClient } from "./ProductDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Produk tidak ditemukan" };

  const branding = getSiteBranding();
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: {
      title: `${product.name} — ${branding.siteName}`,
      description: product.description.slice(0, 160),
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();
  const rating = getProductRatingSummary(product.id);
  return (
    <ProductDetailClient
      product={product}
      ratingAvg={rating.ratingAvg}
      ratingCount={rating.ratingCount}
    />
  );
}

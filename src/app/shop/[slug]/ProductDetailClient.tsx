"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  formatRupiah,
  type Product,
  type ProductCategory,
} from "@/lib/data/products";
import { productGallery } from "@/lib/images";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { ProductRatingsSection } from "@/components/shop/ProductRatingsSection";
import { StarRating } from "@/components/shop/StarRating";
import { useLocale } from "@/context/locale-context";

export function ProductDetailClient({
  product,
  ratingAvg,
  ratingCount,
}: {
  product: Product;
  ratingAvg: number;
  ratingCount: number;
}) {
  const { t } = useLocale();
  const [quantity, setQuantity] = useState(1);
  const galleryImages = productGallery[product.slug] ?? [product.image];
  const [activeImage, setActiveImage] = useState(product.image);

  const categoryLabel = t(`categories.${product.category as ProductCategory}`);

  return (
    <div>
      <div className="border-b border-border bg-surface py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="text-xs text-muted">
            <Link href="/" className="hover:text-brand">{t("common.home")}</Link>
            <span className="mx-2">/</span>
            <Link href="/shop" className="hover:text-brand">{t("common.shop")}</Link>
            <span className="mx-2">/</span>
            <span className="font-medium text-foreground">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <div className="relative aspect-square overflow-hidden border-2 border-foreground bg-zinc-100">
              <Image
                src={activeImage}
                alt={product.name}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
              {product.badge && (
                <span className="absolute top-4 left-4 bg-brand px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
                  {product.badge}
                </span>
              )}
            </div>
            {galleryImages.length > 1 && (
              <div className="mt-3 flex gap-2">
                {galleryImages.map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`relative h-16 w-16 overflow-hidden border-2 ${
                      activeImage === img ? "border-brand" : "border-border"
                    }`}
                  >
                    <Image src={img} alt="" fill className="object-cover" sizes="64px" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold tracking-wider text-muted uppercase">
              {categoryLabel} · {product.brand}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold uppercase sm:text-4xl">
              {product.name}
            </h1>

            {ratingCount > 0 && (
              <div className="mt-3 flex items-center gap-2">
                <StarRating value={ratingAvg} size="md" showValue />
                <span className="text-sm text-muted">
                  {t("shop.ratingsCount", { count: ratingCount })}
                </span>
              </div>
            )}

            <div className="mt-4 flex items-baseline gap-3 border-b border-border pb-6">
              <p className="font-display text-3xl font-bold text-brand">
                {formatRupiah(product.price)}
              </p>
              {product.originalPrice && (
                <p className="text-lg text-muted line-through">
                  {formatRupiah(product.originalPrice)}
                </p>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              {product.description}
            </p>

            <div className="mt-4 flex items-center gap-2 text-sm">
              <span
                className={`h-2 w-2 rounded-full ${
                  product.stock > 5 ? "bg-green-500" : "bg-orange-500"
                }`}
              />
              {product.stock > 0 ? (
                <span className="text-muted">
                  {t("shop.available", { count: product.stock })}
                </span>
              ) : (
                <span className="text-brand">{t("shop.outOfStock")}</span>
              )}
            </div>

            <div className="mt-6 border border-border bg-background p-4">
              <p className="text-xs font-bold tracking-widest text-foreground uppercase">
                {t("shop.specs")}
              </p>
              <ul className="mt-3 space-y-2">
                {product.specs.map((spec) => (
                  <li key={spec} className="flex items-center gap-2 text-sm text-muted">
                    <span className="h-1 w-1 bg-brand" />
                    {spec}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-4">
              <p className="text-xs font-bold tracking-widest text-foreground uppercase">
                {t("shop.compatible")}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.compatible.map((c) => (
                  <span
                    key={c}
                    className="border border-border bg-surface px-2 py-1 text-xs text-muted"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-border pt-6">
              <div className="flex items-center border border-border">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-4 py-3 text-muted hover:text-foreground"
                >
                  −
                </button>
                <span className="min-w-10 text-center text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  className="px-4 py-3 text-muted hover:text-foreground"
                >
                  +
                </button>
              </div>

              <AddToCartButton
                product={product}
                quantity={quantity}
                variant="primary"
                className="flex-1 sm:flex-none"
              />
            </div>

            <p className="mt-4 text-xs text-muted">{t("shop.paymentNote")}</p>

            <ProductRatingsSection
              productSlug={product.slug}
              initialAvg={ratingAvg}
              initialCount={ratingCount}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

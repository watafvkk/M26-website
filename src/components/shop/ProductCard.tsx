"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  formatRupiah,
  type Product,
  type ProductCategory,
} from "@/lib/data/products";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import { StarRating } from "@/components/shop/StarRating";
import { useLocale } from "@/context/locale-context";

interface ProductCardProps {
  product: Product & { ratingAvg?: number; ratingCount?: number };
  layout?: "grid" | "list";
}

export function ProductCard({ product, layout = "grid" }: ProductCardProps) {
  const { t } = useLocale();
  const [flash, setFlash] = useState(false);

  const categoryLabel = t(`categories.${product.category as ProductCategory}`);

  function handleAdded() {
    setFlash(true);
    window.setTimeout(() => setFlash(false), 500);
  }

  if (layout === "list") {
    return (
      <article
        className={`product-card flex gap-4 border border-border bg-surface p-4 ${
          flash ? "product-card-add-flash ring-2 ring-brand/30" : ""
        }`}
      >
        <Link href={`/shop/${product.slug}`} className="relative h-28 w-28 shrink-0 overflow-hidden bg-zinc-100">
          <Image src={product.image} alt={product.name} fill className="object-cover" sizes="112px" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">
            {categoryLabel} · {product.brand}
          </p>
          <Link href={`/shop/${product.slug}`}>
            <h3 className="mt-0.5 text-sm font-bold hover:text-brand">{product.name}</h3>
          </Link>
          {(product.ratingCount ?? 0) > 0 && (
            <div className="mt-1">
              <StarRating value={product.ratingAvg ?? 0} showValue />
              <span className="ml-1 text-[10px] text-muted">({product.ratingCount})</span>
            </div>
          )}
          <p className="mt-1 line-clamp-2 text-xs text-muted">{product.description}</p>
          <div className="mt-auto flex items-center justify-between pt-2">
            <p className="font-display text-lg font-bold text-brand">
              {formatRupiah(product.price)}
            </p>
            <AddToCartButton
              product={product}
              variant="outline"
              label={t("cart.addKeranjang")}
              onAdded={handleAdded}
            />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`product-card group flex flex-col border border-border bg-surface ${
        flash ? "product-card-add-flash ring-2 ring-brand/30" : ""
      }`}
    >
      <Link href={`/shop/${product.slug}`} className="relative block overflow-hidden bg-zinc-100">
        <div className="relative aspect-square">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, 25vw"
          />
        </div>
        {product.badge && (
          <span className="absolute top-2 left-2 bg-brand px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
            {product.badge}
          </span>
        )}
        {product.stock <= 5 && (
          <span className="absolute top-2 right-2 bg-foreground px-2 py-0.5 text-[10px] font-bold text-white">
            {t("shop.stock", { count: product.stock })}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">
          {product.brand}
        </p>
        <Link href={`/shop/${product.slug}`}>
          <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug hover:text-brand">
            {product.name}
          </h3>
        </Link>
        {(product.ratingCount ?? 0) > 0 && (
          <div className="mt-1 flex items-center gap-1">
            <StarRating value={product.ratingAvg ?? 0} showValue />
            <span className="text-[10px] text-muted">({product.ratingCount})</span>
          </div>
        )}

        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            <p className="font-display text-lg font-bold text-brand">
              {formatRupiah(product.price)}
            </p>
            {product.originalPrice && (
              <p className="text-xs text-muted line-through">
                {formatRupiah(product.originalPrice)}
              </p>
            )}
          </div>
          <AddToCartButton
            product={product}
            variant="compact"
            onAdded={handleAdded}
          />
        </div>
      </div>
    </article>
  );
}

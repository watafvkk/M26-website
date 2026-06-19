"use client";

import Link from "next/link";
import type { Product } from "@/lib/data/products";
import { ProductCard } from "@/components/shop/ProductCard";
import { useLocale } from "@/context/locale-context";

export function FeaturedProducts({ products }: { products: Product[] }) {
  const { t } = useLocale();
  const featured = products.filter((p) => p.badge).slice(0, 4);
  const fallback = products.slice(0, 4);
  const display = featured.length >= 4 ? featured : fallback;

  return (
    <section className="border-y border-border bg-surface py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-bold tracking-widest text-brand uppercase">
              {t("home.featuredLabel")}
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold uppercase sm:text-4xl">
              {t("home.featuredTitle")}
            </h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-brand hover:underline">
            {t("home.featuredAll")}
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {display.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}

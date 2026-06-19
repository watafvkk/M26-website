"use client";

import Link from "next/link";
import { brandPartners } from "@/lib/data/gallery";
import { useLocale } from "@/context/locale-context";

export function BrandStrip() {
  const { t } = useLocale();

  return (
    <section className="relative overflow-hidden border-b border-brand-purple-dark/40 bg-gradient-nav py-6 text-white">
      <div className="pointer-events-none absolute inset-0 pattern-racing-grid opacity-30" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="mb-4 text-center text-[10px] font-bold tracking-[0.35em] text-brand uppercase">
          {t("home.brandPartners")}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {brandPartners.map((brand) => (
            <Link
              key={brand.label}
              href={`/shop?brand=${encodeURIComponent(brand.shopBrand)}`}
              className="text-sm font-semibold tracking-widest text-zinc-500 uppercase transition-all hover:scale-105 hover:text-brand"
            >
              {brand.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

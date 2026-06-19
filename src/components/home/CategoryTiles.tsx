"use client";

import Image from "next/image";
import Link from "next/link";
import { categoryTiles } from "@/lib/data/gallery";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useLocale } from "@/context/locale-context";

export function CategoryTiles() {
  const { t } = useLocale();

  return (
    <section className="pattern-speedlines bg-background py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <SectionHeading
            label={t("home.categoriesLabel")}
            title={t("home.categoriesTitle")}
          />
          <Link
            href="/shop"
            className="hidden text-sm font-bold text-brand hover:underline sm:block"
          >
            {t("home.categoriesAll")}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categoryTiles.map((cat, i) => (
            <Link
              key={cat.slug}
              href={`/shop?category=${cat.slug}`}
              className="group relative overflow-hidden bg-foreground transition hover:shadow-lg"
              style={{
                clipPath:
                  i % 2 === 0
                    ? "polygon(0 0, 100% 0, 100% calc(100% - 8px), 0 100%)"
                    : "polygon(0 0, 100% 0, 100% 100%, 0 calc(100% - 8px))",
              }}
            >
              <div className="relative aspect-square overflow-hidden">
                <Image
                  src={cat.image}
                  alt={t(`categories.${cat.slug}`)}
                  fill
                  className="object-cover opacity-80 transition duration-300 group-hover:scale-110 group-hover:opacity-100"
                  sizes="(max-width: 640px) 50vw, 16vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <div className="absolute top-2 left-0 bg-brand px-2 py-0.5">
                  <span className="text-[9px] font-bold text-white">{cat.count}</span>
                </div>
                <div className="absolute right-2 bottom-2 left-2">
                  <p className="text-xs leading-tight font-bold text-white">
                    {t(`categories.${cat.slug}`)}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

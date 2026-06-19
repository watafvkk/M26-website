"use client";

import Image from "next/image";
import Link from "next/link";
import type { GalleryItem } from "@/lib/data/gallery";
import { useLocale } from "@/context/locale-context";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function DynoGallery({ items }: { items: GalleryItem[] }) {
  const { t } = useLocale();

  if (items.length === 0) return null;

  return (
    <section id="dyno" className="relative overflow-hidden border-y border-brand-purple-dark/40 bg-gradient-nav py-16 text-white">
      <div className="pointer-events-none absolute inset-0 pattern-racing-grid opacity-15" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            label={t("home.dynoLabel")}
            title={t("home.dynoTitle")}
            description={t("home.dynoDesc")}
            dark
          />
          <Link
            href="/gallery#dyno"
            className="btn-racing shrink-0 bg-brand px-5 py-2.5 text-xs font-bold tracking-wide text-white uppercase"
          >
            {t("home.dynoAll")}
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
          {items.map((item) => (
            <article
              key={item.id}
              className="w-72 shrink-0 overflow-hidden border border-brand-purple/30 bg-[#1f1529] transition-transform hover:-translate-y-1 sm:w-80"
            >
              <div className="relative aspect-[4/5] bg-zinc-950 sm:aspect-[3/4]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover object-center"
                  sizes="320px"
                  unoptimized
                />
                <div className="absolute top-3 left-3 bg-gradient-brand px-2 py-0.5 text-[10px] font-bold text-white">
                  {item.tag}
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-display text-lg font-bold">{item.title}</h3>
                <p className="mt-1 text-xs text-zinc-400">{item.subtitle}</p>
                {item.specs && (
                  <p className="mt-2 border-t border-zinc-800 pt-2 text-[10px] tracking-wide text-zinc-500 uppercase">
                    {item.specs}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

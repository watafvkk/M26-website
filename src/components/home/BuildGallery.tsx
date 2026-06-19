"use client";

import Image from "next/image";
import Link from "next/link";
import type { GalleryItem } from "@/lib/data/gallery";
import { useLocale } from "@/context/locale-context";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function BuildGallery({ items }: { items: GalleryItem[] }) {
  const { t } = useLocale();

  if (items.length === 0) return null;

  const [featured, ...rest] = items;

  return (
    <section className="pattern-racing-lines bg-background py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <SectionHeading
            label={t("home.buildLabel")}
            title={t("home.buildTitle")}
            description={t("home.buildDesc")}
          />
          <Link
            href="/gallery"
            className="btn-racing hidden shrink-0 bg-brand px-5 py-2.5 text-xs font-bold tracking-wide text-white uppercase sm:inline-block"
          >
            {t("home.buildAll")}
          </Link>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          <Link
            href="/gallery"
            className="group racing-img-frame relative overflow-hidden bg-surface lg:row-span-2"
          >
            <div className="relative aspect-[4/5] lg:h-full lg:min-h-[480px]">
              <Image
                src={featured.image}
                alt={featured.title}
                fill
                className="object-cover transition duration-500 group-hover:scale-105"
                sizes="(max-width: 1024px) 100vw, 33vw"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute right-0 bottom-0 left-0 p-6">
                <span className="bg-gradient-brand px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                  {featured.tag}
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  {featured.title}
                </h3>
                <p className="mt-1 text-sm text-zinc-300">{featured.subtitle}</p>
                {featured.specs && (
                  <p className="mt-2 text-xs text-zinc-400">{featured.specs}</p>
                )}
              </div>
            </div>
          </Link>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-2">
            {rest.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href="/gallery"
                className="group relative overflow-hidden border border-border bg-surface"
              >
                <div className="relative aspect-[4/3]">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transition duration-300 group-hover:scale-105"
                    sizes="(max-width: 640px) 50vw, 25vw"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                  <div className="absolute right-0 bottom-0 left-0 p-4">
                    <span className="text-[10px] font-bold tracking-wider text-brand uppercase">
                      {item.tag}
                    </span>
                    <h3 className="mt-0.5 text-sm font-bold text-white">{item.title}</h3>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

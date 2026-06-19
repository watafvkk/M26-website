"use client";

import Image from "next/image";
import type { GalleryItem } from "@/lib/data/gallery";
import { useLocale } from "@/context/locale-context";

export function GalleryPageClient({
  buildGallery,
  dynoGallery,
}: {
  buildGallery: GalleryItem[];
  dynoGallery: GalleryItem[];
}) {
  const { t } = useLocale();

  return (
    <div>
      <div className="border-b border-border bg-surface py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="mb-3 text-xs text-muted">
            <span>{t("common.home")}</span>
            <span className="mx-2">/</span>
            <span className="font-medium text-foreground">{t("common.gallery")}</span>
          </nav>
          <h1 className="font-display text-4xl font-bold uppercase sm:text-5xl">
            {t("galleryPage.title")}
          </h1>
          <p className="mt-3 max-w-xl text-sm text-muted">
            {t("galleryPage.description")}
          </p>
        </div>
      </div>

      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold uppercase">
            {t("galleryPage.buildTitle")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("galleryPage.buildSubtitle")}</p>

          <div className="mt-8 columns-1 gap-4 sm:columns-2 lg:columns-3">
            {buildGallery.map((item) => (
              <article
                key={item.id}
                className="mb-4 break-inside-avoid overflow-hidden border border-border bg-surface"
              >
                <div className="relative aspect-[4/3] bg-zinc-100">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 640px) 100vw, 33vw"
                    unoptimized
                  />
                </div>
                <div className="p-4">
                  <span className="text-[10px] font-bold tracking-wider text-brand uppercase">
                    {item.tag}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold">{item.title}</h3>
                  <p className="mt-1 text-xs text-muted">{item.subtitle}</p>
                  {item.specs && (
                    <p className="mt-2 border-t border-border pt-2 text-[10px] text-muted">
                      {item.specs}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="dyno" className="border-t border-border bg-foreground py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold uppercase">
            {t("galleryPage.dynoTitle")}
          </h2>
          <p className="mt-1 text-sm text-zinc-400">{t("galleryPage.dynoSubtitle")}</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {dynoGallery.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden border border-zinc-800 bg-zinc-900"
              >
                <div className="relative aspect-[4/3] bg-zinc-950">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover object-center"
                    sizes="(max-width: 640px) 100vw, 50vw"
                    unoptimized
                  />
                  <div className="absolute top-3 left-3 bg-brand px-2 py-0.5 text-[10px] font-bold text-white">
                    {item.tag}
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-xl font-bold">{item.title}</h3>
                  <p className="mt-1 text-sm text-zinc-400">{item.subtitle}</p>
                  {item.specs && (
                    <p className="mt-3 border-t border-zinc-800 pt-3 text-xs text-zinc-500">
                      {item.specs}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useLocale } from "@/context/locale-context";

export function PartsStrip() {
  const { t } = useLocale();

  return (
    <section className="pattern-racing-lines relative border-y-2 border-brand-purple/20 bg-surface py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="section-slash">
          <p className="section-label text-xs font-bold tracking-widest text-brand-purple uppercase">
            {t("home.partsStripLabel")}
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold uppercase sm:text-3xl">
            {t("home.partsStripTitle")}
          </h2>
          <p className="mt-2 text-sm text-muted">{t("home.partsStripDesc")}</p>
        </div>
        <Link
          href="/shop"
          className="btn-racing shrink-0 bg-brand px-10 py-4 text-xs font-bold tracking-wide text-white uppercase"
        >
          {t("home.partsStripCta")}
        </Link>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useLocale } from "@/context/locale-context";

const links = [
  {
    href: "/#layanan",
    titleKey: "home.quickTuneUp",
    descKey: "home.quickTuneUpDesc",
    accent: "bg-gradient-brand",
  },
  {
    href: "/shop",
    titleKey: "home.quickShop",
    descKey: "home.quickShopDesc",
    accent: "bg-brand-purple",
  },
  {
    href: "/gallery",
    titleKey: "home.quickGallery",
    descKey: "home.quickGalleryDesc",
    accent: "bg-brand-magenta",
  },
  {
    href: "/#lokasi",
    titleKey: "home.quickLocation",
    descKey: "home.quickLocationDesc",
    accent: "bg-brand-accent",
  },
] as const;

export function HomeQuickLinks() {
  const { t } = useLocale();

  return (
    <section className="relative overflow-hidden border-y border-brand-purple-dark/30 bg-gradient-nav py-14 text-white">
      <div className="pointer-events-none absolute inset-0 pattern-racing-grid opacity-20" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          label={t("home.quickLinksLabel")}
          title={t("home.quickLinksTitle")}
          dark
        />

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="racing-quick-card group flex flex-col border border-brand-purple/25 bg-[#1f1529]/90 p-5 backdrop-blur-sm"
            >
              <span
                className={`mb-4 inline-flex h-1 w-10 ${item.accent} transition group-hover:w-14`}
              />
              <h3 className="font-display text-lg font-bold uppercase tracking-wide">
                {t(item.titleKey)}
              </h3>
              <p className="mt-2 flex-1 text-sm text-zinc-400">{t(item.descKey)}</p>
              <span className="mt-4 text-xs font-bold tracking-wider text-brand uppercase">
                →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { useLocale } from "@/context/locale-context";
import { useSiteBranding } from "@/context/site-branding-context";
import type { ProductCategory } from "@/lib/data/products";

const shopLinkCategories: { href: string; category?: ProductCategory }[] = [
  { href: "/shop" },
  { href: "/shop?category=cvt", category: "cvt" },
  { href: "/shop?category=knalpot", category: "knalpot" },
  { href: "/shop?category=pembakaran", category: "pembakaran" },
];

const infoLinks = [
  { href: "/#layanan", labelKey: "footer.tuneUp" },
  { href: "/gallery", labelKey: "footer.buildGallery" },
  { href: "/gallery#dyno", labelKey: "footer.dynoLab" },
  { href: "/#lokasi", labelKey: "footer.location" },
];

export function Footer() {
  const { t } = useLocale();
  const { about, contact, siteName } = useSiteBranding();

  return (
    <footer className="mt-auto border-t border-brand-purple-dark/40 bg-gradient-nav text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-1">
          <BrandLogo size="lg" showName showTagline inverted />
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            {about}
          </p>
        </div>

        <div>
          <p className="text-xs font-bold tracking-widest text-brand uppercase">
            {t("footer.shop")}
          </p>
          <ul className="mt-4 space-y-2">
            {shopLinkCategories.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-zinc-400 hover:text-white">
                  {link.category
                    ? t(`categories.${link.category}`)
                    : t("footer.allProducts")}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold tracking-widest text-brand uppercase">
            {t("footer.info")}
          </p>
          <ul className="mt-4 space-y-2">
            {infoLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-zinc-400 hover:text-white">
                  {t(link.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold tracking-widest text-brand uppercase">
            {t("footer.contact")}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-zinc-400">
            <li>
              <a
                href={contact.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-white hover:underline"
              >
                {contact.location}
              </a>
            </li>
            <li>{contact.hours}</li>
            <li>{contact.instagram}</li>
          </ul>
          <p className="mt-4 text-xs text-zinc-500">
            {t("footer.payment")}{" "}
            <a href="https://pakasir.com" className="text-brand hover:underline">
              Pakasir
            </a>
          </p>
        </div>
      </div>

      <div className="border-t border-zinc-800 px-4 py-4 text-center text-xs text-zinc-500">
        {t("common.copyright", {
          year: new Date().getFullYear(),
          name: siteName,
        })}
      </div>
    </footer>
  );
}

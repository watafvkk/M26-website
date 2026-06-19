"use client";

import Image from "next/image";
import Link from "next/link";
import { useSiteBranding } from "@/context/site-branding-context";
import { images } from "@/lib/images";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useLocale } from "@/context/locale-context";

export function AboutStrip() {
  const { t, m } = useLocale();
  const { siteName, about } = useSiteBranding();

  return (
    <section id="about" className="bg-background py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-0 border-2 border-foreground bg-surface racing-img-frame lg:grid-cols-2">
          <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[400px]">
            <Image
              src={images.gallery.buildDragM26}
              alt={t("home.aboutImageAlt", { name: siteName })}
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
              unoptimized
            />
          </div>
          <div className="p-8 lg:p-12">
            <SectionHeading label={t("home.aboutLabel")} title={siteName} />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {about}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {m.aboutServices.map((tag) => (
                <span
                  key={tag}
                  className="border border-border px-3 py-1 text-xs font-medium text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/gallery"
                className="btn-racing bg-brand px-6 py-3 text-xs font-bold tracking-wide text-white uppercase"
              >
                {t("home.aboutPortfolio")}
              </Link>
              <Link
                href="/shop"
                className="btn-racing-outline border-2 border-foreground px-6 py-3 text-xs font-bold tracking-wide uppercase hover:bg-foreground hover:text-white"
              >
                {t("home.aboutShop")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function InfoCard({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-border bg-background p-5">
      <p className="text-[10px] font-bold tracking-widest text-brand-purple uppercase">
        {label}
      </p>
      <div className="mt-2 text-sm leading-relaxed text-muted">{children}</div>
    </div>
  );
}

export function Location() {
  const { t } = useLocale();
  const { contact, tagline } = useSiteBranding();

  return (
    <section id="lokasi" className="border-t border-border bg-surface py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <SectionHeading
              label={t("home.locationLabel")}
              title={t("home.locationTitle")}
              description={t("home.locationDesc")}
            />

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <InfoCard label={t("home.locationAddressLabel")}>
                <p className="font-semibold text-foreground">
                  {contact.locationName}
                </p>
                <a
                  href={contact.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block hover:text-brand hover:underline"
                >
                  {contact.location}
                </a>
              </InfoCard>

              <InfoCard label={t("home.locationHoursLabel")}>
                {contact.hours}
              </InfoCard>

              <InfoCard label={t("home.locationSocialLabel")}>
                <a
                  href={contact.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-foreground hover:text-brand hover:underline"
                >
                  {contact.instagram}
                </a>
              </InfoCard>

              <div className="flex items-end border border-brand-purple/20 bg-brand-light p-5 sm:col-span-1">
                <a
                  href={contact.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-racing w-full bg-brand py-3.5 text-center text-xs font-bold tracking-wide text-white uppercase"
                >
                  {t("home.locationMaps")}
                </a>
              </div>
            </div>
          </div>

          <div className="relative min-h-[320px] overflow-hidden border-2 border-foreground racing-img-frame lg:min-h-[440px]">
            <Image
              src={images.gallery.buildDynoSession}
              alt={t("home.locationImageAlt")}
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute right-0 bottom-0 left-0 p-6 sm:p-8">
              <p className="text-[10px] font-bold tracking-[0.25em] text-brand uppercase">
                {contact.locationName}
              </p>
              <p className="mt-2 font-display text-4xl font-bold text-white sm:text-5xl">
                {t("home.locationOverlay")}
              </p>
              <p className="mt-2 max-w-sm text-sm text-zinc-300">
                {tagline}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

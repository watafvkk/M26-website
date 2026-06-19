"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "@/context/locale-context";
import { heroSlides } from "@/lib/data/gallery";

export function HeroCarousel() {
  const { t } = useLocale();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  const slide = heroSlides[active];
  const slideText = {
    eyebrow: t(`hero.slides.${slide.id}.eyebrow`),
    title: t(`hero.slides.${slide.id}.title`),
    description: t(`hero.slides.${slide.id}.description`),
    cta: t(`hero.slides.${slide.id}.cta`),
  };

  return (
    <section className="relative overflow-hidden bg-foreground">
      <div className="absolute inset-0">
        {heroSlides.map((s, i) => (
          <div
            key={s.id}
            className={`absolute inset-0 transition-opacity duration-700 ${
              i === active ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={s.image}
              alt={t(`hero.slides.${s.id}.title`).replace("\n", " ")}
              fill
              className="object-cover"
              priority={i === 0}
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-[#2a1838]/75 to-black/30" />
          </div>
        ))}
      </div>

      <div
        className="pointer-events-none absolute inset-0 pattern-racing-grid opacity-40"
      />
      <div className="pointer-events-none absolute inset-0 pattern-hero-speedlines opacity-20" />

      <div className="relative mx-auto grid min-h-[500px] max-w-7xl items-center px-4 py-16 sm:min-h-[580px] sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-7">
          <div className="racing-badge">
            <span className="racing-badge-inner flex items-center gap-2">
              <span className="racing-live-dot h-1.5 w-1.5 bg-brand" />
              <span className="text-[10px] font-bold tracking-[0.2em] text-brand uppercase">
                {t("hero.badge")}
              </span>
            </span>
          </div>

          <h1 className="mt-5 font-display text-5xl leading-[0.92] font-bold whitespace-pre-line text-white sm:text-7xl">
            {slideText.title}
          </h1>
          <p className="mt-5 max-w-md border-l-4 border-brand-purple pl-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
            {slideText.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={slide.cta.href}
              className="btn-racing bg-brand px-8 py-3.5 text-sm font-bold tracking-wide text-white uppercase"
            >
              {slideText.cta}
            </Link>
            <Link
              href="/gallery"
              className="btn-racing-outline border-2 border-white/40 px-8 py-3.5 text-sm font-bold tracking-wide text-white uppercase hover:border-white hover:bg-white/10"
            >
              {t("hero.galleryCta")}
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-3 gap-4 border-t border-white/15 pt-8">
            {[
              { v: "500+", l: t("hero.statsBuild") },
              { v: "12s", l: t("hero.statsDrag") },
              { v: "Dyno", l: t("hero.statsVerified") },
            ].map((s) => (
              <div key={s.l} className="racing-stat-block">
                <p className="font-display text-2xl font-bold text-gradient-brand sm:text-3xl">
                  {s.v}
                </p>
                <p className="text-[10px] tracking-widest text-zinc-500 uppercase">
                  {s.l}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 hidden lg:col-span-5 lg:mt-0 lg:block">
          <div className="relative ml-auto w-full max-w-sm">
            {heroSlides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(i)}
                className={`absolute overflow-hidden border-2 transition-all duration-300 ${
                  i === 0
                    ? "top-0 right-0 h-36 w-52"
                    : i === 1
                      ? "top-28 left-0 h-28 w-40"
                      : "right-4 bottom-0 h-32 w-44"
                } ${
                  i === active
                    ? "z-10 border-brand-purple shadow-lg shadow-brand-purple/25"
                    : "border-white/20 opacity-50 hover:opacity-90"
                }`}
              >
                <Image
                  src={s.image}
                  alt={t(`hero.slides.${s.id}.eyebrow`)}
                  fill
                  className="object-cover"
                  sizes="208px"
                />
              </button>
            ))}
            <div className="h-72" />
          </div>
        </div>
      </div>

      <div
        className="relative z-10 h-12 bg-background"
        style={{ clipPath: "polygon(0 100%, 100% 0, 100% 100%)" }}
      />

      <div className="absolute bottom-16 left-1/2 flex -translate-x-1/2 gap-2 lg:bottom-20">
        {heroSlides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            className={`h-1 transition-all ${
              i === active ? "w-8 bg-gradient-brand" : "w-4 bg-white/30"
            }`}
            aria-label={t("hero.slideAria", { n: i + 1 })}
          />
        ))}
      </div>
    </section>
  );
}

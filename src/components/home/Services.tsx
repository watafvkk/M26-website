"use client";

import { formatRupiah } from "@/lib/data/products";
import { tuneUpServices } from "@/lib/data/services";
import { useLocale } from "@/context/locale-context";
import { useSiteBranding } from "@/context/site-branding-context";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Services() {
  const { t, m } = useLocale();
  const { contact } = useSiteBranding();

  return (
    <section id="layanan" className="pattern-racing-lines relative border-y border-border bg-surface py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <SectionHeading
            label={t("home.servicesLabel")}
            title={t("home.servicesTitle")}
            description={t("home.servicesDesc")}
          />
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {tuneUpServices.map((service, i) => {
            const copy = m.services[service.id as keyof typeof m.services];
            const featured = i === 1;
            return (
              <article
                key={service.id}
                className={`racing-card flex flex-col border bg-background p-6 pl-7 ${
                  featured ? "racing-card-featured border-brand-purple" : "border-border"
                }`}
              >
                <span className="racing-number">{String(i + 1).padStart(2, "0")}</span>
                {featured && (
                  <span className="racing-tag relative z-[2] mb-3 self-start bg-gradient-brand px-3 py-1 text-[10px] font-bold tracking-wider text-white uppercase">
                    {t("home.popular")}
                  </span>
                )}
                <h3 className="relative z-[2] font-display text-xl font-bold uppercase">
                  {copy.name}
                </h3>
                <p className="relative z-[2] mt-2 flex-1 text-sm leading-relaxed text-muted">
                  {copy.description}
                </p>

                <ul className="relative z-[2] mt-5 space-y-2 border-t border-border pt-5">
                  {copy.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm">
                      <svg className="mt-0.5 h-4 w-4 shrink-0 text-brand-accent" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="relative z-[2] mt-6 flex items-end justify-between border-t border-border pt-5">
                  <div>
                    <p className="text-[10px] font-semibold tracking-wider text-muted uppercase">
                      {t("home.priceFrom")}
                    </p>
                    <p className="font-display text-2xl font-bold text-gradient-brand">
                      {formatRupiah(service.priceFrom)}
                    </p>
                  </div>
                  <p className="text-xs text-muted">{copy.duration}</p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <a
            href={`https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(t("home.servicesWa"))}`}
            target="_blank"
            rel="noreferrer"
            className="btn-racing inline-block bg-gradient-brand px-10 py-4 text-sm font-bold tracking-wide text-white uppercase"
          >
            {t("home.servicesCta")}
          </a>
        </div>
      </div>
    </section>
  );
}

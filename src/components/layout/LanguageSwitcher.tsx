"use client";

import { LOCALES, type Locale } from "@/lib/i18n/types";
import { useLocale } from "@/context/locale-context";

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { locale, setLocale } = useLocale();

  return (
    <select
      value={locale}
      onChange={(e) => setLocale(e.target.value as Locale)}
      aria-label="Language"
      className={`cursor-pointer border border-border bg-white px-2.5 py-2 text-xs font-semibold text-foreground outline-none transition-colors hover:border-foreground focus:border-brand ${className}`}
    >
      {LOCALES.map((item) => (
        <option key={item.code} value={item.code}>
          {item.flag} {item.label}
        </option>
      ))}
    </select>
  );
}

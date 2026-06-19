"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { formatMessage, getMessage } from "@/lib/i18n/get-message";
import { messages, type Messages } from "@/lib/i18n/messages";
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  type Locale,
} from "@/lib/i18n/types";
import { workshopInfo } from "@/lib/data/services";

type TranslateParams = Record<string, string | number>;

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, params?: TranslateParams) => string;
  m: Messages;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function LangSync({ locale }: { locale: Locale }) {
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  return null;
}

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCALE_STORAGE_KEY) as Locale | null;
      if (stored === "id" || stored === "en") setLocaleState(stored);
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const m = messages[locale];

  const t = useCallback(
    (key: string, params?: TranslateParams) => {
      const value = getMessage(m as unknown as Record<string, unknown>, key);
      if (value) return formatMessage(value, params);
      return key;
    },
    [m],
  );

  const value = useMemo(
    () => ({ locale, setLocale, t, m }),
    [locale, setLocale, t, m],
  );

  if (!hydrated) {
    return (
      <LocaleContext.Provider value={value}>
        <LangSync locale={DEFAULT_LOCALE} />
        {children}
      </LocaleContext.Provider>
    );
  }

  return (
    <LocaleContext.Provider value={value}>
      <LangSync locale={locale} />
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}

export function useWhatsAppHref() {
  const { t } = useLocale();
  return `https://wa.me/${workshopInfo.whatsapp}?text=${encodeURIComponent(t("fab.whatsappMessage"))}`;
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { SiteBranding } from "@/lib/settings/types";
import { defaultSiteBranding } from "@/lib/settings/branding";
import { useLocale } from "@/context/locale-context";

interface SiteBrandingContextValue {
  branding: SiteBranding;
  loading: boolean;
  refresh: () => Promise<void>;
  siteName: string;
  tagline: string;
  about: string;
  contact: Pick<
    SiteBranding,
    | "locationName"
    | "location"
    | "mapsUrl"
    | "hours"
    | "whatsapp"
    | "instagram"
    | "instagramUrl"
  >;
}

const SiteBrandingContext = createContext<SiteBrandingContextValue | null>(null);

export function SiteBrandingProvider({ children }: { children: React.ReactNode }) {
  const { locale } = useLocale();
  const [branding, setBranding] = useState<SiteBranding>(defaultSiteBranding);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/settings/public");
      if (res.ok) {
        const data = await res.json();
        if (data.branding) setBranding(data.branding);
      }
    } catch {
      /* keep defaults */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(() => {
    const tagline = locale === "en" ? branding.taglineEn : branding.taglineId;
    const about = locale === "en" ? branding.aboutEn : branding.aboutId;
    return {
      branding,
      loading,
      refresh,
      siteName: branding.siteName,
      tagline,
      about,
      contact: {
        locationName: branding.locationName,
        location: branding.location,
        mapsUrl: branding.mapsUrl,
        hours: branding.hours,
        whatsapp: branding.whatsapp,
        instagram: branding.instagram,
        instagramUrl: branding.instagramUrl,
      },
    };
  }, [branding, loading, refresh, locale]);

  return (
    <SiteBrandingContext.Provider value={value}>{children}</SiteBrandingContext.Provider>
  );
}

export function useSiteBranding() {
  const ctx = useContext(SiteBrandingContext);
  if (!ctx) throw new Error("useSiteBranding must be used within SiteBrandingProvider");
  return ctx;
}

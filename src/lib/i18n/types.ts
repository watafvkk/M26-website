export type Locale = "id" | "en";

export const LOCALES: { code: Locale; label: string; flag: string }[] = [
  { code: "id", label: "ID", flag: "🇮🇩" },
  { code: "en", label: "EN", flag: "🇬🇧" },
];

export const DEFAULT_LOCALE: Locale = "id";
export const LOCALE_STORAGE_KEY = "m26-racing-locale";

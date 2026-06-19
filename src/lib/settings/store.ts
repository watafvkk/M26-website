import type { CourierId } from "@/lib/data/shipping";
import { readJsonFile, writeJsonFile } from "@/lib/store/json-file";
import { mergeSiteBranding } from "./branding";
import { defaultShopSettings } from "./seed";
import type { PromoSetting, PublicShopSettings, ShopSettings, SiteBranding } from "./types";

const FILE = "settings.json";

function normalizeSettings(raw: ShopSettings): ShopSettings {
  return {
    ...raw,
    branding: mergeSiteBranding(raw.branding),
    paymentMethods: raw.paymentMethods ?? defaultShopSettings.paymentMethods,
    couriers: raw.couriers ?? defaultShopSettings.couriers,
    promos: raw.promos ?? [],
  };
}

export function getShopSettings(): ShopSettings {
  const raw = readJsonFile<ShopSettings>(FILE, defaultShopSettings);
  return normalizeSettings(raw);
}

export function getSiteBranding(): SiteBranding {
  return getShopSettings().branding;
}

export function saveSiteBranding(branding: SiteBranding): SiteBranding {
  const settings = getShopSettings();
  const merged = mergeSiteBranding(branding);
  saveShopSettings({ ...settings, branding: merged });
  return merged;
}

export function saveShopSettings(settings: ShopSettings): ShopSettings {
  writeJsonFile(FILE, settings);
  return settings;
}

function isPromoActive(promo: PromoSetting): boolean {
  if (!promo.enabled) return false;
  const now = Date.now();
  if (promo.startsAt && new Date(promo.startsAt).getTime() > now) return false;
  if (promo.endsAt && new Date(promo.endsAt).getTime() < now) return false;
  return true;
}

export function getPublicShopSettings(): PublicShopSettings {
  const settings = getShopSettings();
  return {
    branding: settings.branding,
    paymentMethods: settings.paymentMethods.filter((m) => m.enabled),
    enabledCourierIds: settings.couriers
      .filter((c) => c.enabled)
      .map((c) => c.id as CourierId),
    activePromos: settings.promos.filter(isPromoActive),
  };
}

export function validatePromoCode(
  code: string,
  subtotal: number,
): { valid: true; promo: PromoSetting; discount: number } | { valid: false } {
  const normalized = code.trim().toUpperCase();
  const promo = getShopSettings().promos.find(
    (p) => p.code.toUpperCase() === normalized && isPromoActive(p),
  );
  if (!promo || subtotal < promo.minPurchase) return { valid: false };

  const discount =
    promo.discountType === "percent"
      ? Math.round((subtotal * promo.discountValue) / 100)
      : promo.discountValue;

  return { valid: true, promo, discount: Math.min(discount, subtotal) };
}

export function isCourierEnabled(courierId: CourierId): boolean {
  const settings = getShopSettings();
  return settings.couriers.some((c) => c.id === courierId && c.enabled);
}

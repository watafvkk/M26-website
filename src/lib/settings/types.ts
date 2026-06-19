import type { CourierId } from "@/lib/data/shipping";

export interface PaymentMethodSetting {
  id: string;
  label: string;
  desc: string;
  enabled: boolean;
}

export interface CourierSetting {
  id: CourierId;
  label: string;
  enabled: boolean;
}

export interface PromoSetting {
  id: string;
  code: string;
  label: string;
  description: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minPurchase: number;
  enabled: boolean;
  startsAt?: string;
  endsAt?: string;
}

export interface SiteBranding {
  siteName: string;
  shortName: string;
  taglineId: string;
  taglineEn: string;
  aboutId: string;
  aboutEn: string;
  locationName: string;
  location: string;
  mapsUrl: string;
  hours: string;
  whatsapp: string;
  instagram: string;
  instagramUrl: string;
}

export interface ShopSettings {
  branding: SiteBranding;
  paymentMethods: PaymentMethodSetting[];
  couriers: CourierSetting[];
  promos: PromoSetting[];
}

export interface PublicShopSettings {
  branding: SiteBranding;
  paymentMethods: PaymentMethodSetting[];
  enabledCourierIds: CourierId[];
  activePromos: PromoSetting[];
}

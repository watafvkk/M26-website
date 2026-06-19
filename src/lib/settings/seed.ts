import type { ShopSettings } from "./types";
import { defaultSiteBranding } from "./branding";

export const defaultShopSettings: ShopSettings = {
  branding: defaultSiteBranding,
  paymentMethods: [
    { id: "qris", label: "QRIS", desc: "GoPay, OVO, Dana, ShopeePay", enabled: true },
    { id: "bni_va", label: "BNI VA", desc: "Virtual Account BNI", enabled: true },
    { id: "bri_va", label: "BRI VA", desc: "Virtual Account BRI", enabled: true },
    { id: "mandiri_va", label: "Mandiri VA", desc: "Virtual Account Mandiri", enabled: true },
  ],
  couriers: [
    { id: "jne", label: "JNE", enabled: true },
    { id: "jnt", label: "J&T Express", enabled: true },
    { id: "gosend", label: "GoSend", enabled: true },
    { id: "grab", label: "GrabExpress", enabled: true },
  ],
  promos: [],
};

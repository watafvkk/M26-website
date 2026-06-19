export type CourierId = "jne" | "jnt" | "gosend" | "grab";

export type ShippingZone =
  | "local"
  | "jawa"
  | "sumatera"
  | "kalimantan"
  | "sulawesi"
  | "bali_nusa"
  | "papua_maluku";

export interface ShippingService {
  id: string;
  courierId: CourierId;
  courierName: string;
  serviceName: string;
  estimate: string;
  type: "regular" | "express" | "instant";
}

export interface ShippingOption extends ShippingService {
  price: number;
  available: boolean;
  unavailableReason?: string;
}

export interface SelectedShipping {
  courierId: CourierId;
  serviceId: string;
  courierName: string;
  serviceName: string;
  estimate: string;
  price: number;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  cityCode: string;
  cityName: string;
  provinceCode: string;
}

const ORIGIN_PROVINCE = "34"; // Yogyakarta (DIY)

export function getShippingZone(provinceCode: string): ShippingZone {
  const p = provinceCode.padStart(2, "0");

  if (p === ORIGIN_PROVINCE) return "local";

  if (["31", "32", "33", "35"].includes(p)) return "jawa";

  if (
    ["11", "12", "13", "14", "15", "16", "17", "18", "19", "21", "36"].includes(p)
  ) {
    return "sumatera";
  }

  if (["61", "62", "63", "64", "65"].includes(p)) return "kalimantan";
  if (["71", "72", "73", "74", "75", "76"].includes(p)) return "sulawesi";
  if (["51", "52", "53"].includes(p)) return "bali_nusa";
  if (["81", "82", "91", "92", "93", "94", "95"].includes(p)) return "papua_maluku";

  return "jawa";
}

const zoneRates: Record<
  ShippingZone,
  Record<CourierId, { reg: number; express: number; instant?: number }>
> = {
  local: {
    jne: { reg: 10000, express: 18000 },
    jnt: { reg: 9000, express: 16000 },
    gosend: { reg: 15000, express: 20000, instant: 25000 },
    grab: { reg: 14000, express: 19000, instant: 24000 },
  },
  jawa: {
    jne: { reg: 18000, express: 32000 },
    jnt: { reg: 16000, express: 28000 },
    gosend: { reg: 0, express: 0, instant: 0 },
    grab: { reg: 0, express: 0, instant: 0 },
  },
  sumatera: {
    jne: { reg: 28000, express: 48000 },
    jnt: { reg: 25000, express: 42000 },
    gosend: { reg: 0, express: 0, instant: 0 },
    grab: { reg: 0, express: 0, instant: 0 },
  },
  kalimantan: {
    jne: { reg: 32000, express: 55000 },
    jnt: { reg: 29000, express: 50000 },
    gosend: { reg: 0, express: 0, instant: 0 },
    grab: { reg: 0, express: 0, instant: 0 },
  },
  sulawesi: {
    jne: { reg: 35000, express: 58000 },
    jnt: { reg: 32000, express: 52000 },
    gosend: { reg: 0, express: 0, instant: 0 },
    grab: { reg: 0, express: 0, instant: 0 },
  },
  bali_nusa: {
    jne: { reg: 30000, express: 50000 },
    jnt: { reg: 27000, express: 45000 },
    gosend: { reg: 0, express: 0, instant: 0 },
    grab: { reg: 0, express: 0, instant: 0 },
  },
  papua_maluku: {
    jne: { reg: 55000, express: 95000 },
    jnt: { reg: 50000, express: 85000 },
    gosend: { reg: 0, express: 0, instant: 0 },
    grab: { reg: 0, express: 0, instant: 0 },
  },
};

function estimateWeightKg(itemCount: number): number {
  return Math.max(1, Math.ceil(itemCount * 0.4));
}

function weightSurcharge(weightKg: number): number {
  if (weightKg <= 1) return 0;
  return (weightKg - 1) * 4000;
}

export function getShippingOptions(
  provinceCode: string,
  itemCount: number,
  subtotal: number,
  enabledCourierIds?: CourierId[],
): ShippingOption[] {
  const zone = getShippingZone(provinceCode);
  const rates = zoneRates[zone];
  const weightKg = estimateWeightKg(itemCount);
  const surcharge = weightSurcharge(weightKg);
  const isLocal = zone === "local";
  const freeShipping = subtotal >= 500000;

  const options: ShippingOption[] = [
    {
      id: "jne-reg",
      courierId: "jne",
      courierName: "JNE",
      serviceName: "REG (Regular)",
      estimate: zone === "local" ? "1–2 hari" : "2–4 hari",
      type: "regular",
      price: freeShipping && zone === "local" ? 0 : rates.jne.reg + surcharge,
      available: true,
    },
    {
      id: "jne-yes",
      courierId: "jne",
      courierName: "JNE",
      serviceName: "YES (Express)",
      estimate: zone === "local" ? "1 hari" : "1–2 hari",
      type: "express",
      price: rates.jne.express + surcharge,
      available: true,
    },
    {
      id: "jnt-ez",
      courierId: "jnt",
      courierName: "J&T Express",
      serviceName: "EZ (Regular)",
      estimate: zone === "local" ? "1–2 hari" : "2–4 hari",
      type: "regular",
      price: rates.jnt.reg + surcharge,
      available: true,
    },
    {
      id: "jnt-super",
      courierId: "jnt",
      courierName: "J&T Express",
      serviceName: "Super Speed",
      estimate: "1–2 hari",
      type: "express",
      price: rates.jnt.express + surcharge,
      available: true,
    },
    {
      id: "gosend-instant",
      courierId: "gosend",
      courierName: "GoSend",
      serviceName: "Instant",
      estimate: "1–3 jam",
      type: "instant",
      price: (rates.gosend.instant ?? 0) + surcharge,
      available: isLocal,
      unavailableReason: "Hanya area Yogyakarta & sekitarnya",
    },
    {
      id: "gosend-sameday",
      courierId: "gosend",
      courierName: "GoSend",
      serviceName: "Same Day",
      estimate: "Hari ini",
      type: "express",
      price: (rates.gosend.express ?? 0) + surcharge,
      available: isLocal,
      unavailableReason: "Hanya area Yogyakarta & sekitarnya",
    },
    {
      id: "grab-instant",
      courierId: "grab",
      courierName: "GrabExpress",
      serviceName: "Instant",
      estimate: "1–3 jam",
      type: "instant",
      price: (rates.grab.instant ?? 0) + surcharge,
      available: isLocal,
      unavailableReason: "Hanya area Yogyakarta & sekitarnya",
    },
    {
      id: "grab-sameday",
      courierId: "grab",
      courierName: "GrabExpress",
      serviceName: "Same Day",
      estimate: "Hari ini",
      type: "express",
      price: (rates.grab.express ?? 0) + surcharge,
      available: isLocal,
      unavailableReason: "Hanya area Yogyakarta & sekitarnya",
    },
  ];

  if (enabledCourierIds?.length) {
    return options.filter((o) => enabledCourierIds.includes(o.courierId));
  }

  return options;
}

export function formatFullAddress(addr: Pick<
  ShippingAddress,
  "addressLine1" | "addressLine2" | "cityName"
>): string {
  const parts = [addr.addressLine1.trim()];
  if (addr.addressLine2.trim()) parts.push(addr.addressLine2.trim());
  parts.push(addr.cityName);
  return parts.join(", ");
}

export const courierBrands: Record<
  CourierId,
  { label: string; color: string }
> = {
  jne: { label: "JNE", color: "#f7941d" },
  jnt: { label: "J&T", color: "#ff0000" },
  gosend: { label: "GoSend", color: "#00aa13" },
  grab: { label: "Grab", color: "#00b14f" },
};

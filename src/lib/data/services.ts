export interface TuneUpService {
  id: string;
  name: string;
  description: string;
  priceFrom: number;
  duration: string;
  includes: string[];
}

export const tuneUpServices: TuneUpService[] = [
  {
    id: "stage-1",
    name: "Stage 1 — Daily Performance",
    description:
      "Setup harian dengan peningkatan respons throttle tanpa mengorbankan iritasi bahan bakar.",
    priceFrom: 750000,
    duration: "3–4 jam",
    includes: [
      "Roller & v-belt upgrade",
      "Jetting karbu dasar",
      "Setting CDI mild",
      "Dyno test 3x pull",
    ],
  },
  {
    id: "stage-2",
    name: "Stage 2 — Street Racing",
    description:
      "Build untuk rider yang sering track day dan drag lokal. Power naik signifikan.",
    priceFrom: 2500000,
    duration: "1–2 hari",
    includes: [
      "Big bore / porting intake",
      "Karbu PE28 + jetting full",
      "CDI racing map custom",
      "Knalpot setup & tuning",
      "Dyno tuning session",
    ],
  },
  {
    id: "stage-3",
    name: "Stage 3 — Full Race Build",
    description:
      "Build kompetisi untuk drag race & road race scooter matic. Konsultasi setup lengkap.",
    priceFrom: 5500000,
    duration: "3–7 hari",
    includes: [
      "Engine rebuild racing",
      "Full CVT racing setup",
      "ECU/CDI custom mapping",
      "Chassis & handling check",
      "Track support 1 event",
    ],
  },
];

const WORKSHOP_MAPS_URL =
  "https://www.google.com/maps/place/M26+RACING+GARAGE/@-7.739605,110.4157855,17z/data=!3m1!4b1!4m6!3m5!1s0x2e7a598109968683:0x9eb1629244047dcf!8m2!3d-7.739605!4d110.4206564!16s%2Fg%2F11pbx5h0s8?entry=ttu";

export const workshopInfo = {
  name: "M26 Racing",
  fullName: "M26 Racing Jogja",
  shortName: "M26",
  tagline: "Racing Performance",
  about:
    "M26 Racing Jogja — bengkel motor modifikasi dan performa balap yang berlokasi di Yogyakarta. Kami melayani berbagai jenis motor, mulai dari bore up, porting flow, remap CDI/ECU, paketan mesin hingga pemesanan sparepart.",
  locationName: "M26 Racing Garage",
  location:
    "Jl. Raya Wedomartani, Wedomartani, Kec. Ngemplak, Kab. Sleman, Daerah Istimewa Yogyakarta 55584",
  mapsUrl: WORKSHOP_MAPS_URL,
  hours: "Senin – Sabtu, 09.00 – 20.00 WIB",
  whatsapp: "628985919102",
  instagram: "@m26racing",
  instagramUrl: "https://instagram.com/m26racing",
};

export const aboutServices = [
  "Bore Up",
  "Porting Flow",
  "Remap CDI / ECU",
  "Paket Mesin",
  "Sparepart Racing",
] as const;

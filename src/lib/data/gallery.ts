import { images } from "@/lib/images";
import type { CatalogGalleryItem } from "@/lib/catalog/types";

export type GalleryItem = CatalogGalleryItem;

export const heroSlides = [
  {
    id: "slide-1",
    eyebrow: "Performance Tune-Up · Yogyakarta",
    title: "BUILD FASTER.\nRIDE HARDER.",
    description:
      "Bengkel tune-up scooter matic untuk komunitas balap Jogja. Dyno verified, parts ready stock.",
    image: images.hero.build,
    cta: { label: "Lihat Katalog", href: "/shop" },
  },
  {
    id: "slide-2",
    eyebrow: "Dyno Tuning Lab",
    title: "POWER\nVERIFIED.",
    description:
      "Setiap build kami tes di dyno. Transparansi hasil, bukan tebak-tebakan.",
    image: images.hero.dyno,
    cta: { label: "Lihat Dyno Gallery", href: "/gallery#dyno" },
  },
  {
    id: "slide-3",
    eyebrow: "Sparepart Racing",
    title: "PARTS\nREADY STOCK.",
    description:
      "Roller, v-belt, CDI, knalpot & lebih. Checkout aman via Pakasir.",
    image: images.hero.parts,
    cta: { label: "Belanja Sekarang", href: "/shop" },
  },
];

export const categoryTiles = [
  {
    slug: "cvt" as const,
    label: "CVT & Transmisi",
    image: images.categories.cvt,
    count: 0,
  },
  {
    slug: "karburator" as const,
    label: "Karburator",
    image: images.categories.karburator,
    count: 0,
  },
  {
    slug: "pembakaran" as const,
    label: "Sistem Pembakaran",
    image: images.categories.pembakaran,
    count: 0,
  },
  {
    slug: "knalpot" as const,
    label: "Knalpot & Exhaust",
    image: images.categories.knalpot,
    count: 0,
  },
  {
    slug: "oli" as const,
    label: "Oli & Pelumas",
    image: images.categories.oli,
    count: 0,
  },
  {
    slug: "aksesoris" as const,
    label: "Aksesoris Balap",
    image: images.categories.aksesoris,
    count: 0,
  },
];

export const brandPartners = [
  { label: "Dr.Pulley", shopBrand: "Dr.Pulley" },
  { label: "Malossi", shopBrand: "Malossi" },
  { label: "Rextor", shopBrand: "Rextor" },
  { label: "NGK", shopBrand: "NGK" },
  { label: "R9", shopBrand: "R9" },
  { label: "Motul", shopBrand: "Motul Scooter" },
  { label: "Takegawa", shopBrand: "Takegawa" },
  { label: "Racing Boy", shopBrand: "Racing Boy" },
] as const;

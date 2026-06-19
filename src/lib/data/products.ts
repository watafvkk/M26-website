export type ProductCategory =
  | "cvt"
  | "karburator"
  | "pembakaran"
  | "knalpot"
  | "oli"
  | "aksesoris";

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  originalPrice?: number;
  description: string;
  specs: string[];
  stock: number;
  badge?: string;
  compatible: string[];
  image: string;
}

export const categoryLabels: Record<ProductCategory, string> = {
  cvt: "CVT & Transmisi",
  karburator: "Karburator",
  pembakaran: "Sistem Pembakaran",
  knalpot: "Knalpot & Exhaust",
  oli: "Oli & Pelumas",
  aksesoris: "Aksesoris Balap",
};

export { formatRupiah } from "@/lib/format";

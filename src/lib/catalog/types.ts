export type GallerySection = "dyno" | "build";

export interface CatalogGalleryItem {
  id: string;
  section: GallerySection;
  title: string;
  subtitle: string;
  image: string;
  tag: string;
  specs?: string;
}

export interface ProductInput {
  name: string;
  brand: string;
  category: string;
  price: number;
  originalPrice?: number;
  description: string;
  specs: string[];
  stock: number;
  badge?: string;
  compatible: string[];
  image: string;
}

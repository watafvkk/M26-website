import "server-only";

import type { Product } from "@/lib/data/products";
import { readJsonFile, writeJsonFile } from "@/lib/store/json-file";
import { seedGallery } from "./seed-gallery";
import { seedProducts } from "./seed-products";
import type { CatalogGalleryItem, GallerySection, ProductInput } from "./types";

const PRODUCTS_FILE = "products.json";
const GALLERY_FILE = "gallery.json";

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function getProducts(): Product[] {
  return readJsonFile<Product[]>(PRODUCTS_FILE, seedProducts);
}

export function getProductById(id: string): Product | undefined {
  return getProducts().find((p) => p.id === id || p.slug === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

export function createProduct(input: ProductInput): Product {
  const products = getProducts();
  const id = `prod-${Date.now()}`;
  let slug = slugify(input.name);
  if (products.some((p) => p.slug === slug)) {
    slug = `${slug}-${id.slice(-4)}`;
  }

  const product: Product = {
    id,
    slug,
    name: input.name,
    brand: input.brand,
    category: input.category as Product["category"],
    price: input.price,
    originalPrice: input.originalPrice,
    description: input.description,
    specs: input.specs,
    stock: input.stock,
    badge: input.badge,
    compatible: input.compatible,
    image: input.image,
  };

  products.unshift(product);
  writeJsonFile(PRODUCTS_FILE, products);
  return product;
}

export function updateProduct(id: string, input: Partial<ProductInput>): Product | null {
  const products = getProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const current = products[index];
  const updated: Product = {
    ...current,
    ...input,
    category: (input.category as Product["category"]) ?? current.category,
    slug: input.name ? slugify(input.name) : current.slug,
  };
  products[index] = updated;
  writeJsonFile(PRODUCTS_FILE, products);
  return updated;
}

export function deleteProduct(id: string): boolean {
  const products = getProducts().filter((p) => p.id !== id);
  if (products.length === getProducts().length) return false;
  writeJsonFile(PRODUCTS_FILE, products);
  return true;
}

export function getGalleryItems(section?: GallerySection): CatalogGalleryItem[] {
  const items = readJsonFile<CatalogGalleryItem[]>(GALLERY_FILE, seedGallery);
  return section ? items.filter((i) => i.section === section) : items;
}

export function getDynoGallery(): CatalogGalleryItem[] {
  return getGalleryItems("dyno");
}

export function getBuildGallery(): CatalogGalleryItem[] {
  return getGalleryItems("build");
}

export function createGalleryItem(
  input: Omit<CatalogGalleryItem, "id">,
): CatalogGalleryItem {
  const items = getGalleryItems();
  const item: CatalogGalleryItem = {
    ...input,
    id: `gal-${Date.now()}`,
  };
  items.unshift(item);
  writeJsonFile(GALLERY_FILE, items);
  return item;
}

export function updateGalleryItem(
  id: string,
  input: Partial<Omit<CatalogGalleryItem, "id">>,
): CatalogGalleryItem | null {
  const items = getGalleryItems();
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) return null;
  items[index] = { ...items[index], ...input };
  writeJsonFile(GALLERY_FILE, items);
  return items[index];
}

export function deleteGalleryItem(id: string): boolean {
  const items = getGalleryItems().filter((i) => i.id !== id);
  if (items.length === getGalleryItems().length) return false;
  writeJsonFile(GALLERY_FILE, items);
  return true;
}

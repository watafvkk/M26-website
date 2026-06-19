import "server-only";

import { readJsonFile, writeJsonFile } from "@/lib/store/json-file";
import type { ProductRating, ProductRatingSummary } from "./ratings-types";

const FILE = "product-ratings.json";

const seedRatings: ProductRating[] = [
  {
    id: "rtg-1",
    productId: "1",
    userId: "usr-seed",
    userName: "Rider Jogja",
    rating: 5,
    comment: "Roller responsif, cocok buat harian.",
    createdAt: "2026-05-10T10:00:00.000Z",
  },
  {
    id: "rtg-2",
    productId: "1",
    userId: "usr-seed-2",
    userName: "NMAX Owner",
    rating: 4,
    comment: "Kualitas bagus, pengiriman cepat.",
    createdAt: "2026-05-15T14:00:00.000Z",
  },
  {
    id: "rtg-3",
    productId: "2",
    userId: "usr-seed",
    userName: "Rider Jogja",
    rating: 5,
    comment: "V-belt tahan slip setelah tune-up.",
    createdAt: "2026-05-20T09:00:00.000Z",
  },
  {
    id: "rtg-4",
    productId: "3",
    userId: "usr-seed-3",
    userName: "Aerox155",
    rating: 4,
    createdAt: "2026-06-01T11:00:00.000Z",
  },
];

function getAllRatings(): ProductRating[] {
  return readJsonFile<ProductRating[]>(FILE, seedRatings);
}

function saveRatings(ratings: ProductRating[]) {
  writeJsonFile(FILE, ratings);
}

export function getRatingsByProductId(productId: string): ProductRating[] {
  return getAllRatings()
    .filter((r) => r.productId === productId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getProductRatingSummary(productId: string): ProductRatingSummary {
  const ratings = getRatingsByProductId(productId);
  if (ratings.length === 0) {
    return { ratingAvg: 0, ratingCount: 0 };
  }
  const sum = ratings.reduce((s, r) => s + r.rating, 0);
  return {
    ratingAvg: Math.round((sum / ratings.length) * 10) / 10,
    ratingCount: ratings.length,
  };
}

export function getSummariesForProducts(
  productIds: string[],
): Record<string, ProductRatingSummary> {
  const map: Record<string, ProductRatingSummary> = {};
  for (const id of productIds) {
    map[id] = getProductRatingSummary(id);
  }
  return map;
}

export function upsertProductRating(input: {
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment?: string;
}): ProductRating {
  const rating = Math.min(5, Math.max(1, Math.round(input.rating)));
  const all = getAllRatings();
  const index = all.findIndex(
    (r) => r.productId === input.productId && r.userId === input.userId,
  );

  if (index >= 0) {
    all[index] = {
      ...all[index],
      rating,
      comment: input.comment?.trim() || undefined,
      userName: input.userName.trim(),
      createdAt: new Date().toISOString(),
    };
    saveRatings(all);
    return all[index];
  }

  const created: ProductRating = {
    id: `rtg-${Date.now()}`,
    productId: input.productId,
    userId: input.userId,
    userName: input.userName.trim(),
    rating,
    comment: input.comment?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
  all.unshift(created);
  saveRatings(all);
  return created;
}

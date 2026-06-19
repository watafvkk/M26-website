export interface ProductRating {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface ProductRatingSummary {
  ratingAvg: number;
  ratingCount: number;
}

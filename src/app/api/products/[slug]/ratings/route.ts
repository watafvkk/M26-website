import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/get-session";
import { userCanRateProduct } from "@/lib/catalog/purchase-verification";
import { getProductBySlug } from "@/lib/catalog/store";
import {
  getRatingsByProductId,
  upsertProductRating,
} from "@/lib/catalog/ratings-store";

type RouteParams = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
  }

  const user = await getSessionUser();
  const ratings = getRatingsByProductId(product.id).map((r) => ({
    id: r.id,
    userName: r.userName,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt,
  }));

  return NextResponse.json({
    ratings,
    canRate: user ? userCanRateProduct(user.id, product.id) : false,
  });
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
    }

    const { slug } = await params;
    const product = getProductBySlug(slug);
    if (!product) {
      return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
    }

    const body = await request.json();
    const rating = Number(body.rating);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Rating harus 1–5" }, { status: 400 });
    }

    if (!userCanRateProduct(user.id, product.id)) {
      return NextResponse.json(
        {
          error:
            "Anda hanya dapat memberi rating setelah pesanan produk ini dikirim atau diterima",
        },
        { status: 403 },
      );
    }

    const saved = upsertProductRating({
      productId: product.id,
      userId: user.id,
      userName: user.name,
      rating,
      comment: body.comment,
    });

    return NextResponse.json({
      rating: {
        id: saved.id,
        userName: saved.userName,
        rating: saved.rating,
        comment: saved.comment,
        createdAt: saved.createdAt,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan rating" },
      { status: 400 },
    );
  }
}

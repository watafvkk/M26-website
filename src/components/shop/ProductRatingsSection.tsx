"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { StarRating, StarRatingInput } from "@/components/shop/StarRating";
import { useAuth } from "@/context/auth-context";
import { useLocale } from "@/context/locale-context";

interface RatingRow {
  id: string;
  userName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export function ProductRatingsSection({
  productSlug,
  initialAvg,
  initialCount,
}: {
  productSlug: string;
  initialAvg: number;
  initialCount: number;
}) {
  const { t } = useLocale();
  const { user } = useAuth();
  const [ratings, setRatings] = useState<RatingRow[]>([]);
  const [avg, setAvg] = useState(initialAvg);
  const [count, setCount] = useState(initialCount);
  const [myRating, setMyRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [canRate, setCanRate] = useState(false);

  const loadRatings = useCallback(async () => {
    try {
      const res = await fetch(`/api/products/${productSlug}/ratings`);
      const data = await res.json();
      if (res.ok) {
        setRatings(data.ratings ?? []);
        setCanRate(Boolean(data.canRate));
        if (data.ratings?.length) {
          const sum = data.ratings.reduce((s: number, r: RatingRow) => s + r.rating, 0);
          setAvg(Math.round((sum / data.ratings.length) * 10) / 10);
          setCount(data.ratings.length);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [productSlug]);

  useEffect(() => {
    void loadRatings();
  }, [loadRatings]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (myRating < 1) {
      setError("Pilih rating 1–5 bintang");
      return;
    }
    setSubmitting(true);
    setError("");
    setFeedback("");
    try {
      const res = await fetch(`/api/products/${productSlug}/ratings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: myRating, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan");
      setFeedback("Terima kasih atas ulasan Anda!");
      setComment("");
      await loadRatings();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-12 border-t border-border pt-10">
      <h2 className="font-display text-xl font-bold uppercase">
        {t("shop.ratingsTitle")}
      </h2>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <StarRating value={avg} size="md" showValue />
        {count > 0 && (
          <span className="text-sm text-muted">
            {t("shop.ratingsCount", { count })}
          </span>
        )}
      </div>

      {user ? (
        canRate ? (
        <form onSubmit={handleSubmit} className="mt-6 border border-border bg-surface p-5">
          <p className="text-xs font-bold tracking-widest text-muted uppercase">
            {t("shop.rateProduct")}
          </p>
          <div className="mt-3">
            <StarRatingInput value={myRating} onChange={setMyRating} disabled={submitting} />
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={t("shop.ratingCommentPlaceholder")}
            rows={2}
            className="mt-3 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
          />
          {error && <p className="mt-2 text-sm text-brand">{error}</p>}
          {feedback && (
            <p className="mt-2 text-sm text-brand-purple">{feedback}</p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="mt-4 bg-brand px-6 py-2.5 text-xs font-bold text-white uppercase disabled:opacity-50"
          >
            {submitting ? "..." : t("shop.submitRating")}
          </button>
        </form>
        ) : (
          <p className="mt-4 text-sm text-muted">{t("shop.mustPurchaseToRate")}</p>
        )
      ) : (
        <p className="mt-4 text-sm text-muted">
          <Link href={`/login?next=/shop/${productSlug}`} className="font-bold text-brand hover:underline">
            {t("shop.loginToRate")}
          </Link>
        </p>
      )}

      <div className="mt-8 space-y-4">
        {loading ? (
          <p className="text-sm text-muted">{t("common.loading")}</p>
        ) : ratings.length === 0 ? (
          <p className="text-sm text-muted">{t("shop.noRatingsYet")}</p>
        ) : (
          ratings.map((r) => (
            <article key={r.id} className="border border-border bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold">{r.userName}</p>
                <StarRating value={r.rating} />
              </div>
              {r.comment && (
                <p className="mt-2 text-sm text-muted">{r.comment}</p>
              )}
              <p className="mt-2 text-[10px] text-muted">
                {new Date(r.createdAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/cart-context";
import { useLocale } from "@/context/locale-context";
import { formatRupiah } from "@/lib/data/products";

export default function CartPageClient() {
  const { items, subtotal, updateQuantity, removeItem } = useCart();
  const { t } = useLocale();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <p className="font-display text-3xl font-bold uppercase text-muted">
          {t("cart.emptyTitle")}
        </p>
        <p className="mt-2 text-sm text-muted">{t("cart.emptyDesc")}</p>
        <Link
          href="/shop"
          className="mt-8 inline-block bg-brand px-10 py-3 text-xs font-bold tracking-widest text-white uppercase"
        >
          {t("cart.shopNow")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold uppercase">{t("cart.pageTitle")}</h1>
      <p className="mt-2 text-sm text-muted">{t("cart.pageDesc")}</p>

      <ul className="mt-8 space-y-4">
        {items.map(({ product, quantity }) => (
          <li
            key={product.id}
            className="flex flex-wrap gap-4 border border-border bg-white p-4 sm:flex-nowrap"
          >
            <div className="relative h-24 w-24 shrink-0 bg-surface">
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover"
                sizes="96px"
                unoptimized
              />
            </div>
            <div className="min-w-0 flex-1">
              <Link
                href={`/shop/${product.slug}`}
                className="font-display text-lg font-bold uppercase hover:text-brand"
              >
                {product.name}
              </Link>
              <p className="mt-1 text-sm text-muted">{product.brand}</p>
              <p className="mt-2 font-bold text-brand-purple">
                {formatRupiah(product.price)}
              </p>
            </div>
            <div className="flex flex-col items-end justify-between gap-3">
              <div className="flex items-center border border-border">
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, quantity - 1)}
                  className="px-3 py-2 text-sm hover:bg-surface"
                  aria-label="Kurangi jumlah"
                >
                  −
                </button>
                <span className="min-w-[2.5rem] px-2 text-center text-sm font-bold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => updateQuantity(product.id, quantity + 1)}
                  className="px-3 py-2 text-sm hover:bg-surface"
                  aria-label="Tambah jumlah"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={() => removeItem(product.id)}
                className="text-xs font-bold uppercase text-brand hover:underline"
              >
                {t("cart.remove")}
              </button>
              <p className="text-sm font-bold">
                {formatRupiah(product.price * quantity)}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-8 border border-border bg-white p-6">
        <div className="flex items-center justify-between text-lg font-bold">
          <span>{t("cart.subtotal")}</span>
          <span className="text-brand-purple">{formatRupiah(subtotal)}</span>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/shop"
            className="border border-border px-6 py-3 text-xs font-bold uppercase hover:border-brand"
          >
            {t("cart.continueShopping")}
          </Link>
          <Link
            href="/checkout"
            className="bg-brand px-8 py-3 text-xs font-bold tracking-widest text-white uppercase hover:bg-brand-dark"
          >
            {t("cart.checkout")}
          </Link>
        </div>
      </div>
    </div>
  );
}

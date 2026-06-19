"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/cart-context";
import { useLocale } from "@/context/locale-context";

export function CartToastStack() {
  const { toasts, dismissToast } = useCart();
  const { t } = useLocale();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 bottom-[5.5rem] z-[100] flex w-[min(100%,340px)] flex-col gap-2 sm:right-6 sm:bottom-[5.75rem]"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="cart-toast-enter pointer-events-auto flex items-center gap-3 border-2 border-foreground bg-white p-3 shadow-xl"
        >
          <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-zinc-100">
            <Image
              src={toast.image}
              alt=""
              fill
              className="object-cover"
              sizes="56px"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-xs font-bold text-brand">
              <span className="cart-check-pop inline-flex h-4 w-4 items-center justify-center bg-brand text-[10px] text-white">
                ✓
              </span>
              {t("cart.added")}
            </p>
            <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
              {toast.productName}
            </p>
            <p className="text-xs text-muted">
              {t("cart.quantity", { quantity: toast.quantity })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="shrink-0 px-1 text-lg leading-none text-muted hover:text-foreground"
            aria-label={t("cart.closeToast")}
          >
            ×
          </button>
        </div>
      ))}

      {toasts.length > 0 && (
        <Link
          href="/checkout"
          className="cart-toast-enter pointer-events-auto bg-foreground py-2.5 text-center text-xs font-bold tracking-wider text-white uppercase hover:bg-zinc-800"
          style={{ animationDelay: "80ms" }}
        >
          {t("cart.viewCart")}
        </Link>
      )}
    </div>
  );
}

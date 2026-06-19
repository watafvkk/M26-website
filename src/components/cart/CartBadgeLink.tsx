"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/context/cart-context";
import { useLocale } from "@/context/locale-context";

export function CartBadgeLink({ onNavigate }: { onNavigate?: () => void }) {
  const { itemCount, cartBump } = useCart();
  const { t } = useLocale();
  const [bump, setBump] = useState(false);

  useEffect(() => {
    if (cartBump === 0) return;
    setBump(true);
    const timer = window.setTimeout(() => setBump(false), 600);
    return () => window.clearTimeout(timer);
  }, [cartBump]);

  return (
    <Link
      href="/cart"
      onClick={onNavigate}
      className={`cart-nav-enter relative flex items-center gap-2 bg-brand px-4 py-2.5 text-xs font-bold tracking-wide text-white uppercase hover:bg-brand-dark ${
        bump ? "cart-link-bump" : ""
      }`}
    >
      <svg
        className={`h-4 w-4 ${bump ? "cart-icon-shake" : ""}`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
        />
      </svg>
      <span className="hidden sm:inline">{t("cart.label")}</span>
      {itemCount > 0 && (
        <span
          key={cartBump}
          className={`absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center bg-foreground px-1 text-[10px] font-bold text-white ${
            bump ? "cart-badge-pop" : ""
          }`}
        >
          {itemCount}
        </span>
      )}
    </Link>
  );
}

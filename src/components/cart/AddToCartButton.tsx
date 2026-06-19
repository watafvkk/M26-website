"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/data/products";
import { useCart } from "@/context/cart-context";
import { useLocale } from "@/context/locale-context";

type ButtonVariant = "compact" | "outline" | "primary";

interface AddToCartButtonProps {
  product: Product;
  quantity?: number;
  variant?: ButtonVariant;
  className?: string;
  label?: string;
  successLabel?: string;
  onAdded?: () => void;
}

const variantClasses: Record<ButtonVariant, string> = {
  compact:
    "border border-border px-3 py-2 text-[10px] font-bold tracking-wider uppercase transition hover:border-brand hover:bg-brand hover:text-white",
  outline:
    "bg-foreground px-4 py-2 text-[10px] font-bold tracking-wider text-white uppercase hover:bg-zinc-800",
  primary:
    "bg-brand px-8 py-3.5 text-sm font-bold tracking-wide text-white uppercase hover:bg-brand-dark disabled:opacity-50",
};

export function AddToCartButton({
  product,
  quantity = 1,
  variant = "compact",
  className = "",
  label,
  successLabel,
  onAdded,
}: AddToCartButtonProps) {
  const { addItem } = useCart();
  const { t } = useLocale();
  const [state, setState] = useState<"idle" | "success">("idle");

  const idleLabel =
    label ??
    (variant === "primary" ? t("cart.addFull") : t("cart.addCart"));
  const doneLabel = successLabel ?? t("cart.addedBtn");

  useEffect(() => {
    if (state !== "success") return;
    const timer = window.setTimeout(() => setState("idle"), 1400);
    return () => window.clearTimeout(timer);
  }, [state]);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock === 0) return;

    addItem(product, quantity);
    setState("success");
    onAdded?.();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={product.stock === 0}
      className={`add-cart-btn ${variantClasses[variant]} ${
        state === "success" ? "add-cart-btn-success" : ""
      } ${className}`}
      aria-label={t("cart.addAria", { name: product.name })}
    >
      <span className="add-cart-btn-label">{idleLabel}</span>
      <span className="add-cart-btn-success-label">{doneLabel}</span>
    </button>
  );
}

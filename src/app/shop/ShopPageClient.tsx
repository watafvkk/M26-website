"use client";

import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import {
  type ProductCategory,
} from "@/lib/data/products";
import type { ProductWithRating } from "@/lib/catalog/product-rating";
import { ProductCard } from "@/components/shop/ProductCard";
import { useLocale } from "@/context/locale-context";

const categories = [
  "cvt",
  "karburator",
  "pembakaran",
  "knalpot",
  "oli",
  "aksesoris",
] as const satisfies readonly ProductCategory[];

export default function ShopPageClient({ products }: { products: ProductWithRating[] }) {
  const { t } = useLocale();
  const searchParams = useSearchParams();
  const brands = useMemo(
    () => [...new Set(products.map((p) => p.brand))].sort(),
    [products],
  );
  const [activeCategory, setActiveCategory] = useState<ProductCategory | "all">("all");
  const [activeBrand, setActiveBrand] = useState<string | "all">("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"popular" | "price-asc" | "price-desc">("popular");
  const [layout, setLayout] = useState<"grid" | "list">("grid");

  useEffect(() => {
    const cat = searchParams.get("category") as ProductCategory | null;
    const brand = searchParams.get("brand");
    const q = searchParams.get("q");
    if (cat && categories.includes(cat)) setActiveCategory(cat);
    if (brand && brands.includes(brand)) setActiveBrand(brand);
    if (q) setSearch(q);
  }, [searchParams]);

  const filtered = useMemo(() => {
    let result = [...products];

    if (activeCategory !== "all") {
      result = result.filter((p) => p.category === activeCategory);
    }

    if (activeBrand !== "all") {
      result = result.filter((p) => p.brand === activeBrand);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }

    if (sort === "price-asc") result.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") result.sort((a, b) => b.price - a.price);

    return result;
  }, [products, activeCategory, activeBrand, search, sort]);

  return (
    <div>
      <div className="border-b border-border bg-surface py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav className="mb-3 text-xs text-muted">
            <span>{t("common.home")}</span>
            <span className="mx-2">/</span>
            <span className="font-medium text-foreground">{t("common.shop")}</span>
            {activeCategory !== "all" && (
              <>
                <span className="mx-2">/</span>
                <span className="font-medium text-brand">
                  {t(`categories.${activeCategory}`)}
                </span>
              </>
            )}
            {activeBrand !== "all" && (
              <>
                <span className="mx-2">/</span>
                <span className="font-medium text-brand">{activeBrand}</span>
              </>
            )}
          </nav>
          <h1 className="font-display text-4xl font-bold uppercase">
            {t("shop.title")}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {t("shop.subtitle", { count: filtered.length })}
          </p>

          <form
            onSubmit={(e) => e.preventDefault()}
            className="mt-6 max-w-2xl"
          >
            <div className="flex overflow-hidden border-2 border-foreground">
              <input
                type="search"
                placeholder={t("nav.searchDesktop")}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-white px-4 py-2.5 text-sm outline-none placeholder:text-zinc-400"
              />
              <button
                type="submit"
                className="bg-foreground px-5 text-sm font-bold text-white hover:bg-zinc-800"
              >
                {t("common.search")}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          <aside className="w-full shrink-0 lg:w-56">
            <div className="sticky top-[var(--site-header-h)] space-y-6 border-2 border-foreground bg-white p-5 shadow-sm">
              <div>
                <p className="mb-3 text-xs font-bold tracking-widest text-foreground uppercase">
                  {t("shop.filterCategory")}
                </p>
                <ul className="space-y-1">
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveCategory("all")}
                      className={`w-full px-3 py-2 text-left text-sm font-medium transition-colors ${
                        activeCategory === "all"
                          ? "bg-brand font-bold text-white"
                          : "text-muted hover:bg-zinc-100 hover:text-foreground"
                      }`}
                    >
                      {t("shop.filterAll", { count: products.length })}
                    </button>
                  </li>
                  {categories.map((cat) => {
                    const count = products.filter((p) => p.category === cat).length;
                    return (
                      <li key={cat}>
                        <button
                          type="button"
                          onClick={() => setActiveCategory(cat)}
                          className={`w-full px-3 py-2 text-left text-sm font-medium transition-colors ${
                            activeCategory === cat
                              ? "bg-brand font-bold text-white"
                              : "text-muted hover:bg-zinc-100 hover:text-foreground"
                          }`}
                        >
                          {t(`categories.${cat}`)} ({count})
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="border-t border-border pt-5">
                <p className="mb-3 text-xs font-bold tracking-widest text-foreground uppercase">
                  {t("shop.filterBrand")}
                </p>
                <ul className="max-h-48 space-y-1 overflow-y-auto">
                  <li>
                    <button
                      type="button"
                      onClick={() => setActiveBrand("all")}
                      className={`w-full px-2 py-1.5 text-left text-sm ${
                        activeBrand === "all"
                          ? "bg-brand-light font-semibold text-brand"
                          : "text-muted hover:text-foreground"
                      }`}
                    >
                      {t("shop.filterAllBrands")}
                    </button>
                  </li>
                  {brands.map((brand) => (
                    <li key={brand}>
                      <button
                        type="button"
                        onClick={() => setActiveBrand(brand)}
                        className={`w-full px-2 py-1.5 text-left text-sm ${
                          activeBrand === brand
                            ? "bg-brand-light font-semibold text-brand"
                            : "text-muted hover:text-foreground"
                        }`}
                      >
                        {brand}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <div className="flex items-center gap-2">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                  className="border border-border bg-surface px-3 py-2.5 text-sm outline-none"
                >
                  <option value="popular">{t("shop.sortPopular")}</option>
                  <option value="price-asc">{t("shop.sortPriceAsc")}</option>
                  <option value="price-desc">{t("shop.sortPriceDesc")}</option>
                </select>
                <div className="flex border border-border">
                  <button
                    type="button"
                    onClick={() => setLayout("grid")}
                    className={`px-3 py-2.5 text-xs font-bold ${
                      layout === "grid" ? "bg-foreground text-white" : "bg-surface"
                    }`}
                  >
                    {t("shop.layoutGrid")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayout("list")}
                    className={`px-3 py-2.5 text-xs font-bold ${
                      layout === "list" ? "bg-foreground text-white" : "bg-surface"
                    }`}
                  >
                    {t("shop.layoutList")}
                  </button>
                </div>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="border border-border bg-surface py-20 text-center">
                <p className="font-display text-2xl font-bold text-muted">
                  {t("shop.emptyTitle")}
                </p>
                <p className="mt-2 text-sm text-muted">{t("shop.emptyHint")}</p>
              </div>
            ) : (
              <div
                className={
                  layout === "grid"
                    ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                    : "flex flex-col gap-3"
                }
              >
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} layout={layout} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

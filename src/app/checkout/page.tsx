"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { useLocale } from "@/context/locale-context";
import { formatRupiah } from "@/lib/data/products";
import { CitySelect } from "@/components/checkout/CitySelect";
import { ProvinceSelect } from "@/components/checkout/ProvinceSelect";
import { ShippingSelector } from "@/components/checkout/ShippingSelector";
import { getCityByCode, getFirstCityInProvince } from "@/lib/data/cities";
import {
  formatFullAddress,
  getShippingOptions,
  type CourierId,
  type SelectedShipping,
} from "@/lib/data/shipping";
import type { PaymentMethodSetting, PromoSetting } from "@/lib/settings/types";

const DEFAULT_CITY_CODE = "34.71"; // Kota Yogyakarta
const DEFAULT_PROVINCE_CODE = "34"; // DI Yogyakarta

interface PublicSettings {
  paymentMethods: PaymentMethodSetting[];
  enabledCourierIds: CourierId[];
  activePromos: PromoSetting[];
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { t } = useLocale();
  const { items, subtotal, itemCount, updateQuantity, removeItem, clearCart } =
    useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [provinceCode, setProvinceCode] = useState(DEFAULT_PROVINCE_CODE);
  const [cityCode, setCityCode] = useState(DEFAULT_CITY_CODE);
  const [shippingId, setShippingId] = useState("");
  const [selectedShipping, setSelectedShipping] = useState<SelectedShipping | null>(
    null,
  );
  const [method, setMethod] = useState("qris");
  const [shopSettings, setShopSettings] = useState<PublicSettings | null>(null);
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<PromoSetting | null>(null);
  const [promoError, setPromoError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?next=/checkout");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setPhone(user.phone.replace(/^62/, "0"));
  }, [user]);

  useEffect(() => {
    fetch("/api/settings/public")
      .then((res) => res.json())
      .then((data: PublicSettings) => {
        setShopSettings(data);
        if (data.paymentMethods[0]) {
          setMethod(data.paymentMethods[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const city = useMemo(() => getCityByCode(cityCode), [cityCode]);

  const shippingOptions = useMemo(() => {
    if (!city) return [];
    return getShippingOptions(
      city.province_code,
      itemCount,
      subtotal,
      shopSettings?.enabledCourierIds,
    );
  }, [city, itemCount, subtotal, shopSettings?.enabledCourierIds]);

  useEffect(() => {
    if (!city) return;
    const available = shippingOptions.filter((o) => o.available);
    const pick = available[0];
    if (pick) {
      setShippingId(pick.id);
      setSelectedShipping({
        courierId: pick.courierId,
        serviceId: pick.id,
        courierName: pick.courierName,
        serviceName: pick.serviceName,
        estimate: pick.estimate,
        price: pick.price,
      });
    } else {
      setShippingId("");
      setSelectedShipping(null);
    }
  }, [city?.code, shippingOptions]);

  const shippingCost = selectedShipping?.price ?? 0;
  const promoDiscount = useMemo(() => {
    if (!appliedPromo) return 0;
    const discount =
      appliedPromo.discountType === "percent"
        ? Math.round((subtotal * appliedPromo.discountValue) / 100)
        : appliedPromo.discountValue;
    return Math.min(discount, subtotal);
  }, [appliedPromo, subtotal]);
  const total = subtotal + shippingCost - promoDiscount;

  function applyPromo() {
    setPromoError("");
    const normalized = promoCode.trim().toUpperCase();
    if (!normalized || !shopSettings) {
      setAppliedPromo(null);
      return;
    }
    const promo = shopSettings.activePromos.find(
      (p) => p.code.toUpperCase() === normalized,
    );
    if (!promo) {
      setAppliedPromo(null);
      setPromoError("Kode promo tidak valid atau sudah berakhir");
      return;
    }
    if (subtotal < promo.minPurchase) {
      setAppliedPromo(null);
      setPromoError(
        `Minimal belanja ${formatRupiah(promo.minPurchase)} untuk promo ini`,
      );
      return;
    }
    setAppliedPromo(promo);
  }

  const paymentMethods = shopSettings?.paymentMethods ?? [];

  async function handleCheckout() {
    if (!name.trim() || !phone.trim() || !addressLine1.trim()) {
      setError(t("checkout.errRecipient"));
      return;
    }
    if (!city) {
      setError(t("checkout.errCity"));
      return;
    }
    if (!selectedShipping) {
      setError(t("checkout.errShipping"));
      return;
    }
    if (items.length === 0) {
      setError(t("checkout.errEmpty"));
      return;
    }
    if (total < 500) {
      setError(t("checkout.errMin"));
      return;
    }

    setLoading(true);
    setError("");

    const fullAddress = formatFullAddress({
      addressLine1,
      addressLine2,
      cityName: city.name,
    });

    try {
      const res = await fetch("/api/payment/pakasir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          amount: total,
          customer: {
            name,
            phone,
            addressLine1,
            addressLine2,
            cityCode: city.code,
            cityName: city.name,
            provinceCode: city.province_code,
            fullAddress,
          },
          shipping: selectedShipping,
          promoCode: appliedPromo?.code,
          items: items.map((i) => ({
            id: i.product.id,
            name: i.product.name,
            quantity: i.quantity,
            price: i.product.price,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("checkout.errPayment"));

      if (data.payment_url) {
        clearCart();
        window.location.href = data.payment_url;
        return;
      }

      throw new Error(t("checkout.errInvalid"));
    } catch (err) {
      setError(err instanceof Error ? err.message : t("checkout.errGeneric"));
    } finally {
      setLoading(false);
    }
  }

  if (authLoading || !user) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
        <p className="text-sm text-muted">Memuat...</p>
        <p className="mt-2 text-xs text-muted">
          Checkout memerlukan login.{" "}
          <Link href="/login?next=/checkout" className="text-brand hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
        <p className="font-display text-4xl font-bold text-muted">{t("checkout.emptyTitle")}</p>
        <p className="mt-3 text-sm text-muted">{t("checkout.emptyDesc")}</p>
        <Link
          href="/shop"
          className="mt-8 bg-brand px-8 py-4 text-sm font-bold tracking-wide text-white uppercase hover:bg-brand-dark"
        >
          {t("checkout.emptyCta")}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="border-b border-border bg-surface py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-bold uppercase">{t("checkout.title")}</h1>
          <p className="mt-2 text-sm text-muted">{t("checkout.subtitle")}</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-3">
            <section className="border border-border bg-surface p-6">
              <h2 className="text-xs font-bold tracking-widest text-brand uppercase">
                {t("checkout.recipient")}
              </h2>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold tracking-wider text-muted uppercase">
                    {t("checkout.name")}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold tracking-wider text-muted uppercase">
                    {t("checkout.phone")}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t("checkout.phonePlaceholder")}
                    className="w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold tracking-wider text-muted uppercase">
                    {t("checkout.address1")}
                  </label>
                  <input
                    type="text"
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    placeholder={t("checkout.address1Placeholder")}
                    className="w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold tracking-wider text-muted uppercase">
                    {t("checkout.address2")}
                  </label>
                  <input
                    type="text"
                    value={addressLine2}
                    onChange={(e) => setAddressLine2(e.target.value)}
                    placeholder={t("checkout.address2Placeholder")}
                    className="w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
                  />
                </div>
                <ProvinceSelect
                  value={provinceCode}
                  onChange={(p) => {
                    setProvinceCode(p.code);
                    const first = getFirstCityInProvince(p.code);
                    if (first) setCityCode(first.code);
                  }}
                  required
                />
                <CitySelect
                  provinceCode={provinceCode}
                  value={cityCode}
                  onChange={(c) => setCityCode(c.code)}
                  required
                />
              </div>
            </section>

            {city && (
              <section className="border border-border bg-surface p-6">
                <ShippingSelector
                  provinceCode={city.province_code}
                  itemCount={itemCount}
                  subtotal={subtotal}
                  selectedId={shippingId}
                  enabledCourierIds={shopSettings?.enabledCourierIds}
                  onSelect={(s) => {
                    setShippingId(s.serviceId);
                    setSelectedShipping(s);
                  }}
                />
              </section>
            )}

            {shopSettings && shopSettings.activePromos.length > 0 && (
              <section className="border border-border bg-surface p-6">
                <h2 className="text-xs font-bold tracking-widest text-brand uppercase">
                  Kode Promo
                </h2>
                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="Masukkan kode promo"
                    className="flex-1 border border-border px-4 py-3 text-sm uppercase outline-none focus:border-brand"
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    className="border border-brand bg-brand-light px-4 py-3 text-xs font-bold text-brand-purple uppercase"
                  >
                    Pakai
                  </button>
                </div>
                {promoError && (
                  <p className="mt-2 text-xs text-brand">{promoError}</p>
                )}
                {appliedPromo && (
                  <p className="mt-2 text-xs text-brand-purple">
                    Promo {appliedPromo.code} aktif — hemat {formatRupiah(promoDiscount)}
                  </p>
                )}
              </section>
            )}

            {paymentMethods.length > 0 && (
            <section className="border border-border bg-surface p-6">
              <h2 className="text-xs font-bold tracking-widest text-brand uppercase">
                {t("checkout.paymentTitle")}
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {paymentMethods.map((pm) => (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setMethod(pm.id)}
                    className={`border p-4 text-left transition ${
                      method === pm.id
                        ? "border-brand bg-brand-light"
                        : "border-border hover:border-zinc-400"
                    }`}
                  >
                    <p className="text-sm font-semibold">{pm.label}</p>
                    <p className="mt-1 text-xs text-muted">{pm.desc}</p>
                  </button>
                ))}
              </div>
              <p className="mt-4 text-xs text-muted">
                {t("common.poweredBy")}{" "}
                <a
                  href="https://pakasir.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-brand hover:underline"
                >
                  Pakasir
                </a>
              </p>
            </section>
            )}
          </div>

          <div className="lg:col-span-2">
            <div className="sticky top-[var(--site-header-h)] border-2 border-foreground bg-white p-6 shadow-sm">
              <h2 className="text-xs font-bold tracking-widest text-muted uppercase">
                {t("checkout.summary")}
              </h2>

              <ul className="mt-4 space-y-4">
                {items.map((item) => (
                  <li
                    key={item.product.id}
                    className="flex gap-3 border-b border-border pb-4"
                  >
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden bg-zinc-100">
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-muted">
                        {formatRupiah(item.product.price)}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity - 1)
                          }
                          className="h-6 w-6 border border-border text-xs"
                        >
                          −
                        </button>
                        <span className="text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.product.id, item.quantity + 1)
                          }
                          className="h-6 w-6 border border-border text-xs"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(item.product.id)}
                          className="ml-auto text-xs text-brand hover:underline"
                        >
                          {t("checkout.remove")}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {selectedShipping && city && (
                <div className="mt-4 border border-border bg-background p-3 text-xs">
                  <p className="font-semibold text-foreground">{t("checkout.shippingSummary")}</p>
                  <p className="mt-1 text-muted">
                    {selectedShipping.courierName} — {selectedShipping.serviceName}
                  </p>
                  <p className="text-muted">{t("checkout.shippingTo", { city: city.name })}</p>
                  <p className="text-muted">
                    {t("checkout.shippingEst", { estimate: selectedShipping.estimate })}
                  </p>
                </div>
              )}

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-muted">
                  <span>{t("common.subtotal")}</span>
                  <span>{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>{t("checkout.ongkir")}</span>
                  <span>
                    {shippingCost === 0
                      ? t("common.free")
                      : formatRupiah(shippingCost)}
                  </span>
                </div>
                {subtotal >= 500000 && city?.province_code === "34" && (
                  <p className="text-[10px] text-brand">{t("checkout.freeJogja")}</p>
                )}
                {promoDiscount > 0 && (
                  <div className="flex justify-between text-brand-purple">
                    <span>Diskon promo</span>
                    <span>-{formatRupiah(promoDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-border pt-3 font-display text-xl font-bold text-brand">
                  <span>{t("common.total")}</span>
                  <span>{formatRupiah(total)}</span>
                </div>
              </div>

              {error && <p className="mt-4 text-xs text-brand">{error}</p>}

              <button
                type="button"
                onClick={handleCheckout}
                disabled={loading || !selectedShipping}
                className="mt-6 w-full bg-brand py-4 text-sm font-bold tracking-widest text-white uppercase hover:bg-brand-dark disabled:opacity-50"
              >
                {loading ? t("checkout.processing") : t("checkout.pay")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

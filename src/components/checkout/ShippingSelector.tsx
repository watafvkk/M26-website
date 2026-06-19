"use client";

import {
  courierBrands,
  getShippingOptions,
  type CourierId,
  type SelectedShipping,
  type ShippingOption,
} from "@/lib/data/shipping";
import { formatRupiah } from "@/lib/data/products";
import { useLocale } from "@/context/locale-context";

interface ShippingSelectorProps {
  provinceCode: string;
  itemCount: number;
  subtotal: number;
  selectedId: string;
  enabledCourierIds?: CourierId[];
  onSelect: (shipping: SelectedShipping) => void;
}

export function ShippingSelector({
  provinceCode,
  itemCount,
  subtotal,
  selectedId,
  enabledCourierIds,
  onSelect,
}: ShippingSelectorProps) {
  const { t } = useLocale();
  const options = getShippingOptions(
    provinceCode,
    itemCount,
    subtotal,
    enabledCourierIds,
  );
  const available = options.filter((o) => o.available);
  const unavailable = options.filter((o) => !o.available);

  function handleSelect(option: ShippingOption) {
    onSelect({
      courierId: option.courierId,
      serviceId: option.id,
      courierName: option.courierName,
      serviceName: option.serviceName,
      estimate: option.estimate,
      price: option.price,
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xs font-bold tracking-widest text-brand uppercase">
          {t("checkout.shippingTitle")}
        </h2>
        <p className="mt-1 text-xs text-muted">{t("checkout.shippingSubtitle")}</p>
      </div>

      <div className="space-y-2">
        {available.map((option) => {
          const brand = courierBrands[option.courierId];
          const isSelected = selectedId === option.id;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => handleSelect(option)}
              className={`flex w-full items-center gap-4 border p-4 text-left transition ${
                isSelected
                  ? "border-brand bg-brand-light ring-1 ring-brand"
                  : "border-border hover:border-zinc-400"
              }`}
            >
              <div
                className="flex h-10 w-14 shrink-0 items-center justify-center text-xs font-bold text-white"
                style={{ backgroundColor: brand.color }}
              >
                {brand.label}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{option.serviceName}</p>
                <p className="text-xs text-muted">
                  {t("checkout.shippingEstimate", { estimate: option.estimate })}
                </p>
              </div>
              <p className="shrink-0 font-display text-lg font-bold text-brand">
                {option.price === 0 ? t("common.free") : formatRupiah(option.price)}
              </p>
            </button>
          );
        })}
      </div>

      {unavailable.length > 0 && (
        <div className="border border-dashed border-border bg-background p-4">
          <p className="text-[10px] font-bold tracking-widest text-muted uppercase">
            {t("checkout.shippingUnavailable")}
          </p>
          <ul className="mt-2 space-y-1">
            {unavailable.map((option) => (
              <li key={option.id} className="text-xs text-muted">
                <span className="font-medium">{option.courierName}</span>{" "}
                {option.serviceName} — {option.unavailableReason}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

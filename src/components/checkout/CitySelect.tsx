"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  getCityByCode,
  getCitiesByProvince,
  searchCities,
  type City,
} from "@/lib/data/cities";
import { useLocale } from "@/context/locale-context";

interface CitySelectProps {
  provinceCode: string;
  value: string;
  onChange: (city: City) => void;
  required?: boolean;
  disabled?: boolean;
}

export function CitySelect({
  provinceCode,
  value,
  onChange,
  required,
  disabled,
}: CitySelectProps) {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(() => getCityByCode(value), [value]);
  const provinceCities = useMemo(
    () => getCitiesByProvince(provinceCode),
    [provinceCode],
  );

  useEffect(() => {
    if (selected) setQuery(selected.name);
  }, [selected]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        if (selected) setQuery(selected.name);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selected]);

  const results = useMemo(() => {
    if (!open || !provinceCode) return [];
    if (!query.trim()) return provinceCities.slice(0, 40);
    return searchCities(provinceCode, query, 40);
  }, [query, open, provinceCode, provinceCities]);

  function pickCity(city: City) {
    onChange(city);
    setQuery(city.name);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1 block text-xs font-semibold tracking-wider text-muted uppercase">
        {t("checkout.city")} {required && <span className="text-brand">*</span>}
      </label>
      <input
        type="text"
        value={query}
        disabled={disabled || !provinceCode}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder={
          provinceCode
            ? t("checkout.cityPlaceholder")
            : t("checkout.cityNoProvince")
        }
        className="w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-muted"
        autoComplete="off"
      />
      {open && provinceCode && (
        <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto border border-border bg-white shadow-lg">
          {results.length === 0 ? (
            <li className="px-4 py-3 text-sm text-muted">{t("checkout.cityNotFound")}</li>
          ) : (
            results.map((city) => (
              <li key={city.code}>
                <button
                  type="button"
                  onClick={() => pickCity(city)}
                  className={`w-full px-4 py-2.5 text-left text-sm hover:bg-brand-light ${
                    value === city.code ? "bg-brand-light font-semibold text-brand" : ""
                  }`}
                >
                  {city.name}
                </button>
              </li>
            ))
          )}
          {!query.trim() && (
            <li className="border-t border-border px-4 py-2 text-[10px] text-muted">
              {t("checkout.cityCount", { count: provinceCities.length })}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

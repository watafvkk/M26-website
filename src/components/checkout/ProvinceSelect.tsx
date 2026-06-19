"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  getProvinceByCode,
  indonesianProvinces,
  searchProvinces,
  type Province,
} from "@/lib/data/cities";
import { useLocale } from "@/context/locale-context";

interface ProvinceSelectProps {
  value: string;
  onChange: (province: Province) => void;
  required?: boolean;
}

export function ProvinceSelect({
  value,
  onChange,
  required,
}: ProvinceSelectProps) {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(() => getProvinceByCode(value), [value]);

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
    if (!open) return [];
    return searchProvinces(query);
  }, [query, open]);

  function pickProvince(province: Province) {
    onChange(province);
    setQuery(province.name);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1 block text-xs font-semibold tracking-wider text-muted uppercase">
        {t("checkout.province")} {required && <span className="text-brand">*</span>}
      </label>
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder={t("checkout.provincePlaceholder")}
        className="w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
        autoComplete="off"
      />
      {open && (
        <ul className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto border border-border bg-white shadow-lg">
          {results.length === 0 ? (
            <li className="px-4 py-3 text-sm text-muted">
              {t("checkout.provinceNotFound")}
            </li>
          ) : (
            results.map((province) => (
              <li key={province.code}>
                <button
                  type="button"
                  onClick={() => pickProvince(province)}
                  className={`w-full px-4 py-2.5 text-left text-sm hover:bg-brand-light ${
                    value === province.code
                      ? "bg-brand-light font-semibold text-brand"
                      : ""
                  }`}
                >
                  {province.name}
                </button>
              </li>
            ))
          )}
          {!query.trim() && (
            <li className="border-t border-border px-4 py-2 text-[10px] text-muted">
              {t("checkout.provinceCount", { count: indonesianProvinces.length })}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

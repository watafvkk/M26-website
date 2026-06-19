"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "@/context/locale-context";
import { useSiteBranding } from "@/context/site-branding-context";

function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.297.514-.427.786-.427.18 0 .378.092.58.269.194.199.446.487.446.487s.167.278.385.417c.218.14.385.112.385.112l1.452-.431c.297-.099.644-.223 1.005-.364.362-.142.786-.218 1.218-.218.432 0 .856.076 1.218.218.362.141.708.265 1.005.364l1.452.431s.167.028.385-.112c.218-.139.385-.417.385-.417s.252-.288.446-.487c.202-.177.4-.269.58-.269.312 0 .574.14.786.427.261.347 2.135 2.838 2.135 5.414 0 2.576-1.832 4.366-1.832 4.366-.48.498-1.049.623-1.396.623-.347 0-.917-.125-.99-.008-.297-.007-.478.047-.644.347-.166.394-.563 1.296-1.653 2.059-1.135 1.012-2.093 1.325-2.39 1.475-.297.148-.471.124-.644-.075-.173-.198-.743-.867-.94-1.164-.199-.298-.373-.249-.67-.15-.273.099-1.733.818-2.03.967-.297.149-.363.248-.66.397z" />
      <path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.75.75 0 0 0 .917.917l4.458-1.495A11.945 11.945 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.818 9.818 0 0 1-5.006-1.372l-.358-.213-2.645.887.887-2.577-.233-.375A9.818 9.818 0 1 1 12 21.818z" />
    </svg>
  );
}

const hiddenPaths = ["/checkout", "/payment/success"];

export function BookingFab() {
  const pathname = usePathname();
  const { t } = useLocale();
  const { contact } = useSiteBranding();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const href = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(t("fab.whatsappMessage"))}`;

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  if (hiddenPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      className="booking-fab fixed right-4 bottom-4 z-[90] sm:right-6 sm:bottom-6"
    >
      <div className="flex items-center justify-end gap-3">
        {open && (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="booking-fab-contact text-xs font-bold tracking-wider text-foreground uppercase"
            onClick={() => setOpen(false)}
          >
            {t("fab.contact")}
          </a>
        )}

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? t("fab.close") : t("fab.open")}
          className={`booking-fab-circle relative flex h-14 w-14 shrink-0 items-center justify-center bg-[#25D366] text-white shadow-lg transition-transform ${
            open ? "scale-95" : ""
          }`}
        >
          <WhatsAppIcon />
          {!open && (
            <span className="booking-fab-ring absolute inset-0 rounded-full" aria-hidden />
          )}
        </button>
      </div>
    </div>
  );
}

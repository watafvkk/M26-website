"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale } from "@/context/locale-context";
import { isNavLinkActive, mainNavLinks } from "@/lib/data/navigation";

export function MainNav() {
  const pathname = usePathname();
  const { t } = useLocale();
  const [hash, setHash] = useState("");

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash.replace("#", ""));

    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  return (
    <nav
      className="site-header-category hidden lg:block"
      aria-label={t("nav.mainNav")}
    >
      <div className="mx-auto flex h-full max-w-7xl items-stretch px-4 sm:px-6 lg:px-8">
        <div className="flex flex-1 items-stretch justify-center gap-1">
          {mainNavLinks.map((link) => {
            const active = isNavLinkActive(link, pathname, hash);
            return (
              <Link
                key={link.id}
                href={link.href}
                className={`flex items-center px-5 text-xs font-bold tracking-wider uppercase transition-all ${
                  active
                    ? "nav-link-active text-brand"
                    : "text-zinc-400 hover:bg-[#2a2a2a] hover:text-white"
                }`}
              >
                {t(link.labelKey)}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

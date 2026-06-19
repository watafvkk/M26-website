"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CartBadgeLink } from "@/components/cart/CartBadgeLink";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { UserAuthMenu } from "@/components/layout/UserAuthMenu";
import { useLocale } from "@/context/locale-context";
import { MainNav } from "./MainNav";

function MainNavFallback() {
  return <div className="site-header-category hidden lg:block" />;
}

export function Navbar() {
  const pathname = usePathname();
  const { t } = useLocale();
  const [hash, setHash] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash.replace("#", ""));

    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (hash) setMobileOpen(false);
  }, [hash]);

  useEffect(() => {
    if (!mobileOpen) return;
    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (menuPanelRef.current?.contains(target)) return;
      setMobileOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [mobileOpen]);

  const closeMobileMenu = () => setMobileOpen(false);
  const showCart =
    pathname === "/shop" ||
    pathname.startsWith("/shop/") ||
    pathname === "/cart" ||
    pathname === "/checkout";

  return (
    <header className="site-header">
      <div className="racing-stripe-bar" aria-hidden />
      <div className="site-header-main border-b border-border">
        <div className="mx-auto flex h-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-10 w-10 items-center justify-center border border-border bg-white lg:hidden"
            aria-label={t("nav.menu")}
            aria-expanded={mobileOpen}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <BrandLogo size="lg" showName showTagline />

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher className="hidden sm:block" />
            <UserAuthMenu />
            {showCart && <CartBadgeLink />}
          </div>
        </div>
      </div>

      <Suspense fallback={<MainNavFallback />}>
        <MainNav />
      </Suspense>

      {mobileOpen && (
        <div className="relative z-50 lg:hidden">
          <div
            className="fixed inset-0 z-40 bg-black/30"
            aria-hidden
            onClick={closeMobileMenu}
          />
          <div
            ref={menuPanelRef}
            className="relative z-50 border-b border-border bg-white px-4 py-4 shadow-lg"
          >
            <nav className="flex min-h-[12rem] flex-col">
              <UserAuthMenu
                variant="mobile"
                mobileSection="account"
                onNavigate={closeMobileMenu}
              />

              {showCart && (
                <div className="mt-2 border-t border-border pt-3">
                  <CartBadgeLink onNavigate={closeMobileMenu} />
                </div>
              )}

              <div className="my-3 flex justify-end">
                <LanguageSwitcher />
              </div>

              <div className="mt-auto border-t border-border pt-3">
                <UserAuthMenu
                  variant="mobile"
                  mobileSection="logout"
                  onNavigate={closeMobileMenu}
                />
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}

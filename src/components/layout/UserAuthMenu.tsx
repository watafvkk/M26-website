"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { useLocale } from "@/context/locale-context";

function UserIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
      />
    </svg>
  );
}

function loginHref(pathname: string) {
  const next = pathname === "/login" ? "/" : pathname;
  return `/login?next=${encodeURIComponent(next)}`;
}

export function UserAuthMenu({
  variant = "header",
  mobileSection,
  onNavigate,
}: {
  variant?: "header" | "mobile";
  mobileSection?: "account" | "logout";
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLocale();
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function handleLogout() {
    setOpen(false);
    onNavigate?.();
    await logout();
    router.push("/");
    router.refresh();
  }

  if (loading) {
    if (variant === "mobile") return null;
    return <span className="inline-block h-10 w-20 animate-pulse bg-zinc-200" aria-hidden />;
  }

  if (variant === "mobile" && mobileSection === "logout") {
    if (!user) return null;
    return (
      <button
        type="button"
        onClick={() => void handleLogout()}
        className="block w-full px-3 py-2.5 text-left text-sm font-bold tracking-wide text-brand uppercase hover:bg-zinc-100"
      >
        {t("auth.logout")}
      </button>
    );
  }

  if (variant === "mobile" && mobileSection === "account") {
    if (!user) {
      return (
        <div className="space-y-1 pb-3">
          <p className="px-3 text-[10px] font-bold tracking-widest text-muted uppercase">
            {t("auth.myAccount")}
          </p>
          <Link
            href={loginHref(pathname)}
            onClick={onNavigate}
            className="flex items-center gap-2 bg-brand px-3 py-2.5 text-sm font-bold tracking-wide text-white uppercase"
          >
            <UserIcon />
            {t("auth.login")}
          </Link>
        </div>
      );
    }

    const initial = user.name.trim().charAt(0).toUpperCase() || "U";

    return (
      <div className="space-y-1 pb-3">
        <p className="px-3 text-[10px] font-bold tracking-widest text-muted uppercase">
          {t("auth.myAccount")}
        </p>
        <div className="flex items-center gap-3 px-3 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-brand text-sm font-bold text-white">
            {initial}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.phone}</p>
          </div>
        </div>
        <Link
          href="/account"
          onClick={onNavigate}
          className="block px-3 py-2 text-sm font-bold tracking-wide text-foreground uppercase hover:bg-zinc-100"
        >
          {t("auth.myOrders")}
        </Link>
        <Link
          href="/checkout"
          onClick={onNavigate}
          className="block px-3 py-2 text-sm font-bold tracking-wide text-foreground uppercase hover:bg-zinc-100"
        >
          {t("auth.checkout")}
        </Link>
        <Link
          href="/"
          onClick={onNavigate}
          className="block px-3 py-2 text-sm font-bold tracking-wide text-foreground uppercase hover:bg-zinc-100"
        >
          Beranda
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <Link
        href={loginHref(pathname)}
        className="inline-flex items-center gap-2 border border-border bg-white px-3 py-2 text-[10px] font-bold tracking-wider text-foreground uppercase transition hover:border-brand hover:text-brand"
        aria-current={pathname === "/login" ? "page" : undefined}
      >
        <UserIcon className="h-3.5 w-3.5" />
        {t("auth.login")}
      </Link>
    );
  }

  const initial = user.name.trim().charAt(0).toUpperCase() || "U";

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 border border-border bg-white px-2.5 py-2 text-[10px] font-bold tracking-wider text-foreground uppercase transition hover:border-brand sm:px-3"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="flex h-6 w-6 items-center justify-center bg-brand text-[11px] font-bold text-white">
          {initial}
        </span>
        <span className="hidden max-w-[88px] truncate sm:inline">{user.name.split(" ")[0]}</span>
        <svg
          className={`h-3 w-3 transition ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-56 border border-border bg-white shadow-lg"
        >
          <div className="border-b border-border px-4 py-3">
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.phone}</p>
          </div>
          <div className="py-1">
            <Link
              href="/account"
              role="menuitem"
              className="block px-4 py-2.5 text-xs font-bold tracking-wide text-foreground uppercase hover:bg-zinc-50"
            >
              {t("auth.myOrders")}
            </Link>
            <Link
              href="/shop"
              role="menuitem"
              className="block px-4 py-2.5 text-xs font-bold tracking-wide text-foreground uppercase hover:bg-zinc-50"
            >
              {t("auth.shop")}
            </Link>
            <Link
              href="/checkout"
              role="menuitem"
              className="block px-4 py-2.5 text-xs font-bold tracking-wide text-foreground uppercase hover:bg-zinc-50"
            >
              {t("auth.checkout")}
            </Link>
          </div>
          <div className="border-t border-border py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => void handleLogout()}
              className="block w-full px-4 py-2.5 text-left text-xs font-bold tracking-wide text-brand uppercase hover:bg-zinc-50"
            >
              {t("auth.logout")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAdminAuth } from "@/context/admin-auth-context";

const links = [
  { href: "/admin", label: "Dashboard", icon: "▦" },
  { href: "/admin/orders", label: "Pesanan", icon: "☰" },
  { href: "/admin/returns", label: "Pengembalian", icon: "↩" },
  { href: "/admin/products", label: "Produk", icon: "◫" },
  { href: "/admin/gallery", label: "Gallery", icon: "▣" },
  { href: "/admin/reports", label: "Laporan", icon: "📊" },
  { href: "/admin/settings", label: "Pengaturan Toko", icon: "⚙" },
];

const ownerLinks = [
  { href: "/admin/branding", label: "Branding Website", icon: "✎" },
  { href: "/admin/staff", label: "Pegawai", icon: "👤" },
];

function navLinkClass(active: boolean) {
  return `flex w-full items-center gap-3 px-3 py-2.5 text-sm font-medium transition hover:bg-white/10 hover:text-white ${
    active ? "bg-white/10 text-white" : "text-zinc-300"
  }`;
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { staff, logout } = useAdminAuth();

  return (
    <>
      <div className="border-b border-white/10 px-5 py-6">
        <Link href="/admin" className="block" onClick={onNavigate}>
          <p className="font-display text-lg font-bold tracking-wide uppercase">
            M26 Admin
          </p>
          <p className="mt-0.5 text-[10px] tracking-widest text-brand uppercase">
            Store Management
          </p>
        </Link>
        {staff && (
          <div className="mt-4 border-t border-white/10 pt-3">
            <p className="truncate text-sm font-medium">{staff.name}</p>
            <p className="truncate text-[10px] text-zinc-400">{staff.email}</p>
            <p className="mt-1 text-[10px] uppercase tracking-widest text-brand">
              {staff.role}
            </p>
          </div>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={navLinkClass(
              pathname === link.href || pathname.startsWith(`${link.href}/`),
            )}
          >
            <span className="text-brand">{link.icon}</span>
            {link.label}
          </Link>
        ))}

        {staff?.role === "owner" &&
          ownerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              className={navLinkClass(
                pathname === link.href || pathname.startsWith(`${link.href}/`),
              )}
            >
              <span className="text-brand">{link.icon}</span>
              {link.label}
            </Link>
          ))}

        <Link href="/" className={navLinkClass(false)} onClick={onNavigate}>
          <span className="text-brand">←</span>
          Kembali ke website
        </Link>

        <button
          type="button"
          onClick={() => void logout()}
          className={navLinkClass(false)}
        >
          <span className="text-brand">⎋</span>
          Keluar
        </button>
      </nav>
    </>
  );
}

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [title]);

  useEffect(() => {
    if (!mobileOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen bg-[#ece9f3]">
      <aside className="admin-sidebar hidden w-60 shrink-0 flex-col border-r border-brand-purple/20 bg-gradient-nav text-white lg:flex">
        <SidebarNav />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Tutup menu"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="admin-sidebar relative flex h-full w-[min(18rem,85vw)] flex-col bg-gradient-nav text-white shadow-xl">
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-border bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center border border-border lg:hidden"
                aria-label="Buka menu admin"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
              <div className="min-w-0">
                <h1 className="font-display text-xl font-bold uppercase tracking-wide sm:text-2xl">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-1 text-sm text-muted">{subtitle}</p>
                )}
              </div>
            </div>
            {actions}
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

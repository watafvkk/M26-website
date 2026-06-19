"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { PublicStaff } from "@/lib/types/staff";

interface AdminAuthContextValue {
  staff: PublicStaff | null;
  loading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";
  const [staff, setStaff] = useState<PublicStaff | null>(null);
  const [loading, setLoading] = useState(!isLoginPage);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/auth/me");
      if (res.ok) {
        const data = await res.json();
        setStaff(data.staff ?? null);
      } else {
        setStaff(null);
      }
    } catch {
      setStaff(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isLoginPage) {
      setLoading(false);
      return;
    }
    void refresh();
  }, [isLoginPage, refresh, pathname]);

  useEffect(() => {
    if (isLoginPage || loading) return;
    if (!staff) {
      router.replace(`/admin/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    const ownerOnlyPaths = ["/admin/staff", "/admin/branding"];
    if (
      staff.role !== "owner" &&
      ownerOnlyPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`))
    ) {
      router.replace("/admin");
    }
  }, [isLoginPage, loading, staff, router, pathname]);

  const logout = useCallback(async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setStaff(null);
    router.push("/admin/login");
    router.refresh();
  }, [router]);

  const value = useMemo(
    () => ({ staff, loading, refresh, logout }),
    [staff, loading, refresh, logout],
  );

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#ece9f3] text-muted">
        Memuat panel admin...
      </div>
    );
  }

  if (!staff) return null;

  return (
    <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider");
  return ctx;
}

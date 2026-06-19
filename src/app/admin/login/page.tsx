"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal login");

      let redirectTo = next;
      if (data.staff?.role !== "owner") {
        const ownerOnlyPaths = ["/admin/staff", "/admin/branding"];
        if (ownerOnlyPaths.some((p) => next === p || next.startsWith(`${p}/`))) {
          redirectTo = "/admin";
        }
      }

      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="border border-border bg-white p-8 shadow-sm">
        <p className="text-xs font-bold tracking-widest text-brand uppercase">M26 Admin</p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase">Login Staff</h1>
        <p className="mt-2 text-sm text-muted">
          Masuk dengan akun pegawai untuk mengelola toko.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block text-sm">
            <span className="text-xs font-semibold text-muted uppercase">Email</span>
            <input
              required
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
            />
          </label>

          <label className="block text-sm">
            <span className="text-xs font-semibold text-muted uppercase">Password</span>
            <input
              required
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
            />
          </label>

          {error && <p className="text-sm text-brand">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand py-4 text-sm font-bold tracking-widest text-white uppercase hover:bg-brand-dark disabled:opacity-50"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          <Link href="/" className="text-brand hover:underline">
            ← Kembali ke website
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#ece9f3] px-4 py-16">
      <Suspense fallback={<div className="text-muted">Memuat...</div>}>
        <AdminLoginForm />
      </Suspense>
    </div>
  );
}

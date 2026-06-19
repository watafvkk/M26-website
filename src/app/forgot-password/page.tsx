"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";

function ForgotPasswordForm() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal reset password");
      setSuccess(true);
      await refresh();
      window.setTimeout(() => router.push("/login"), 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="border border-border bg-white p-8 shadow-sm">
        <p className="text-xs font-bold tracking-widest text-brand uppercase">M26 Shop</p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase">Lupa Password</h1>
        <p className="mt-2 text-sm text-muted">
          Masukkan nomor HP atau email terdaftar, lalu buat password baru.
        </p>

        {success ? (
          <p className="mt-6 rounded border border-brand/20 bg-brand-light px-4 py-3 text-sm text-brand-purple">
            Password berhasil diperbarui. Mengalihkan ke halaman login...
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">
                No. HP atau Email
              </span>
              <input
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="08xxxxxxxxxx atau nama@email.com"
                className="mt-1 w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">Password Baru</span>
              <input
                required
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
              />
            </label>
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">
                Konfirmasi Password
              </span>
              <input
                required
                type="password"
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
              />
            </label>
            {error && <p className="text-sm text-brand">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand py-4 text-sm font-bold tracking-widest text-white uppercase hover:bg-brand-dark disabled:opacity-50"
            >
              {loading ? "Memproses..." : "Reset Password"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-muted">
          <Link href="/login" className="text-brand hover:underline">
            ← Kembali ke login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <div className="pattern-racing-lines bg-background py-16">
      <Suspense fallback={<div className="py-20 text-center text-muted">Memuat...</div>}>
        <ForgotPasswordForm />
      </Suspense>
    </div>
  );
}

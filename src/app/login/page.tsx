"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useAuth } from "@/context/auth-context";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const next = searchParams.get("next") ?? "/";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function switchMode(nextMode: "login" | "register") {
    setMode(nextMode);
    setError("");
    setConfirmPassword("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (mode === "register" && password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok");
      setLoading(false);
      return;
    }

    try {
      const url = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body =
        mode === "login"
          ? { identifier, password }
          : { name, phone, email, password, confirmPassword };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const text = await res.text();
      let data: { error?: string; user?: unknown } = {};
      if (text) {
        try {
          data = JSON.parse(text) as typeof data;
        } catch {
          throw new Error("Respons server tidak valid. Coba lagi.");
        }
      }
      if (!res.ok) throw new Error(data.error || "Gagal");

      await refresh();
      router.push(next);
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
        <p className="text-xs font-bold tracking-widest text-brand uppercase">
          M26 Shop
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold uppercase">
          {mode === "login" ? "Masuk" : "Daftar"}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {mode === "login"
            ? "Login dengan nomor HP atau email untuk checkout dan lacak pesanan."
            : "Buat akun untuk belanja dan pantau pengiriman di Pesanan Saya."}
        </p>

        <div className="mt-6 flex border border-border">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`flex-1 py-2.5 text-xs font-bold uppercase ${
              mode === "login" ? "bg-brand text-white" : "bg-surface text-muted"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`flex-1 py-2.5 text-xs font-bold uppercase ${
              mode === "register" ? "bg-brand text-white" : "bg-surface text-muted"
            }`}
          >
            Daftar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "register" && (
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">Nama Lengkap</span>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
              />
            </label>
          )}

          {mode === "login" ? (
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">
                No. HP atau Email
              </span>
              <input
                required
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="08xxxxxxxxxx atau nama@email.com"
                className="mt-1 w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
              />
            </label>
          ) : (
            <>
              <label className="block text-sm">
                <span className="text-xs font-semibold text-muted uppercase">No. HP</span>
                <input
                  required
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="mt-1 w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
                />
              </label>
              <label className="block text-sm">
                <span className="text-xs font-semibold text-muted uppercase">Email</span>
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="mt-1 w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
                />
              </label>
            </>
          )}

          <label className="block text-sm">
            <span className="text-xs font-semibold text-muted uppercase">Password</span>
            <input
              required
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
            />
          </label>

          {mode === "register" && (
            <label className="block text-sm">
              <span className="text-xs font-semibold text-muted uppercase">
                Konfirmasi Password
              </span>
              <input
                required
                type="password"
                autoComplete="new-password"
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 w-full border border-border px-4 py-3 text-sm outline-none focus:border-brand"
              />
              {confirmPassword && password !== confirmPassword && (
                <span className="mt-1 block text-xs text-brand">
                  Password tidak cocok
                </span>
              )}
            </label>
          )}

          {error && <p className="text-sm text-brand">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand py-4 text-sm font-bold tracking-widest text-white uppercase hover:bg-brand-dark disabled:opacity-50"
          >
            {loading
              ? "Memproses..."
              : mode === "login"
                ? "Masuk"
                : "Daftar & Masuk"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          {mode === "login" && (
            <>
              <Link href="/forgot-password" className="text-brand hover:underline">
                Lupa password?
              </Link>
              {" · "}
            </>
          )}
          <Link href="/" className="text-brand hover:underline">
            ← Kembali ke beranda
          </Link>
          {" · "}
          <Link href="/account" className="text-brand hover:underline">
            Pesanan Saya
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="pattern-racing-lines bg-background py-16">
      <Suspense fallback={<div className="py-20 text-center text-muted">Memuat...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}

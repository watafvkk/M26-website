"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";

export default function AccountProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading, refresh, logout } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login?next=/account/profile");
      return;
    }
    setName(user.name);
    setPhone(user.phone.replace(/^62/, "0"));
    setEmail(user.email ?? "");
  }, [user, authLoading, router]);

  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setError("");
    setFeedback("");
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan");
      await refresh();
      setFeedback("Profil berhasil diperbarui.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Konfirmasi password tidak cocok");
      return;
    }
    setSavingPassword(true);
    setError("");
    setFeedback("");
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "change_password",
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengubah password");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setFeedback("Password berhasil diperbarui.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSavingPassword(false);
    }
  }

  if (authLoading || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-muted">
        Memuat...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/account" className="text-xs font-bold uppercase text-brand hover:underline">
        ← Pesanan Saya
      </Link>
      <h1 className="mt-4 font-display text-3xl font-bold uppercase">Profil Akun</h1>

      {feedback && (
        <p className="mt-4 rounded border border-brand/20 bg-brand-light px-4 py-3 text-sm text-brand-purple">
          {feedback}
        </p>
      )}
      {error && (
        <p className="mt-4 rounded border border-brand/30 bg-brand-light px-4 py-3 text-sm text-brand">
          {error}
        </p>
      )}

      <form
        onSubmit={handleProfileSubmit}
        className="mt-8 space-y-4 border border-border bg-white p-6"
      >
        <h2 className="font-display text-lg font-bold uppercase">Data Diri</h2>
        <label className="block text-sm">
          <span className="text-xs font-semibold text-muted uppercase">Nama</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </label>
        <label className="block text-sm">
          <span className="text-xs font-semibold text-muted uppercase">No. HP</span>
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </label>
        <label className="block text-sm">
          <span className="text-xs font-semibold text-muted uppercase">Email</span>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </label>
        <button
          type="submit"
          disabled={savingProfile}
          className="bg-brand px-6 py-2.5 text-xs font-bold text-white uppercase disabled:opacity-50"
        >
          {savingProfile ? "Menyimpan..." : "Simpan Profil"}
        </button>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="mt-6 space-y-4 border border-border bg-white p-6"
      >
        <h2 className="font-display text-lg font-bold uppercase">Ubah Password</h2>
        <label className="block text-sm">
          <span className="text-xs font-semibold text-muted uppercase">Password Lama</span>
          <input
            required
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </label>
        <label className="block text-sm">
          <span className="text-xs font-semibold text-muted uppercase">Password Baru</span>
          <input
            required
            type="password"
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </label>
        <label className="block text-sm">
          <span className="text-xs font-semibold text-muted uppercase">Konfirmasi Password</span>
          <input
            required
            type="password"
            minLength={6}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </label>
        <button
          type="submit"
          disabled={savingPassword}
          className="bg-brand px-6 py-2.5 text-xs font-bold text-white uppercase disabled:opacity-50"
        >
          {savingPassword ? "Menyimpan..." : "Ubah Password"}
        </button>
      </form>

      <button
        type="button"
        onClick={() => void logout().then(() => router.push("/"))}
        className="mt-6 text-xs font-bold uppercase text-muted hover:text-brand"
      >
        Logout
      </button>
    </div>
  );
}

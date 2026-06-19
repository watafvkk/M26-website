"use client";

import { useEffect, useState } from "react";
import { PromptDialog } from "@/components/ui/PromptDialog";
import { useAdminAuth } from "@/context/admin-auth-context";
import type { PublicStaff, StaffRole } from "@/lib/types/staff";
interface StaffRow extends PublicStaff {
  active: boolean;
  createdAt: string;
}

export function StaffAdminClient() {
  const { staff: currentStaff } = useAdminAuth();
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<StaffRole>("staff");
  const [saving, setSaving] = useState(false);
  const [resetTarget, setResetTarget] = useState<StaffRow | null>(null);

  async function loadStaff() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/staff");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memuat");
      setStaff(data.staff ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadStaff();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback("");
    setError("");
    try {
      const res = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menambah");

      setName("");
      setEmail("");
      setPassword("");
      setRole("staff");
      setFeedback(`Pegawai ${data.staff.name} berhasil ditambahkan.`);
      await loadStaff();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  }

  async function resetPassword(row: StaffRow, password: string) {
    if (password.length < 6) {
      setError("Password minimal 6 karakter");
      return;
    }
    setFeedback("");
    setError("");
    try {
      const res = await fetch(`/api/admin/staff/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal reset password");
      setFeedback(`Password ${row.name} berhasil diperbarui.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    }
  }

  async function toggleActive(row: StaffRow) {
    if (row.id === currentStaff?.id) return;
    setFeedback("");
    try {
      const res = await fetch(`/api/admin/staff/${row.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !row.active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memperbarui");
      setFeedback(`${row.name} ${row.active ? "dinonaktifkan" : "diaktifkan"}.`);
      await loadStaff();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan");
    }
  }

  if (currentStaff?.role !== "owner") {
    return (
      <div className="border border-border bg-white p-8 text-center text-muted">
        Hanya owner yang dapat mengelola akun pegawai.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <p className="rounded border border-brand/20 bg-brand-light px-4 py-3 text-sm text-brand-purple">
          {feedback}
        </p>
      )}
      {error && (
        <p className="rounded border border-brand/30 bg-brand-light px-4 py-3 text-sm text-brand">
          {error}
        </p>
      )}

      <form
        onSubmit={handleCreate}
        className="border border-border bg-white p-6"
      >
        <h2 className="font-display text-lg font-bold uppercase">Tambah Pegawai</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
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
            <span className="text-xs font-semibold text-muted uppercase">Email</span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
          <label className="block text-sm">
            <span className="text-xs font-semibold text-muted uppercase">Password</span>
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
          <label className="block text-sm">
            <span className="text-xs font-semibold text-muted uppercase">Peran</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
              className="mt-1 w-full border border-border px-3 py-2 text-sm outline-none focus:border-brand"
            >
              <option value="staff">Staff</option>
              <option value="owner">Owner</option>
            </select>
          </label>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="mt-4 bg-brand px-6 py-2.5 text-xs font-bold text-white uppercase disabled:opacity-50"
        >
          {saving ? "Menyimpan..." : "Tambah Pegawai"}
        </button>
      </form>

      <div className="border border-border bg-white">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-display text-lg font-bold uppercase">Daftar Pegawai</h2>
        </div>
        {loading ? (
          <p className="p-6 text-sm text-muted">Memuat...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-surface text-left text-xs uppercase text-muted">
                  <th className="px-6 py-3">Nama</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Peran</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((row) => (
                  <tr key={row.id} className="border-b border-border">
                    <td className="px-6 py-3 font-medium">{row.name}</td>
                    <td className="px-6 py-3">{row.email}</td>
                    <td className="px-6 py-3 uppercase">{row.role}</td>
                    <td className="px-6 py-3">
                      {row.active ? (
                        <span className="text-emerald-700">Aktif</span>
                      ) : (
                        <span className="text-brand">Nonaktif</span>
                      )}
                    </td>
                    <td className="px-6 py-3">
                      {row.id === currentStaff.id ? (
                        <span className="text-xs text-muted">Akun Anda</span>
                      ) : (
                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => setResetTarget(row)}
                            className="text-xs font-bold uppercase text-brand hover:underline"
                          >
                            Reset password
                          </button>
                          <button
                            type="button"
                            onClick={() => void toggleActive(row)}
                            className="text-xs font-bold uppercase text-brand hover:underline"
                          >
                            {row.active ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PromptDialog
        open={Boolean(resetTarget)}
        title="Reset Password"
        message={resetTarget ? `Masukkan password baru untuk ${resetTarget.name}.` : ""}
        label="Password baru"
        type="password"
        confirmLabel="Simpan"
        onConfirm={(password) => {
          if (resetTarget) void resetPassword(resetTarget, password);
          setResetTarget(null);
        }}
        onCancel={() => setResetTarget(null)}
      />
    </div>
  );
}

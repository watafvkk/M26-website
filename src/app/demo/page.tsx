import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Link Demo — M26 Racing Jogja",
  description: "Dua link demo: website pembeli dan login admin.",
};

export default function DemoGuidePage() {
  return (
    <div className="min-h-screen bg-[#ece9f3]">
      <div className="border-b border-brand-purple/20 bg-gradient-nav px-4 py-10 text-white sm:px-6">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-bold tracking-[0.2em] text-brand uppercase">
            Environment Demo
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold uppercase sm:text-4xl">
            M26 Racing Jogja
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-300">
            Pilih salah satu link di bawah sesuai peran Anda.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <section className="border-2 border-brand bg-white p-6 shadow-sm">
            <p className="text-xs font-bold tracking-widest text-brand uppercase">
              Link 1 — Pembeli
            </p>
            <h2 className="mt-2 font-display text-xl font-bold uppercase">
              Website &amp; Shop
            </h2>
            <p className="mt-2 text-sm text-muted">
              Homepage toko online. Login atau daftar akun pembeli dari menu
              kanan atas (ikon akun), lalu belanja di Shop.
            </p>
            <Link
              href="/"
              className="mt-5 inline-block w-full bg-brand py-3 text-center text-xs font-bold tracking-widest text-white uppercase hover:bg-brand-dark"
            >
              Buka Homepage →
            </Link>
            <p className="mt-3 text-xs text-muted">
              Daftar: menu akun → Login → tab <strong>Daftar</strong>
            </p>
          </section>

          <section className="border-2 border-brand-purple bg-white p-6 shadow-sm">
            <p className="text-xs font-bold tracking-widest text-brand-purple uppercase">
              Link 2 — Admin
            </p>
            <h2 className="mt-2 font-display text-xl font-bold uppercase">
              Login Owner &amp; Staff
            </h2>
            <p className="mt-2 text-sm text-muted">
              Panel admin untuk kelola pesanan, produk, dan pegawai (owner).
            </p>
            <Link
              href="/admin/login"
              className="mt-5 inline-block w-full bg-gradient-brand py-3 text-center text-xs font-bold tracking-widest text-white uppercase hover:opacity-90"
            >
              Buka Login Admin →
            </Link>
            <dl className="mt-4 space-y-2 rounded border border-brand/20 bg-brand-light px-3 py-3 text-xs">
              <div>
                <dt className="font-bold text-brand-purple">Owner</dt>
                <dd className="font-mono">owner@m26racing.id / M26Admin2024!</dd>
              </div>
              <div>
                <dt className="font-bold text-brand-purple">Staff</dt>
                <dd className="font-mono">staff@m26racing.id / Staff2024!</dd>
              </div>
            </dl>
          </section>
        </div>

        <section className="border border-border bg-white p-6 text-sm">
          <h2 className="font-display text-lg font-bold uppercase">
            Owner: tambah pegawai
          </h2>
          <p className="mt-2 text-muted">
            Login sebagai owner → menu sidebar <strong>Pegawai</strong> → isi
            form Tambah Pegawai → simpan.
          </p>
          <Link
            href="/admin/staff"
            className="mt-3 inline-block text-xs font-bold text-brand uppercase hover:underline"
          >
            Halaman Pegawai (setelah login owner) →
          </Link>
        </section>

        <section className="rounded border border-amber-300/60 bg-amber-50 px-5 py-4 text-sm text-amber-950">
          <p className="font-semibold">Catatan demo</p>
          <ul className="mt-2 list-inside list-disc space-y-1">
            <li>Pembayaran &amp; resi masih simulasi.</li>
            <li>Data demo dapat direset kapan saja.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-8xl font-bold text-brand">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold uppercase">Halaman Tidak Ditemukan</h1>
      <p className="mt-3 max-w-md text-sm text-muted">
        Halaman yang Anda cari tidak ada atau sudah dipindahkan.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="bg-brand px-8 py-3 text-xs font-bold tracking-widest text-white uppercase hover:bg-brand-dark"
        >
          Beranda
        </Link>
        <Link
          href="/shop"
          className="border border-border px-8 py-3 text-xs font-bold tracking-widest uppercase hover:border-brand"
        >
          Toko Sparepart
        </Link>
      </div>
    </div>
  );
}

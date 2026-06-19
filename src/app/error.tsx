"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-6xl font-bold text-brand">!</p>
      <h1 className="mt-4 font-display text-3xl font-bold uppercase">Terjadi Kesalahan</h1>
      <p className="mt-3 max-w-md text-sm text-muted">
        Maaf, sesuatu tidak berjalan dengan baik. Silakan coba lagi.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 bg-brand px-8 py-3 text-xs font-bold tracking-widest text-white uppercase hover:bg-brand-dark"
      >
        Coba Lagi
      </button>
    </div>
  );
}

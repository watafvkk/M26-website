"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ShippingResi } from "@/components/admin/ShippingResi";
import type { Order } from "@/lib/types/order";

export function ResiPrintPage({ order }: { order: Order }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (new URLSearchParams(window.location.search).get("autoprint") === "1") {
        window.print();
      }
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-zinc-200 py-8 print:bg-white print:py-0">
      <div className="resi-no-print mx-auto mb-6 flex max-w-[420px] justify-between gap-3 px-4">
        <Link
          href={`/admin/orders/${order.id}`}
          className="border border-border bg-white px-4 py-2 text-xs font-bold uppercase"
        >
          ← Kembali
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="bg-gradient-brand px-6 py-2 text-xs font-bold text-white uppercase"
        >
          Cetak Resi
        </button>
      </div>

      <ShippingResi order={order} />
    </div>
  );
}

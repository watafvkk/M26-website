import type { OrderMetrics } from "@/lib/types/order";

import { formatRupiah } from "@/lib/data/products";



function MetricCard({

  label,

  value,

  hint,

  accent = "brand",

}: {

  label: string;

  value: string;

  hint?: string;

  accent?: "brand" | "purple" | "accent" | "muted";

}) {

  const accentClass = {

    brand: "border-brand bg-brand-light/50",

    purple: "border-brand-purple bg-brand-purple/5",

    accent: "border-brand-accent bg-brand-accent/10",

    muted: "border-border bg-white",

  }[accent];



  return (

    <div className={`rounded-none border-l-4 p-5 ${accentClass}`}>

      <p className="text-[10px] font-bold tracking-widest text-muted uppercase">

        {label}

      </p>

      <p className="mt-2 font-display text-2xl font-bold">{value}</p>

      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}

    </div>

  );

}



export function MetricsGrid({ metrics }: { metrics: OrderMetrics }) {

  const growthLabel =

    metrics.revenueGrowthPercent >= 0

      ? `+${metrics.revenueGrowthPercent}%`

      : `${metrics.revenueGrowthPercent}%`;



  return (

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

      <MetricCard

        label="Pendapatan Bulan Ini"

        value={formatRupiah(metrics.revenueMonth)}

        hint={`Bulan lalu ${formatRupiah(metrics.revenueLastMonth)} (${growthLabel})`}

        accent="brand"

      />

      <MetricCard

        label="Pesanan Bulan Ini"

        value={String(metrics.ordersThisMonth)}

        hint={`Bulan lalu ${metrics.ordersLastMonth} pesanan`}

        accent="purple"

      />

      <MetricCard

        label="Siap Dikirim"

        value={String(metrics.readyToShip)}

        hint={`${metrics.shippedActive} dalam pengiriman`}

        accent="accent"

      />

      <MetricCard

        label="Menunggu Pembayaran"

        value={String(metrics.pendingPayment)}

        hint={`AOV ${formatRupiah(metrics.avgOrderValue)}`}

        accent="muted"

      />

    </div>

  );

}



export function MetricsSecondary({ metrics }: { metrics: OrderMetrics }) {

  return (

    <div className="mt-4 grid gap-4 sm:grid-cols-3">

      <MetricCard

        label="Selesai (Bulan Ini)"

        value={String(metrics.deliveredMonth)}

        hint={`${metrics.paidOrdersMonth} order dibayar`}

        accent="muted"

      />

      <MetricCard

        label="Dibatalkan (Bulan Ini)"

        value={String(metrics.cancelledMonth)}

        accent="muted"

      />

      <MetricCard

        label="Pesanan Hari Ini"

        value={String(metrics.ordersToday)}

        hint={`Pendapatan hari ini ${formatRupiah(metrics.revenueToday)}`}

        accent="muted"

      />

    </div>

  );

}



export function MetricsExtended({ metrics }: { metrics: OrderMetrics }) {

  return (

    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

      <MetricCard

        label="Total Pengembalian"

        value={String(metrics.returnsTotal)}

        hint={`${metrics.returnsThisMonth} bulan ini · ${metrics.returnsPending} pending`}

        accent="purple"

      />

      <MetricCard

        label="Refund Disetujui"

        value={String(metrics.refundsApproved)}

        hint={`Nilai ${formatRupiah(metrics.refundAmountTotal)}`}

        accent="brand"

      />

      <MetricCard

        label="Penukaran Disetujui"

        value={String(metrics.exchangesApproved)}

        accent="accent"

      />

      <MetricCard

        label="Total Pesanan"

        value={String(metrics.totalOrders)}

        accent="muted"

      />

    </div>

  );

}



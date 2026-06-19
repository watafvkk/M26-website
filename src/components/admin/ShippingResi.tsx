import { workshopInfo } from "@/lib/data/services";
import { formatRupiah } from "@/lib/data/products";
import type { Order } from "@/lib/types/order";
import { PAYMENT_METHOD_LABELS } from "@/lib/types/order";

const courierColors: Record<string, string> = {
  jne: "#f7941d",
  jnt: "#e30613",
  gosend: "#00aa5b",
  grab: "#00b14f",
};

function BarcodePlaceholder({ code }: { code: string }) {
  const bars = code.split("").map((char, i) => {
    const w = (char.charCodeAt(0) % 3) + 1;
    return (
      <span
        key={`${char}-${i}`}
        className="inline-block bg-black"
        style={{ width: `${w}px`, height: "48px", marginRight: "1px" }}
      />
    );
  });

  return (
    <div className="text-center">
      <div className="flex items-end justify-center overflow-hidden">{bars}</div>
      <p className="resi-barcode-text mt-2 font-mono text-sm font-bold tracking-[0.2em]">
        {code}
      </p>
    </div>
  );
}

export function ShippingResi({ order }: { order: Order }) {
  const resiNumber =
    order.resiNumber ??
    order.trackingNumber ??
    order.orderNumber.replace(/-/g, "");
  const courierColor = courierColors[order.shipping.courierId] ?? "#662d91";
  const itemSummary = order.items
    .map((i) => `${i.name} x${i.quantity}`)
    .join(", ");
  const printDate = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());

  return (
    <div className="resi-print-root mx-auto max-w-[420px] bg-white p-0 text-black">
      <div className="resi-label border-2 border-black">
        {/* Header kurir */}
        <div
          className="flex items-center justify-between px-4 py-3 text-white"
          style={{ backgroundColor: courierColor }}
        >
          <div>
            <p className="text-[10px] font-bold tracking-widest uppercase opacity-90">
              Jasa Pengiriman
            </p>
            <p className="font-display text-2xl font-bold uppercase">
              {order.shipping.courierName}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase opacity-90">Layanan</p>
            <p className="font-display text-xl font-bold">
              {order.shipping.serviceName}
            </p>
          </div>
        </div>

        {/* Barcode */}
        <div className="border-b-2 border-black px-4 py-4">
          <BarcodePlaceholder code={resiNumber} />
        </div>

        {/* Pengirim / Penerima */}
        <div className="grid grid-cols-2 border-b-2 border-black">
          <div className="border-r-2 border-black p-3">
            <p className="resi-section-title">PENGIRIM</p>
            <p className="mt-2 text-xs font-bold leading-snug">
              {workshopInfo.locationName}
            </p>
            <p className="mt-1 text-[10px] leading-relaxed">
              {workshopInfo.location}
            </p>
            <p className="mt-2 text-[10px] font-semibold">
              Tel: {workshopInfo.whatsapp.replace(/^62/, "0")}
            </p>
          </div>
          <div className="p-3">
            <p className="resi-section-title">PENERIMA</p>
            <p className="mt-2 text-xs font-bold leading-snug">
              {order.customer.name}
            </p>
            <p className="mt-1 text-[10px] leading-relaxed">
              {order.customer.fullAddress}
            </p>
            <p className="mt-2 text-[10px] font-semibold">
              Tel: {order.customer.phone}
            </p>
          </div>
        </div>

        {/* Detail paket */}
        <div className="border-b-2 border-black p-3">
          <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
            <div className="border border-black/20 p-2">
              <p className="font-bold uppercase text-muted">Berat</p>
              <p className="mt-1 font-bold">
                {(order.weightGrams / 1000).toFixed(2)} kg
              </p>
            </div>
            <div className="border border-black/20 p-2">
              <p className="font-bold uppercase text-muted">Ongkir</p>
              <p className="mt-1 font-bold">{formatRupiah(order.shippingCost)}</p>
            </div>
            <div className="border border-black/20 p-2">
              <p className="font-bold uppercase text-muted">COD</p>
              <p className="mt-1 font-bold">Rp 0</p>
            </div>
          </div>
        </div>

        {/* Isi paket */}
        <div className="border-b-2 border-black p-3">
          <p className="resi-section-title">ISI PAKET</p>
          <p className="mt-2 text-[10px] leading-relaxed">{itemSummary}</p>
          <p className="mt-2 text-[10px]">
            <span className="font-bold">No. Order:</span> {order.orderNumber}
          </p>
          <p className="text-[10px]">
            <span className="font-bold">Pembayaran:</span>{" "}
            {PAYMENT_METHOD_LABELS[order.paymentMethod]} · LUNAS
          </p>
        </div>

        {/* Footer */}
        <div className="grid grid-cols-2 gap-2 p-3 text-[9px] leading-relaxed text-muted">
          <p>
            Fragile — handle with care. Jangan dibuka sebelum diterima kurir
            tujuan.
          </p>
          <p className="text-right">
            Dicetak: {printDate}
            <br />
            {workshopInfo.fullName}
          </p>
        </div>
      </div>
    </div>
  );
}

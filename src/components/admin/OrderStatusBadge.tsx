import type { OrderStatus } from "@/lib/types/order";
import { ORDER_STATUS_LABELS } from "@/lib/types/order";

const statusStyles: Record<OrderStatus, string> = {
  pending_payment: "bg-amber-100 text-amber-800 border-amber-200",
  paid: "bg-blue-100 text-blue-800 border-blue-200",
  processing: "bg-indigo-100 text-indigo-800 border-indigo-200",
  ready_to_ship: "bg-brand-light text-brand-dark border-brand/30",
  shipped: "bg-purple-100 text-brand-purple border-brand-purple/30",
  delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  cancelled: "bg-zinc-100 text-zinc-600 border-border",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`inline-flex border px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase ${statusStyles[status]}`}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}

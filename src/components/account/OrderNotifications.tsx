"use client";

import type { Order } from "@/lib/types/order";

export function OrderNotifications({ orders }: { orders: Order[] }) {
  const notifications = orders
    .flatMap((order) =>
      (order.buyerNotifications ?? []).map((n) => ({ ...n, orderNumber: order.orderNumber })),
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  if (notifications.length === 0) return null;

  return (
    <div className="mb-6 space-y-3">
      <h2 className="text-xs font-bold tracking-widest text-muted uppercase">
        Notifikasi
      </h2>
      {notifications.map((n) => (
        <div
          key={n.id}
          className="border border-border bg-white p-4 text-sm"
        >
          <p className="text-[10px] font-bold tracking-widest text-brand uppercase">
            {n.orderNumber}
          </p>
          <p className="mt-1">{n.message}</p>
          {n.whatsappPhone && (
            <p className="mt-2 text-xs text-muted">
              Simulasi WhatsApp dikirim ke{" "}
              <span className="font-mono font-medium text-foreground">{n.whatsappPhone}</span>
            </p>
          )}
          {n.whatsappLink && (
            <a
              href={n.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-xs font-bold text-brand uppercase hover:underline"
            >
              Buka preview WhatsApp →
            </a>
          )}
          <p className="mt-2 text-[10px] text-muted">
            {new Intl.DateTimeFormat("id-ID", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }).format(new Date(n.createdAt))}
          </p>
        </div>
      ))}
    </div>
  );
}

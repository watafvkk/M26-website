"use client";

import type { Order } from "@/lib/types/order";
import { getTrackingSteps } from "@/lib/orders/tracking";

function formatDate(iso?: string) {
  if (!iso) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function OrderTrackingTimeline({ order }: { order: Order }) {
  const steps = getTrackingSteps(order);

  return (
    <ol className="relative space-y-0 border-l-2 border-border pl-6">
      {steps.map((step) => (
        <li key={step.key} className="relative pb-6 last:pb-0">
          <span
            className={`absolute -left-[1.4rem] top-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
              step.done
                ? "border-brand bg-brand"
                : step.active
                  ? "border-brand-purple bg-brand-light"
                  : "border-zinc-300 bg-white"
            }`}
          >
            {step.done && (
              <span className="text-[8px] font-bold text-white">✓</span>
            )}
          </span>
          <p
            className={`text-sm font-medium ${
              step.done || step.active ? "text-foreground" : "text-muted"
            }`}
          >
            {step.label}
          </p>
          {step.timestamp && (
            <p className="mt-0.5 text-xs text-muted">{formatDate(step.timestamp)}</p>
          )}
        </li>
      ))}
    </ol>
  );
}

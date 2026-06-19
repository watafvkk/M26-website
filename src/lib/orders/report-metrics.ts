import "server-only";

import type { Order, OrderMetrics } from "@/lib/types/order";

function monthRange(year: number, month: number) {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 1);
  return { start, end };
}

function ordersInRange(orders: Order[], start: Date, end: Date) {
  return orders.filter((o) => {
    const t = new Date(o.createdAt).getTime();
    return t >= start.getTime() && t < end.getTime();
  });
}

function paidRevenue(orders: Order[]) {
  return orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((s, o) => s + o.total, 0);
}

function getBaseOrderMetrics(orders: Order[]): Pick<
  OrderMetrics,
  | "totalOrders"
  | "ordersToday"
  | "revenueMonth"
  | "revenueToday"
  | "pendingPayment"
  | "readyToShip"
  | "shippedActive"
  | "deliveredMonth"
  | "avgOrderValue"
  | "cancelledMonth"
> {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const paidOrders = orders.filter((o) => o.paymentStatus === "paid");
  const monthPaid = paidOrders.filter((o) => new Date(o.createdAt) >= startOfMonth);
  const todayOrders = orders.filter((o) => new Date(o.createdAt) >= startOfToday);
  const todayPaid = paidOrders.filter(
    (o) => o.paidAt && new Date(o.paidAt) >= startOfToday,
  );

  const readyStatuses = ["paid", "processing", "ready_to_ship"] as const;

  return {
    totalOrders: orders.length,
    ordersToday: todayOrders.length,
    revenueMonth: monthPaid.reduce((s, o) => s + o.total, 0),
    revenueToday: todayPaid.reduce((s, o) => s + o.total, 0),
    pendingPayment: orders.filter((o) => o.status === "pending_payment").length,
    readyToShip: orders.filter((o) =>
      readyStatuses.includes(o.status as (typeof readyStatuses)[number]),
    ).length,
    shippedActive: orders.filter((o) => o.status === "shipped").length,
    deliveredMonth: monthPaid.filter((o) => o.status === "delivered").length,
    avgOrderValue:
      monthPaid.length > 0
        ? Math.round(monthPaid.reduce((s, o) => s + o.total, 0) / monthPaid.length)
        : 0,
    cancelledMonth: orders.filter(
      (o) =>
        o.status === "cancelled" && new Date(o.createdAt) >= startOfMonth,
    ).length,
  };
}

export function getExtendedOrderMetrics(orders: Order[]): OrderMetrics {
  const base = getBaseOrderMetrics(orders);
  const now = new Date();
  const thisMonth = monthRange(now.getFullYear(), now.getMonth());
  const lastMonth = monthRange(
    now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear(),
    now.getMonth() === 0 ? 11 : now.getMonth() - 1,
  );

  const ordersThisMonth = ordersInRange(orders, thisMonth.start, thisMonth.end);
  const ordersLastMonth = ordersInRange(orders, lastMonth.start, lastMonth.end);
  const paidThisMonth = ordersThisMonth.filter((o) => o.paymentStatus === "paid");
  const revenueLastMonth = paidRevenue(ordersLastMonth);

  const revenueGrowthPercent =
    revenueLastMonth > 0
      ? Math.round(((base.revenueMonth - revenueLastMonth) / revenueLastMonth) * 100)
      : base.revenueMonth > 0
        ? 100
        : 0;

  const withReturns = orders.filter((o) => o.buyerReturnRefund);
  const returnsThisMonth = withReturns.filter((o) => {
    const t = new Date(o.buyerReturnRefund!.requestedAt).getTime();
    return t >= thisMonth.start.getTime() && t < thisMonth.end.getTime();
  });

  const refundsApproved = withReturns.filter(
    (o) => o.buyerReturnRefund?.status === "approved_refund",
  );

  const exchangesApproved = withReturns.filter(
    (o) => o.buyerReturnRefund?.status === "approved_exchange",
  );

  const refundAmountTotal = refundsApproved.reduce((s, o) => s + o.total, 0);

  return {
    ...base,
    revenueLastMonth,
    ordersThisMonth: ordersThisMonth.length,
    ordersLastMonth: ordersLastMonth.length,
    revenueGrowthPercent,
    returnsTotal: withReturns.length,
    returnsThisMonth: returnsThisMonth.length,
    returnsPending: withReturns.filter((o) => o.buyerReturnRefund?.status === "pending")
      .length,
    refundsApproved: refundsApproved.length,
    exchangesApproved: exchangesApproved.length,
    refundAmountTotal,
    paidOrdersMonth: paidThisMonth.length,
  };
}

export function getTopSellingProducts(orders: Order[], limit = 5) {
  const counts = new Map<string, { name: string; qty: number; revenue: number }>();

  for (const order of orders) {
    if (order.paymentStatus !== "paid") continue;
    for (const item of order.items) {
      const current = counts.get(item.id) ?? {
        name: item.name,
        qty: 0,
        revenue: 0,
      };
      current.qty += item.quantity;
      current.revenue += item.price * item.quantity;
      counts.set(item.id, current);
    }
  }

  return [...counts.entries()]
    .map(([id, data]) => ({ productId: id, ...data }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, limit);
}

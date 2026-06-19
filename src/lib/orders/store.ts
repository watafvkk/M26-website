import fs from "fs";
import path from "path";
import type { Order, OrderMetrics } from "@/lib/types/order";
import { applyOrderLifecycle, applyOrdersLifecycle } from "./lifecycle";
import { getExtendedOrderMetrics } from "./report-metrics";
import { seedOrders } from "./seed";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_PATH = path.join(DATA_DIR, "orders.json");

function readRawOrders(): Order[] {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, JSON.stringify(seedOrders, null, 2), "utf-8");
    return [...seedOrders];
  }
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  return JSON.parse(raw) as Order[];
}

function ensureStore(): Order[] {
  const orders = readRawOrders();
  const withLifecycle = applyOrdersLifecycle(orders);
  const needsPersist = withLifecycle.some(
    (order, index) => order.autoCompletedAt !== orders[index]?.autoCompletedAt,
  );
  if (needsPersist) {
    writeStore(withLifecycle);
  }
  return withLifecycle;
}

function writeStore(orders: Order[]) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_PATH, JSON.stringify(orders, null, 2), "utf-8");
}

export function getOrders(): Order[] {
  return ensureStore().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getOrderById(id: string): Order | undefined {
  const order = getOrders().find((o) => o.id === id || o.orderNumber === id);
  return order ? applyOrderLifecycle(order) : undefined;
}

export function createOrder(order: Order): Order {
  const orders = ensureStore();
  orders.unshift(order);
  writeStore(orders);
  return order;
}

export function updateOrder(
  id: string,
  patch: Partial<Omit<Order, "id" | "orderNumber">>,
): Order | null {
  const orders = ensureStore();
  const index = orders.findIndex((o) => o.id === id || o.orderNumber === id);
  if (index === -1) return null;

  const updated: Order = {
    ...orders[index],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  orders[index] = updated;
  writeStore(orders);
  return updated;
}

export function generateResiNumber(courierId: string, orderNumber: string): string {
  const prefix =
    courierId === "jne"
      ? "JNE"
      : courierId === "jnt"
        ? "JT"
        : courierId === "gosend"
          ? "GS"
          : courierId === "grab"
            ? "GR"
            : "RESI";
  const suffix = orderNumber.replace(/[^A-Z0-9]/gi, "").slice(-8).toUpperCase();
  const rand = Math.floor(1000000000 + Math.random() * 9000000000);
  return `${prefix}${rand}${suffix}`;
}

/** Simulasi UI KiriminAja — nomor resi & pickup lokal, bukan API sungguhan */
export function generateMockShipmentMeta(order: Order) {
  const resi = generateResiNumber(order.shipping.courierId, order.orderNumber);
  const pickupAt = new Date();
  pickupAt.setHours(pickupAt.getHours() + 2, 0, 0, 0);

  return {
    resiNumber: resi,
    trackingNumber: resi,
    kiriminAjaOrderId: order.orderNumber.replace(/[^a-zA-Z0-9-]/g, "").slice(0, 20),
    kiriminAjaPickupNumber: `EPR-${Math.floor(100000000 + Math.random() * 900000000)}`,
    kiriminAjaPickupScheduled: pickupAt.toISOString(),
    kiriminAjaMode:
      order.shipping.courierId === "gosend" || order.shipping.courierId === "grab"
        ? ("instant" as const)
        : ("express" as const),
    kiriminAjaStatus: "Pickup dijadwalkan — simulasi KiriminAja",
  };
}

export function getOrdersByUserId(userId: string): Order[] {
  return getOrders().filter((o) => o.userId === userId);
}

export function getOrderMetrics(orders: Order[] = getOrders()): OrderMetrics {
  return getExtendedOrderMetrics(orders);
}

export function buildOrderFromCheckout(payload: {
  orderNumber: string;
  userId: string;
  paymentMethod: string;
  customer: Order["customer"];
  shipping: Order["shipping"];
  items: Order["items"];
  subtotal: number;
  shippingCost: number;
  total: number;
}): Order {
  const weightGrams = payload.items.reduce(
    (sum, item) => sum + item.quantity * 350,
    0,
  );
  const now = new Date().toISOString();

  return {
    id: `ord-${Date.now()}`,
    orderNumber: payload.orderNumber,
    userId: payload.userId,
    status: "pending_payment",
    paymentMethod: payload.paymentMethod as Order["paymentMethod"],
    paymentStatus: "pending",
    customer: payload.customer,
    shipping: payload.shipping,
    items: payload.items,
    subtotal: payload.subtotal,
    shippingCost: payload.shippingCost,
    total: payload.total,
    weightGrams: Math.max(weightGrams, 300),
    createdAt: now,
    updatedAt: now,
  };
}

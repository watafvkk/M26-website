import type { Order, ReturnExchangePickup } from "@/lib/types/order";

/** Simulasi pickup return barang dari alamat pembeli — ongkir ditanggung penjual */
export function generateReturnExchangePickup(order: Order): ReturnExchangePickup {
  const courierId = order.shipping.courierId;
  const suffix = order.orderNumber.replace(/[^A-Z0-9]/gi, "").slice(-6).toUpperCase();
  const rand = Math.floor(100000 + Math.random() * 900000);
  const resi = `RTN${rand}${suffix}`;

  const pickupAt = new Date();
  pickupAt.setDate(pickupAt.getDate() + 1);
  pickupAt.setHours(10, 0, 0, 0);

  return {
    resiNumber: resi,
    trackingNumber: resi,
    kiriminAjaPickupNumber: `EPR-${Math.floor(100000000 + Math.random() * 900000000)}`,
    kiriminAjaPickupScheduled: pickupAt.toISOString(),
    kiriminAjaStatus: "Pickup return dijadwalkan ke alamat pembeli — simulasi KiriminAja",
    pickupAddress: order.customer.fullAddress,
    courierId,
    courierName: order.shipping.courierName,
    serviceName: order.shipping.serviceName,
    shippingCost: order.shipping.price,
    costBearer: "seller",
    createdAt: new Date().toISOString(),
  };
}

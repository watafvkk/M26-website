export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "ready_to_ship"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentMethod = "qris" | "bni_va" | "bri_va" | "mandiri_va";
export type PaymentStatus = "pending" | "paid" | "failed";

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface OrderCustomer {
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  cityCode: string;
  cityName: string;
  provinceCode: string;
  fullAddress: string;
}

export interface OrderShipping {
  courierId: string;
  serviceId: string;
  courierName: string;
  serviceName: string;
  estimate: string;
  price: number;
}

export type ReturnRequestStatus =
  | "pending"
  | "approved_refund"
  | "approved_exchange"
  | "rejected";

export interface ReturnAttachmentFile {
  url: string;
  fileName: string;
  kind: "video" | "image";
}

export interface ReturnRequestAttachments {
  files: ReturnAttachmentFile[];
  /** @deprecated legacy single-file fields */
  unboxingVideoUrl?: string;
  packagePhotoUrl?: string;
  issuePhotoUrl?: string;
}

export interface ReturnExchangePickup {
  resiNumber: string;
  trackingNumber: string;
  kiriminAjaPickupNumber: string;
  kiriminAjaPickupScheduled: string;
  kiriminAjaStatus: string;
  pickupAddress: string;
  courierId: string;
  courierName: string;
  serviceName: string;
  shippingCost: number;
  costBearer: "seller";
  createdAt: string;
}

export interface BuyerReturnRefundRequest {
  status: ReturnRequestStatus;
  reason: string;
  termsAccepted: boolean;
  attachments: ReturnRequestAttachments;
  requestedAt: string;
  resolvedAt?: string;
  adminNote?: string;
  submissionMessage?: string;
  exchangePickup?: ReturnExchangePickup;
  refundContactRequired?: boolean;
  /** @deprecated legacy */
  type?: "return" | "refund";
}

export type OrderNotificationType =
  | "return_submitted"
  | "return_approved_refund"
  | "return_approved_exchange"
  | "return_rejected";

export interface OrderBuyerNotification {
  id: string;
  type: OrderNotificationType;
  message: string;
  whatsappLink?: string;
  whatsappPhone?: string;
  createdAt: string;
  read?: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  customer: OrderCustomer;
  shipping: OrderShipping;
  items: OrderItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  weightGrams: number;
  trackingNumber?: string;
  resiNumber?: string;
  kiriminAjaOrderId?: string;
  kiriminAjaPickupNumber?: string;
  kiriminAjaPickupScheduled?: string;
  kiriminAjaMode?: "express" | "instant";
  kiriminAjaTrackingUrl?: string;
  kiriminAjaStatus?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  paidAt?: string;
  shippedAt?: string;
  receivedConfirmedAt?: string;
  autoCompletedAt?: string;
  buyerReturnRefund?: BuyerReturnRefundRequest;
  buyerNotifications?: OrderBuyerNotification[];
}

export interface OrderMetrics {
  totalOrders: number;
  ordersToday: number;
  revenueMonth: number;
  revenueToday: number;
  revenueLastMonth: number;
  ordersThisMonth: number;
  ordersLastMonth: number;
  revenueGrowthPercent: number;
  pendingPayment: number;
  readyToShip: number;
  shippedActive: number;
  deliveredMonth: number;
  avgOrderValue: number;
  cancelledMonth: number;
  returnsTotal: number;
  returnsThisMonth: number;
  returnsPending: number;
  refundsApproved: number;
  exchangesApproved: number;
  refundAmountTotal: number;
  paidOrdersMonth: number;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: "Menunggu Bayar",
  paid: "Dibayar",
  processing: "Diproses",
  ready_to_ship: "Siap Kirim",
  shipped: "Dikirim",
  delivered: "Selesai",
  cancelled: "Dibatalkan",
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  qris: "QRIS",
  bni_va: "BNI VA",
  bri_va: "BRI VA",
  mandiri_va: "Mandiri VA",
};

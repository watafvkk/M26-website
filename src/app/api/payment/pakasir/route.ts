import { NextRequest, NextResponse } from "next/server";
import {
  buildPakasirPaymentUrl,
  createPakasirTransaction,
  generateOrderId,
} from "@/lib/pakasir";
import { buildOrderFromCheckout, createOrder } from "@/lib/orders/store";
import { getSessionUser } from "@/lib/auth/get-session";
import type { CourierId } from "@/lib/data/shipping";
import {
  getPublicShopSettings,
  isCourierEnabled,
  validatePromoCode,
} from "@/lib/settings/store";

interface CheckoutItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

interface CheckoutCustomer {
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  cityCode: string;
  cityName: string;
  provinceCode: string;
  fullAddress: string;
}

interface CheckoutShipping {
  courierId: string;
  serviceId: string;
  courierName: string;
  serviceName: string;
  estimate: string;
  price: number;
}

interface CheckoutBody {
  method: string;
  amount: number;
  customer: CheckoutCustomer;
  shipping: CheckoutShipping;
  items: CheckoutItem[];
  promoCode?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: CheckoutBody = await request.json();
    const { method, amount, customer, shipping, items, promoCode } = body;

    const settings = getPublicShopSettings();

    if (!settings.paymentMethods.some((m) => m.id === method)) {
      return NextResponse.json(
        { error: "Metode pembayaran tidak tersedia" },
        { status: 400 },
      );
    }

    if (!isCourierEnabled(shipping.courierId as CourierId)) {
      return NextResponse.json(
        { error: "Jasa pengiriman tidak tersedia" },
        { status: 400 },
      );
    }

    if (!method || !amount || amount < 500) {
      return NextResponse.json(
        { error: "Amount minimal Rp 500" },
        { status: 400 },
      );
    }

    if (!items?.length) {
      return NextResponse.json({ error: "Keranjang kosong" }, { status: 400 });
    }

    if (!customer?.fullAddress || !customer?.cityCode) {
      return NextResponse.json(
        { error: "Alamat pengiriman belum lengkap" },
        { status: 400 },
      );
    }

    if (!shipping?.courierId || !shipping?.serviceId) {
      return NextResponse.json(
        { error: "Jasa pengiriman belum dipilih" },
        { status: 400 },
      );
    }

    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu" },
        { status: 401 },
      );
    }

    const slug = process.env.PAKASIR_PROJECT_SLUG;
    const apiKey = process.env.PAKASIR_API_KEY;

    const orderId = generateOrderId();
    const origin = request.nextUrl.origin;
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shippingCost = shipping.price;
    let discount = 0;
    if (promoCode?.trim()) {
      const promoResult = validatePromoCode(promoCode, subtotal);
      if (!promoResult.valid) {
        return NextResponse.json({ error: "Kode promo tidak valid" }, { status: 400 });
      }
      discount = promoResult.discount;
    }
    const expectedTotal = subtotal + shippingCost - discount;
    if (amount !== expectedTotal) {
      return NextResponse.json(
        { error: "Total pembayaran tidak sesuai" },
        { status: 400 },
      );
    }

    createOrder(
      buildOrderFromCheckout({
        orderNumber: orderId,
        userId: sessionUser.id,
        paymentMethod: method,
        customer,
        shipping,
        items,
        subtotal,
        shippingCost,
        total: amount,
      }),
    );

    if (!slug || !apiKey) {
      const demoUrl = buildPakasirPaymentUrl(
        "demo-project",
        amount,
        orderId,
        `${origin}/payment/success?order_id=${orderId}`,
      );

      return NextResponse.json({
        order_id: orderId,
        payment_url: demoUrl,
        demo_mode: true,
        message:
          "Mode demo: set PAKASIR_PROJECT_SLUG dan PAKASIR_API_KEY di .env.local",
        customer,
        shipping,
        items,
      });
    }

    const redirectUrl = `${origin}/payment/success?order_id=${orderId}`;

    try {
      const result = await createPakasirTransaction(method, {
        project: slug,
        order_id: orderId,
        amount,
        api_key: apiKey,
      });

      const paymentUrl =
        result.payment_url ||
        result.url ||
        buildPakasirPaymentUrl(slug, amount, orderId, redirectUrl);

      return NextResponse.json({
        order_id: orderId,
        payment_url: paymentUrl,
        qr_string: result.qr_string || result.qr_code,
        customer,
        shipping,
        items,
      });
    } catch {
      const fallbackUrl = buildPakasirPaymentUrl(
        slug,
        amount,
        orderId,
        redirectUrl,
      );

      return NextResponse.json({
        order_id: orderId,
        payment_url: fallbackUrl,
        customer,
        shipping,
        items,
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses checkout" },
      { status: 400 },
    );
  }
}

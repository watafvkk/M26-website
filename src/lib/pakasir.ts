export function generateOrderId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TJ-${ts}-${rand}`;
}

export function buildPakasirPaymentUrl(
  slug: string,
  amount: number,
  orderId: string,
  redirectUrl?: string,
): string {
  const base = `https://app.pakasir.com/${slug}/${amount}`;
  const params = new URLSearchParams({ order_id: orderId });
  if (redirectUrl) params.set("redirect", redirectUrl);
  return `${base}?${params.toString()}`;
}

export interface PakasirCreatePayload {
  project: string;
  order_id: string;
  amount: number;
  api_key: string;
}

export async function createPakasirTransaction(
  method: string,
  payload: PakasirCreatePayload,
) {
  const res = await fetch(
    `https://app.pakasir.com/api/transactioncreate/${method}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    },
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Gagal membuat transaksi Pakasir");
  }

  return res.json();
}

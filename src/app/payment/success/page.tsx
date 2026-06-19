import { PaymentSuccessClient } from "./PaymentSuccessClient";

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  const { order_id } = await searchParams;
  return <PaymentSuccessClient orderId={order_id} />;
}

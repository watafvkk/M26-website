import { notFound } from "next/navigation";
import { ResiPrintPage } from "@/components/admin/ResiPrintPage";
import { getOrderById } from "@/lib/orders/store";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getOrderById(id);
  return {
    title: order ? `Resi ${order.resiNumber ?? order.orderNumber}` : "Cetak Resi",
  };
}

export default async function AdminResiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = getOrderById(id);
  if (!order) notFound();

  return <ResiPrintPage order={order} />;
}

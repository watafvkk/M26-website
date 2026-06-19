import { NextResponse } from "next/server";
import { guardAdminSession } from "@/lib/admin-auth/guard";
import { deleteProduct, getProductById, updateProduct } from "@/lib/catalog/store";
import type { ProductInput } from "@/lib/catalog/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { error } = await guardAdminSession();
  if (error) return error;

  const { id } = await params;
  const product = getProductById(id);
  if (!product) {
    return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json(product);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { error } = await guardAdminSession();
  if (error) return error;

  const { id } = await params;
  try {
    const body = (await request.json()) as Partial<ProductInput>;
    const updated = updateProduct(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui produk" }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { error } = await guardAdminSession();
  if (error) return error;

  const { id } = await params;
  const ok = deleteProduct(id);
  if (!ok) {
    return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}

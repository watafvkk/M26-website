import { NextResponse } from "next/server";
import { guardAdminSession } from "@/lib/admin-auth/guard";
import {
  createProduct,
  getProducts,
} from "@/lib/catalog/store";
import type { ProductInput } from "@/lib/catalog/types";

export async function GET() {
  const { error } = await guardAdminSession();
  if (error) return error;

  return NextResponse.json(getProducts());
}

export async function POST(request: Request) {
  const { error } = await guardAdminSession();
  if (error) return error;

  try {
    const body = (await request.json()) as ProductInput;
    if (!body.name?.trim() || !body.brand?.trim() || !body.category || !body.price) {
      return NextResponse.json(
        { error: "Nama, brand, kategori, dan harga wajib diisi" },
        { status: 400 },
      );
    }
    const product = createProduct({
      ...body,
      specs: body.specs ?? [],
      compatible: body.compatible ?? [],
      stock: body.stock ?? 0,
      description: body.description ?? "",
      image: body.image ?? "/images/products/roller.jpg",
    });
    return NextResponse.json(product, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menambah produk" }, { status: 400 });
  }
}

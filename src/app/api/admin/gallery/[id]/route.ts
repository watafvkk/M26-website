import { NextResponse } from "next/server";
import { guardAdminSession } from "@/lib/admin-auth/guard";
import {
  deleteGalleryItem,
  getGalleryItems,
  updateGalleryItem,
} from "@/lib/catalog/store";
import type { CatalogGalleryItem } from "@/lib/catalog/types";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { error } = await guardAdminSession();
  if (error) return error;

  const { id } = await params;
  try {
    const body = (await request.json()) as Partial<Omit<CatalogGalleryItem, "id">>;
    const updated = updateGalleryItem(id, body);
    if (!updated) {
      return NextResponse.json({ error: "Item tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui gallery" }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { error } = await guardAdminSession();
  if (error) return error;

  const { id } = await params;
  const ok = deleteGalleryItem(id);
  if (!ok) {
    return NextResponse.json({ error: "Item tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { error } = await guardAdminSession();
  if (error) return error;

  const { id } = await params;
  const item = getGalleryItems().find((i) => i.id === id);
  if (!item) {
    return NextResponse.json({ error: "Item tidak ditemukan" }, { status: 404 });
  }
  return NextResponse.json(item);
}

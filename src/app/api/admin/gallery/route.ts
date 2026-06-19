import { NextResponse } from "next/server";
import { guardAdminSession } from "@/lib/admin-auth/guard";
import { createGalleryItem, getGalleryItems } from "@/lib/catalog/store";
import type { CatalogGalleryItem } from "@/lib/catalog/types";

export async function GET() {
  const { error } = await guardAdminSession();
  if (error) return error;

  return NextResponse.json(getGalleryItems());
}

export async function POST(request: Request) {
  const { error } = await guardAdminSession();
  if (error) return error;

  try {
    const body = (await request.json()) as Omit<CatalogGalleryItem, "id">;
    if (!body.title?.trim() || !body.image?.trim() || !body.section) {
      return NextResponse.json(
        { error: "Judul, gambar, dan section wajib diisi" },
        { status: 400 },
      );
    }
    const item = createGalleryItem({
      section: body.section,
      title: body.title,
      subtitle: body.subtitle ?? "",
      image: body.image,
      tag: body.tag ?? "",
      specs: body.specs,
    });
    return NextResponse.json(item, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menambah gallery" }, { status: 400 });
  }
}

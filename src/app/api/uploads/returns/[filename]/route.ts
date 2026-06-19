import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { mimeForFilename, safeReturnFilename } from "@/lib/uploads/return-files";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "returns");

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename: raw } = await params;
  const filename = safeReturnFilename(decodeURIComponent(raw));
  if (!filename) {
    return NextResponse.json({ error: "File tidak valid" }, { status: 400 });
  }

  const filePath = path.join(UPLOAD_DIR, filename);
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(path.resolve(UPLOAD_DIR))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const buffer = await readFile(resolved);
    const mime = mimeForFilename(filename);
    return new NextResponse(buffer, {
      headers: {
        "Content-Type": mime,
        "Content-Disposition": `inline; filename="${filename}"`,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "File tidak ditemukan" }, { status: 404 });
  }
}

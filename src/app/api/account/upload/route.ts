import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/get-session";
import {
  buildShortDisplayName,
  buildStoredReturnFilename,
} from "@/lib/uploads/return-files";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "returns");
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 20 * 1024 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const kind = formData.get("kind")?.toString() ?? "image";
    const fileIndex = Number(formData.get("index") ?? 1) || 1;

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "File tidak ditemukan" }, { status: 400 });
    }

    const isVideo = kind === "video";
    const allowed = isVideo ? VIDEO_TYPES : IMAGE_TYPES;
    const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;

    if (!allowed.includes(file.type)) {
      return NextResponse.json(
        {
          error: isVideo
            ? "Video harus MP4, WebM, atau MOV"
            : "Foto harus JPG, PNG, WebP, atau GIF",
        },
        { status: 400 },
      );
    }

    if (file.size > maxSize) {
      return NextResponse.json(
        { error: isVideo ? "Ukuran video maksimal 20 MB" : "Ukuran foto maksimal 5 MB" },
        { status: 400 },
      );
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || (isVideo ? "mp4" : "jpg");
    const storedName = buildStoredReturnFilename(isVideo ? "video" : "image", ext);
    const displayName = buildShortDisplayName(isVideo ? "video" : "image", fileIndex, ext);

    await mkdir(UPLOAD_DIR, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(UPLOAD_DIR, storedName), buffer);

    return NextResponse.json({
      url: `/uploads/returns/${storedName}`,
      fileName: displayName,
      kind: isVideo ? "video" : "image",
    });
  } catch {
    return NextResponse.json({ error: "Gagal mengunggah file" }, { status: 500 });
  }
}

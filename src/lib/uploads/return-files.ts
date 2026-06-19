const MIME_BY_EXT: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
};

export function safeReturnFilename(name: string): string | null {
  const base = name.split(/[/\\]/).pop() ?? "";
  if (!base || !/^[a-zA-Z0-9._-]+$/.test(base)) return null;
  return base;
}

export function mimeForFilename(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXT[ext] ?? "application/octet-stream";
}

export function buildStoredReturnFilename(kind: "video" | "image", ext: string): string {
  const safeExt = ext.replace(/[^a-z0-9]/gi, "").slice(0, 5) || (kind === "video" ? "mp4" : "jpg");
  const rand = Math.random().toString(36).slice(2, 10);
  return `${kind === "video" ? "v" : "p"}-${rand}.${safeExt}`;
}

export function buildShortDisplayName(
  kind: "video" | "image",
  index: number,
  ext: string,
): string {
  const safeExt = ext.replace(/[^a-z0-9]/gi, "").slice(0, 5) || (kind === "video" ? "mp4" : "jpg");
  return kind === "video" ? `video-${index}.${safeExt}` : `foto-${index}.${safeExt}`;
}

export function shortenDisplayName(name: string, kind: "video" | "image", index: number): string {
  if (name.length <= 28 && !/[<>:"/\\|?*]/.test(name)) return name;
  const ext = name.split(".").pop()?.toLowerCase() || (kind === "video" ? "mp4" : "jpg");
  return buildShortDisplayName(kind, index + 1, ext);
}

/** URL untuk membuka lampiran dengan MIME type benar (video/foto) */
export function getReturnAttachmentHref(url: string): string {
  const filename = url.split("/").pop() ?? "";
  const safe = safeReturnFilename(filename);
  if (!safe) return url;
  return `/api/uploads/returns/${encodeURIComponent(safe)}`;
}

export function extractFilenameFromUrl(url: string): string {
  return url.split("/").pop() ?? url;
}

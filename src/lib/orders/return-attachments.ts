import type { ReturnAttachmentFile, ReturnRequestAttachments } from "@/lib/types/order";
import { getReturnAttachmentHref, shortenDisplayName } from "@/lib/uploads/return-files";

export const MAX_RETURN_FILES = 10;

export type ReturnAttachmentView = ReturnAttachmentFile & { openUrl: string };

export function normalizeReturnAttachments(
  attachments?: ReturnRequestAttachments,
): ReturnAttachmentView[] {
  if (!attachments) return [];

  let files: ReturnAttachmentFile[] = [];
  if (attachments.files?.length) {
    files = attachments.files;
  } else {
    const legacy: ReturnAttachmentFile[] = [];
    if (attachments.unboxingVideoUrl) {
      legacy.push({
        url: attachments.unboxingVideoUrl,
        fileName: "video-1.mp4",
        kind: "video",
      });
    }
    if (attachments.packagePhotoUrl) {
      legacy.push({
        url: attachments.packagePhotoUrl,
        fileName: "foto-1.jpg",
        kind: "image",
      });
    }
    if (attachments.issuePhotoUrl) {
      legacy.push({
        url: attachments.issuePhotoUrl,
        fileName: "foto-2.jpg",
        kind: "image",
      });
    }
    files = legacy;
  }

  let videoIdx = 0;
  let photoIdx = 0;
  return files.map((f) => {
    const index = f.kind === "video" ? ++videoIdx : ++photoIdx;
    return {
      ...f,
      fileName: shortenDisplayName(f.fileName, f.kind, index),
      openUrl: getReturnAttachmentHref(f.url),
    };
  });
}

export function validateReturnAttachments(
  attachments?: ReturnRequestAttachments,
): string | null {
  const files = normalizeReturnAttachments(attachments);
  if (files.length === 0) {
    return "Lampiran bukti wajib diunggah";
  }
  if (files.length > MAX_RETURN_FILES) {
    return `Maksimal ${MAX_RETURN_FILES} file`;
  }
  const videos = files.filter((f) => f.kind === "video");
  const photos = files.filter((f) => f.kind === "image");
  if (videos.length === 0) {
    return "Wajib melampirkan minimal 1 video unboxing";
  }
  if (photos.length === 0) {
    return "Wajib melampirkan minimal 1 foto (paket/baran/bukti)";
  }
  return null;
}

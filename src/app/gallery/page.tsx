import { getBuildGallery, getDynoGallery } from "@/lib/catalog/store";
import { GalleryPageClient } from "./GalleryPageClient";

export default function GalleryPage() {
  return (
    <GalleryPageClient
      buildGallery={getBuildGallery()}
      dynoGallery={getDynoGallery()}
    />
  );
}

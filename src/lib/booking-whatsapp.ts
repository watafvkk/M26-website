import { workshopInfo } from "@/lib/data/services";

const contactMessage = encodeURIComponent(
  "Halo M26 Racing, saya ingin menghubungi tim M26 Racing.",
);

export function getContactHref(): string {
  return `https://wa.me/${workshopInfo.whatsapp}?text=${contactMessage}`;
}

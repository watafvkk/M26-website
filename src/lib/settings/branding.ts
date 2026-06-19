import { workshopInfo } from "@/lib/data/services";
import type { SiteBranding } from "./types";

export const defaultSiteBranding: SiteBranding = {
  siteName: workshopInfo.fullName,
  shortName: workshopInfo.shortName,
  taglineId: workshopInfo.tagline,
  taglineEn: "Racing Performance",
  aboutId: workshopInfo.about,
  aboutEn:
    "M26 Racing Jogja is a motorcycle modification and racing performance workshop based in Yogyakarta. We service all types of motorcycles — from bore up, porting flow, CDI/ECU remap, engine packages, to spare parts orders.",
  locationName: workshopInfo.locationName,
  location: workshopInfo.location,
  mapsUrl: workshopInfo.mapsUrl,
  hours: workshopInfo.hours,
  whatsapp: workshopInfo.whatsapp,
  instagram: workshopInfo.instagram,
  instagramUrl: workshopInfo.instagramUrl,
};

export function mergeSiteBranding(
  partial?: Partial<SiteBranding> | null,
): SiteBranding {
  return {
    siteName: partial?.siteName?.trim() || defaultSiteBranding.siteName,
    shortName: partial?.shortName?.trim() || defaultSiteBranding.shortName,
    taglineId: partial?.taglineId?.trim() || defaultSiteBranding.taglineId,
    taglineEn: partial?.taglineEn?.trim() || defaultSiteBranding.taglineEn,
    aboutId: partial?.aboutId?.trim() || defaultSiteBranding.aboutId,
    aboutEn: partial?.aboutEn?.trim() || defaultSiteBranding.aboutEn,
    locationName: partial?.locationName?.trim() || defaultSiteBranding.locationName,
    location: partial?.location?.trim() || defaultSiteBranding.location,
    mapsUrl: partial?.mapsUrl?.trim() || defaultSiteBranding.mapsUrl,
    hours: partial?.hours?.trim() || defaultSiteBranding.hours,
    whatsapp: partial?.whatsapp?.replace(/\D/g, "") || defaultSiteBranding.whatsapp,
    instagram: partial?.instagram?.trim() || defaultSiteBranding.instagram,
    instagramUrl: partial?.instagramUrl?.trim() || defaultSiteBranding.instagramUrl,
  };
}

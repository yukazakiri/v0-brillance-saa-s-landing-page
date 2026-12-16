import {
  fetchKoakademyEnrollmentStatus,
  fetchKoakademyPublicAnnouncements,
} from "@/lib/koakademy/client";
import type { KoakademyEnrollmentStatus } from "@/lib/koakademy/types";
import { getImageUrl } from "@/lib/sanity/image";
import { fetchCampaignBanners, fetchSettings } from "@/lib/sanity/queries";
import type { Settings } from "@/lib/sanity/types";

import { resolveActiveBanners } from "./resolver";
import type { BannerMatchContext, ResolvedBannerSlots } from "./types";

export type BannerBundle = {
  banners: ResolvedBannerSlots;
  enrollmentStatus: KoakademyEnrollmentStatus;
};

export async function loadPageBanners(
  context: BannerMatchContext,
  existingSettings?: Settings | null,
): Promise<BannerBundle> {
  const [sanityBanners, koakademyAnnouncements, enrollmentStatus, settings] =
    await Promise.all([
      fetchCampaignBanners(),
      fetchKoakademyPublicAnnouncements("website"),
      fetchKoakademyEnrollmentStatus(),
      existingSettings !== undefined ? Promise.resolve(existingSettings) : fetchSettings(),
    ]);

  const banners = resolveActiveBanners({
    sanityBanners,
    koakademyAnnouncements,
    emergencyAlert: settings?.emergencyAlert,
    enrollmentStatus,
    context,
    resolveImageUrl: (image) => (image ? getImageUrl(image, 960, 540) : undefined),
  });

  return {
    banners,
    enrollmentStatus,
  };
}

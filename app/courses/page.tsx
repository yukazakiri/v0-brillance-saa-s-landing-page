import type { Metadata } from "next";

import FloatingOfferBanner from "@/components/banners/floating-offer-banner";
import CollegeHeader from "@/components/college-header";
import CourseCatalog from "@/components/course-catalog";
import FooterSection from "@/components/footer-section";
import { resolveActiveBanners } from "@/lib/banners/resolver";
import type { AcademicLevel, ResolvedBanner } from "@/lib/banners/types";
import {
  fetchKoakademyEnrollmentStatus,
  fetchKoakademyPublicAnnouncements,
} from "@/lib/koakademy/client";
import { getImageUrl } from "@/lib/sanity/image";
import {
  fetchCampaignBanners,
  fetchCourses,
  fetchSettings,
} from "@/lib/sanity/queries";
import type { Settings } from "@/lib/sanity/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Academic Prospectus & Curriculum Index | Data Center College Baguio",
  description:
    "Browse CHED degrees, senior high tracks, TESDA qualifications, and short courses at Data Center College of The Philippines Baguio City.",
};

export default async function CoursesPage({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [
    courses,
    settings,
    sanityBanners,
    koakademyAnnouncements,
    enrollmentStatus,
    resolvedSearchParams,
  ] = await Promise.all([
    fetchCourses(),
    fetchSettings(),
    fetchCampaignBanners(),
    fetchKoakademyPublicAnnouncements("website"),
    fetchKoakademyEnrollmentStatus(),
    searchParams ?? Promise.resolve(undefined),
  ]);

  const siteSettings: Settings = settings ?? {
    _id: "default",
    _type: "settings",
    siteTitle: "Data Center College of The Philippines of Baguio City, Inc.",
    shortTitle: "Data Center College",
  };

  const primaryContact =
    siteSettings.contactDirectory?.find((contact) =>
      Boolean(contact.phone || contact.email),
    ) ?? siteSettings.contactDirectory?.[0];

  const initialCategory =
    typeof resolvedSearchParams?.category === "string"
      ? resolvedSearchParams.category
      : undefined;

  const resolveImage = (image?: Parameters<typeof getImageUrl>[0]) =>
    image ? getImageUrl(image, 960, 540) : undefined;

  const globalSlots = resolveActiveBanners({
    sanityBanners,
    koakademyAnnouncements,
    emergencyAlert: siteSettings.emergencyAlert,
    enrollmentStatus,
    context: { pathname: "/courses" },
    resolveImageUrl: resolveImage,
  });

  const levels: AcademicLevel[] = ["ched", "shs", "tesda", "short"];
  const bannersByCategory: Record<string, ResolvedBanner[]> = {
    all: globalSlots.courseCallouts,
  };

  for (const level of levels) {
    const levelSlots = resolveActiveBanners({
      sanityBanners,
      koakademyAnnouncements,
      emergencyAlert: siteSettings.emergencyAlert,
      enrollmentStatus,
      context: { pathname: "/courses", level },
      resolveImageUrl: resolveImage,
    });
    bannersByCategory[level] = levelSlots.courseCallouts;
  }

  return (
    <>
      <CollegeHeader
        settings={siteSettings}
        topBanners={globalSlots.topRibbons}
        enrollmentStatus={enrollmentStatus}
      />

      <main className="min-h-screen w-full pt-36 pb-20 bg-background text-foreground">
        <section className="mx-auto w-full max-w-[1240px] px-6 sm:px-8 pt-8 pb-12 sm:pb-16 border-b border-border/60">
          <div className="max-w-3xl flex flex-col gap-4">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Academic Prospectus · DCCP Baguio City
            </span>

            <h1 className="font-serif text-4xl sm:text-6xl md:text-7xl font-normal tracking-tight text-foreground leading-[1.08]">
              Disciplines &amp; Programs.
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground font-light max-w-xl leading-relaxed">
              College degrees, senior high tracks, TESDA qualifications, and short
              courses. College &amp; TESDA support online enrollment; Senior High
              School offers direct custom admissions counseling.
            </p>
          </div>
        </section>

        <section
          id="curriculum-index"
          aria-labelledby="program-directory-heading"
          className="w-full"
        >
          <div className="mx-auto w-full max-w-[1240px] px-6 sm:px-8 py-10 sm:py-16">
            <CourseCatalog
              courses={courses}
              initialCategory={initialCategory}
              enrollmentStatus={enrollmentStatus}
              bannersByCategory={bannersByCategory}
              contact={{ phone: primaryContact?.phone, email: primaryContact?.email }}
            />
          </div>
        </section>
      </main>

      <FloatingOfferBanner
        floatingCards={globalSlots.floatingCards}
        modals={globalSlots.modals}
      />

      <FooterSection settings={siteSettings} />
    </>
  );
}

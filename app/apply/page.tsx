import type { Metadata } from "next";

import EnrollmentChecklist from "@/components/admissions/enrollment-checklist";
import ApplyInterstitial from "@/components/apply-interstitial";
import CollegeHeader from "@/components/college-header";
import FooterSection from "@/components/footer-section";
import { loadPageBanners } from "@/lib/banners/data";
import { fetchSettings } from "@/lib/sanity/queries";
import type { Settings } from "@/lib/sanity/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Apply Now | Data Center College",
  description:
    "Start your College or TESDA online enrollment or submit a Senior High School custom inquiry at Data Center College of The Philippines.",
};

export default async function ApplyPage({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [settings, resolvedParams] = await Promise.all([
    fetchSettings(),
    searchParams ?? Promise.resolve(undefined),
  ]);

  const requestedType =
    typeof resolvedParams?.type === "string" ? resolvedParams.type : undefined;
  const requestedCourse =
    typeof resolvedParams?.course === "string" ? resolvedParams.course : undefined;
  const requestedProgram =
    typeof resolvedParams?.program === "string" ? resolvedParams.program : undefined;

  const { banners, enrollmentStatus } = await loadPageBanners(
    { pathname: "/apply" },
    settings,
  );

  const siteSettings: Settings = settings ?? {
    _id: "default",
    _type: "settings",
    siteTitle: "Data Center College of The Philippines",
    shortTitle: "Data Center College",
  };

  return (
    <>
      <CollegeHeader
        settings={siteSettings}
        topBanners={banners.topRibbons}
        enrollmentStatus={enrollmentStatus}
      />

      <main className="w-full flex flex-col items-center gap-10 pt-36 pb-20 min-h-screen px-4">
        <ApplyInterstitial
          requestedType={requestedType}
          requestedCourse={requestedCourse}
          requestedProgram={requestedProgram}
          enrollmentStatus={enrollmentStatus}
        />

        <div className="w-full max-w-3xl">
          <EnrollmentChecklist
            defaultTrack={
              requestedType?.toLowerCase() === "shs"
                ? "shs"
                : requestedType?.toLowerCase() === "tesda"
                  ? "tesda"
                  : "freshman"
            }
            courseCode={requestedCourse}
            courseTitle={requestedProgram}
          />
        </div>
      </main>

      <FooterSection settings={siteSettings} />
    </>
  );
}

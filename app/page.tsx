import {
  fetchCourses,
  fetchLatestPosts,
  fetchSettings,
} from "@/lib/sanity/queries";
import type { Settings } from "@/lib/sanity/types";

// Revalidate page every 60 seconds to pick up new Sanity content
export const revalidate = 60;

import HomepagePathfinderSection from "@/components/admissions/homepage-pathfinder-section";
import CourseOfferBanner from "@/components/banners/course-offer-banner";
import FloatingOfferBanner from "@/components/banners/floating-offer-banner";
import CampusEventsSection from "@/components/engagement/campus-events-section";
import CampusPulseStrip from "@/components/engagement/campus-pulse-strip";
import CTASection from "@/components/cta-section";
import AboutSection from "@/components/about-section";
import CollegeHeader from "@/components/college-header";
import CollegeHero from "@/components/college-hero";
import ContactSection from "@/components/contact-section";
import CoursesAndProgramsSection from "@/components/courses-programs-section";
import FAQSection from "@/components/faq-section";
import FooterSection from "@/components/footer-section";
import NewsAnnouncementsSection from "@/components/news-announcements-section";
import { loadPageBanners } from "@/lib/banners/data";
import { fetchUnifiedCampusEvents } from "@/lib/events/unified-events";

export default async function LandingPage() {
  let newsArticles: Awaited<ReturnType<typeof fetchLatestPosts>> = [];
  let settings: Settings | null = null;
  let courses: Awaited<ReturnType<typeof fetchCourses>> = [];

  try {
    [newsArticles, settings, courses] = await Promise.all([
      fetchLatestPosts(4),
      fetchSettings(),
      fetchCourses(),
    ]);
  } catch (error) {
    console.error("Error fetching Sanity data:", error);
    // Continue with empty data if Sanity is unavailable
  }

  const [{ banners, enrollmentStatus }, campusEvents] = await Promise.all([
    loadPageBanners({ pathname: "/" }, settings),
    fetchUnifiedCampusEvents(6),
  ]);

  // Provide default values if settings are not available
  const siteSettings: Settings = settings ?? {
    _id: "default",
    _type: "settings",
    siteTitle: "Data Center College of The Philippines of Baguio City, Inc.",
    shortTitle: "Data Center College",
    tagline:
      "Empowering the next generation of IT professionals, business leaders, and innovators",
  };

  return (
    <>
      <CollegeHeader
        settings={siteSettings}
        topBanners={banners.topRibbons}
        enrollmentStatus={enrollmentStatus}
      />
      <CollegeHero settings={siteSettings} enrollmentStatus={enrollmentStatus} />
      <CampusPulseStrip enrollmentStatus={enrollmentStatus} />
      {banners.courseCallouts.length > 0 ? (
        <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 md:px-8 pt-6">
          <CourseOfferBanner banners={banners.courseCallouts} />
        </div>
      ) : null}
      <NewsAnnouncementsSection articles={newsArticles} />
      <CampusEventsSection
        events={campusEvents}
        schoolYear={enrollmentStatus.school_year}
        semester={enrollmentStatus.semester}
      />
      <AboutSection settings={siteSettings} />
      <CoursesAndProgramsSection
        courses={courses}
        enrollmentStatus={enrollmentStatus}
        contact={{
          phone:
            siteSettings.contactDirectory?.find((c) => Boolean(c.phone))?.phone ??
            siteSettings.contactDirectory?.[0]?.phone,
          email:
            siteSettings.contactDirectory?.find((c) => Boolean(c.email))?.email ??
            siteSettings.contactDirectory?.[0]?.email,
        }}
      />
      <HomepagePathfinderSection
        courses={courses}
        enrollmentStatus={enrollmentStatus}
      />
      {/*<FacultyStaffSection />*/}
      <div id="faq-journey" className="w-full">
        <FAQSection />
        <ContactSection settings={siteSettings} />
        <CTASection settings={siteSettings} />
        <FooterSection settings={siteSettings} />
      </div>
      <FloatingOfferBanner
        floatingCards={banners.floatingCards}
        modals={banners.modals}
      />
    </>
  );
}

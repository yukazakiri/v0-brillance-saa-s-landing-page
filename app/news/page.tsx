import type { Metadata } from "next";

import CourseOfferBanner from "@/components/banners/course-offer-banner";
import FloatingOfferBanner from "@/components/banners/floating-offer-banner";
import CollegeHeader from "@/components/college-header";
import CampusEventsSection from "@/components/engagement/campus-events-section";
import CampusPollCard from "@/components/engagement/campus-poll-card";
import FooterSection from "@/components/footer-section";
import NewsPageContent from "@/components/news-page-content";
import { loadPageBanners } from "@/lib/banners/data";
import { fetchUnifiedCampusEvents } from "@/lib/events/unified-events";
import { getFacebookPosts } from "@/lib/facebook";
import { combineAndSortPosts } from "@/lib/unified-posts";
import { buildImageUrl } from "@/lib/sanity/image";
import { fetchAllPosts, fetchSettings } from "@/lib/sanity/queries";
import type { Article, Settings } from "@/lib/sanity/types";

// Revalidate page every 60 seconds to pick up new Sanity content
export const revalidate = 60;

function getSiteBaseUrl() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (siteUrl) return siteUrl.replace(/\/+$/, "");
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "https://dccp.edu.ph";
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchSettings();
  const baseUrl = getSiteBaseUrl();
  const siteName = settings?.shortTitle || "DCCP";
  const title = `News & Updates | ${siteName}`;
  const description =
    settings?.defaultSeo?.metaDescription ||
    settings?.tagline ||
    "Read the latest official news, announcements, stories, and campus updates from Data Center College of the Philippines.";
  const imageUrl =
    buildImageUrl(settings?.defaultSeo?.shareImage) ||
    `${baseUrl}/hero-images/maincampus.png`;

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    alternates: { canonical: `${baseUrl}/news` },
    openGraph: {
      type: "website",
      locale: "en_PH",
      url: `${baseUrl}/news`,
      title,
      description,
      siteName,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${siteName} News and Updates`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
      creator: "@dccp_baguio",
    },
  };
}

export default async function NewsPage() {
  const [articles, settings, facebookPostsResult, campusEvents] = await Promise.all([
    fetchAllPosts().catch((error) => {
      console.error("Error fetching Sanity news:", error);
      return [] as Article[];
    }),
    fetchSettings().catch((error) => {
      console.error("Error fetching site settings:", error);
      return null;
    }),
    getFacebookPosts({ limit: 10 }).catch((error) => {
      console.error("Error fetching Facebook news:", error);
      return { posts: [] };
    }),
    fetchUnifiedCampusEvents(6).catch(() => []),
  ]);

  const { banners, enrollmentStatus } = await loadPageBanners(
    { pathname: "/news" },
    settings,
  );

  const siteSettings: Settings = settings ?? {
    _id: "default",
    _type: "settings",
    siteTitle: "Data Center College of The Philippines of Baguio City, Inc.",
    shortTitle: "Data Center College",
    tagline:
      "Empowering the next generation of IT professionals, business leaders, and innovators",
  };

  const unifiedPosts = combineAndSortPosts(articles, facebookPostsResult.posts);

  return (
    <>
      <CollegeHeader
        settings={siteSettings}
        topBanners={banners.topRibbons}
        enrollmentStatus={enrollmentStatus}
      />
      {banners.courseCallouts.length > 0 ? (
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 pt-32">
          <CourseOfferBanner banners={banners.courseCallouts} />
        </div>
      ) : null}
      <NewsPageContent posts={unifiedPosts} settings={siteSettings} />
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 md:px-8 pb-12">
        <CampusPollCard />
      </div>
      <CampusEventsSection
        events={campusEvents}
        schoolYear={enrollmentStatus.school_year}
        semester={enrollmentStatus.semester}
      />
      <FloatingOfferBanner
        floatingCards={banners.floatingCards}
        modals={banners.modals}
      />
      <FooterSection settings={siteSettings} />
    </>
  );
}

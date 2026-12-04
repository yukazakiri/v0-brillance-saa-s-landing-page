import type { Metadata } from "next"

import StudentPortalLanding from "@/components/portal/student-portal-landing"
import {
  DCCP_HUB_LATEST_RELEASE_URL,
  DCCP_HUB_SITE_URL,
  DCCP_PORTAL_URL,
  fetchDccpHubRelease,
} from "@/lib/dccp-hub-release"
import { PORTAL_FAQS } from "@/lib/portal-content"
import { buildImageUrl } from "@/lib/sanity/image"
import { fetchSettings, fetchStudentPortalPage } from "@/lib/sanity/queries"
import type { Settings } from "@/lib/sanity/types"
import {
  getAbsoluteUrl,
  getSiteBaseUrl,
  getTwitterHandle,
} from "@/lib/seo"

export const revalidate = 300

const DEFAULT_TITLE = "DCCP Portal & Mobile App (Beta) — DCCPHub"
const DEFAULT_DESCRIPTION =
  "Official Data Center College of the Philippines student portal & DCCP Hub Android Beta app. Check grades, GWA, tuition & schedules. iOS & Windows coming soon."

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    fetchStudentPortalPage(),
    fetchSettings(),
  ])

  const portalPageUrl = getAbsoluteUrl("/portal")
  const title = page?.seo?.metaTitle || DEFAULT_TITLE
  const description = page?.seo?.metaDescription || DEFAULT_DESCRIPTION
  const ogImage =
    buildImageUrl(page?.seo?.shareImage) ||
    getAbsoluteUrl("/images/dccp-hub/og-image.png")
  const twitterHandle = getTwitterHandle(settings)
  const shouldIndex = !page?.seo?.noIndex

  return {
    title,
    description,
    applicationName: "DCCPHub",
    category: "education",
    keywords: [
      "DCCP portal",
      "DCCPHub",
      "DCCP Hub",
      "DCCP student portal",
      "DCCP portal login",
      "DCCP portal mobile app",
      "DCCP mobile app",
      "DCCP Android app",
      "DCCP Hub beta",
      "Data Center College of the Philippines portal",
      "Data Center College of the Philippines Baguio",
      "DCCP Baguio grades",
      "DCCP tuition SOA",
      "KoAkademy Mobile DCCP",
      "hub.dccp.edu.ph",
      "portal.dccp.edu.ph",
    ],
    alternates: {
      canonical: portalPageUrl,
      languages: {
        "en-PH": portalPageUrl,
        "x-default": portalPageUrl,
      },
    },
    openGraph: {
      type: "website",
      locale: "en_PH",
      url: portalPageUrl,
      siteName: settings?.shortTitle || "Data Center College of the Philippines",
      title: `${title} | DCCP`,
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: "DCCPHub Student Portal and DCCP Hub Android Beta Mobile App showing grades and tuition screens",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | DCCP`,
      description,
      creator: twitterHandle,
      images: [ogImage],
    },
    robots: {
      index: shouldIndex,
      follow: shouldIndex,
      googleBot: {
        index: shouldIndex,
        follow: shouldIndex,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  }
}

export default async function PortalPage() {
  const [page, settings, release] = await Promise.all([
    fetchStudentPortalPage(),
    fetchSettings(),
    fetchDccpHubRelease(),
  ])

  const siteSettings: Settings = settings ?? {
    _id: "default",
    _type: "settings",
    siteTitle: "Data Center College of the Philippines of Baguio City, Inc.",
    shortTitle: "DCCP",
  }

  const baseUrl = getSiteBaseUrl()
  const portalPageUrl = getAbsoluteUrl("/portal")
  const portalHref =
    page?.accessInfo?.accessLink ||
    page?.hero?.ctas?.find((cta) => cta.url)?.url ||
    DCCP_PORTAL_URL
  const ogImageUrl = getAbsoluteUrl("/images/dccp-hub/og-image.png")

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollegeOrUniversity",
        "@id": `${baseUrl}#org`,
        name: "Data Center College of the Philippines of Baguio City, Inc.",
        alternateName: ["DCCP", "Data Center College of the Philippines", "DCCP Baguio"],
        url: baseUrl,
        logo: getAbsoluteUrl("/android-chrome-512x512.png"),
        sameAs: [DCCP_HUB_SITE_URL, portalHref],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Baguio City",
          addressCountry: "PH",
        },
      },
      {
        "@type": "WebPage",
        "@id": `${portalPageUrl}#webpage`,
        url: portalPageUrl,
        name: DEFAULT_TITLE,
        description: DEFAULT_DESCRIPTION,
        inLanguage: "en-PH",
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: ogImageUrl,
          width: 1200,
          height: 630,
        },
        breadcrumb: { "@id": `${portalPageUrl}#breadcrumb` },
        about: [
          { "@id": `${portalPageUrl}#webapp` },
          { "@id": `${DCCP_HUB_SITE_URL}#app` },
        ],
        publisher: { "@id": `${baseUrl}#org` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${portalPageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: baseUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "DCCPHub Student Portal & Mobile App",
            item: portalPageUrl,
          },
        ],
      },
      {
        "@type": "WebApplication",
        "@id": `${portalPageUrl}#webapp`,
        name: "DCCPHub Student Portal",
        alternateName: ["DCCP Portal", "DCCP Student Portal", "portal.dccp.edu.ph"],
        description:
          "Official web student portal of Data Center College of the Philippines for classes, schedules, grades, attendance, tuition, and campus announcements.",
        url: portalHref,
        sameAs: [portalPageUrl, DCCP_HUB_SITE_URL],
        applicationCategory: "EducationalApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires modern web browser",
        inLanguage: "en-PH",
        screenshot: getAbsoluteUrl("/images/student-portal-dashboard.png"),
        featureList: [
          "Class schedules and calendar",
          "Real-time grades and GWA",
          "Attendance and enrollment tracking",
          "Tuition balances and announcements",
        ],
        publisher: { "@id": `${baseUrl}#org` },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "PHP",
        },
      },
      {
        "@type": "MobileApplication",
        "@id": `${DCCP_HUB_SITE_URL}#app`,
        name: "DCCP Hub",
        alternateName: [
          "DCCP Portal App",
          "DCCP Mobile App",
          "DCCP Student Portal App",
          "DCCPHub Android Beta",
        ],
        description: DEFAULT_DESCRIPTION,
        url: DCCP_HUB_SITE_URL,
        sameAs: [portalPageUrl, release.releasesUrl],
        operatingSystem: "Android",
        applicationCategory: "EducationalApplication",
        inLanguage: "en-PH",
        softwareVersion: release.version || "Beta",
        ...(release.publishedAt ? { datePublished: release.publishedAt } : {}),
        releaseNotes:
          "Beta Access open for Android. iOS and Windows versions are coming soon.",
        downloadUrl: release.apkUrl || DCCP_HUB_LATEST_RELEASE_URL,
        installUrl: DCCP_HUB_SITE_URL,
        image: ogImageUrl,
        screenshot: [
          getAbsoluteUrl("/images/dccp-hub/grades-overview.jpg"),
          getAbsoluteUrl("/images/dccp-hub/grades-checklist.jpg"),
          getAbsoluteUrl("/images/dccp-hub/tuition-finance.jpg"),
          getAbsoluteUrl("/images/dccp-hub/tuition-history.jpg"),
        ],
        featureList: [
          "Live Term GWA & Dean's list standing",
          "Official PDF grade slip & What-If planner",
          "Curriculum checklist & retake history",
          "Tuition balance, installments & Statement of Account (SOA) PDF",
          "Server-locked to DCCP with Google Passkeys",
        ],
        publisher: { "@id": `${baseUrl}#org` },
        author: { "@id": `${baseUrl}#org` },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "PHP",
        },
      },
      {
        "@type": "HowTo",
        "@id": `${portalPageUrl}#howto-android`,
        name: "How to install the DCCP Hub Android Beta app",
        description:
          "Install the official DCCP Hub Android Beta APK for Data Center College of the Philippines in three steps.",
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "Download the Beta APK",
            text: "Tap Download Beta APK on your Android phone (or visit hub.dccp.edu.ph) and open the file once downloaded.",
            url: release.apkUrl || DCCP_HUB_LATEST_RELEASE_URL,
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: "Allow browser installs",
            text: "If Android prompts you, allow installs from your browser or file manager.",
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: "Sign in with your DCCP account",
            text: "Open DCCP Hub and log in with your DCCP student credentials or Google Passkey.",
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${portalPageUrl}#faq`,
        mainEntity: PORTAL_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <StudentPortalLanding page={page} settings={siteSettings} release={release} />
    </>
  )
}

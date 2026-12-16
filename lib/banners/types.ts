import type { Course, SanityImage } from "@/lib/sanity/types";

export type BannerPlacement =
  | "top-ribbon"
  | "course-callout"
  | "floating-card"
  | "modal";

export type BannerTheme =
  | "enrollment"
  | "shs-inquiry"
  | "scholarship"
  | "deadline"
  | "urgent";

export type BannerScope =
  | "global"
  | "homepage"
  | "level"
  | "courses"
  | "routes";

export type BannerCtaActionType =
  | "online_enrollment"
  | "custom_inquiry"
  | "course_page"
  | "custom_url";

export type BannerKoakademySync =
  | "none"
  | "require_online_enrollment_open"
  | "require_college_open"
  | "require_tesda_open"
  | "require_course_code_open";

export type BannerClosedFallbackMode = "hide" | "switch_to_inquiry";

export type AcademicLevel = Course["category"];

export type SanityCampaignBanner = {
  _id: string;
  _type: "campaignBanner";
  title: string;
  eyebrow?: string;
  headline: string;
  message?: string;
  badgeText?: string;
  ctaLabel?: string;
  ctaActionType?: BannerCtaActionType;
  ctaLevel?: AcademicLevel;
  ctaCourseCode?: string;
  ctaUrl?: string;
  secondaryCtaLabel?: string;
  secondaryCtaUrl?: string;
  image?: SanityImage;
  placement: BannerPlacement;
  theme: BannerTheme;
  dismissible?: boolean;
  frequencyDays?: number;
  scope: BannerScope;
  targetLevels?: AcademicLevel[];
  targetCourses?: Array<{
    _id: string;
    slug?: string;
    code?: string;
    title?: string;
  }>;
  targetRoutes?: string[];
  isActive?: boolean;
  priority?: number;
  startsAt?: string;
  endsAt?: string;
  showCountdown?: boolean;
  koakademySync?: BannerKoakademySync;
  koakademyCourseCodes?: string[];
  closedFallbackMode?: BannerClosedFallbackMode;
};

export type InquiryPreset = {
  level?: AcademicLevel;
  courseCode?: string;
  courseTitle?: string;
  source?: string;
  mode?: "shs_inquiry" | "waitlist" | "general_inquiry";
};

export type ResolvedBanner = {
  id: string;
  source: "sanity-campaign" | "koakademy" | "sanity-emergency";
  title: string;
  eyebrow?: string;
  headline: string;
  message?: string;
  badgeText?: string;
  ctaLabel?: string;
  ctaHref?: string;
  ctaActionType: BannerCtaActionType;
  inquiryPreset?: InquiryPreset;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  imageUrl?: string;
  imageAlt?: string;
  placement: BannerPlacement;
  theme: BannerTheme;
  dismissible: boolean;
  frequencyDays: number;
  priority: number;
  endsAt?: string;
  showCountdown: boolean;
};

export type BannerMatchContext = {
  pathname: string;
  level?: AcademicLevel;
  courseId?: string;
  courseSlug?: string;
  courseCode?: string;
};

export type ResolvedBannerSlots = {
  topRibbons: ResolvedBanner[];
  courseCallouts: ResolvedBanner[];
  floatingCards: ResolvedBanner[];
  modals: ResolvedBanner[];
};

export type CourseEnrollmentAction = {
  mode: "online_portal" | "custom_inquiry" | "waitlist_inquiry";
  label: string;
  sublabel: string;
  href?: string;
  inquiryPreset: InquiryPreset;
};

export type CourseEnrollmentBadge = {
  label: string;
  detail?: string;
  tone: "open" | "shs" | "inquiry" | "closed";
  pulse?: boolean;
};

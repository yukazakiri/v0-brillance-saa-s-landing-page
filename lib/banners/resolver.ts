import type {
  KoakademyEnrollmentStatus,
  KoakademyOpenCourse,
  KoakademyPublicAnnouncement,
} from "@/lib/koakademy/types";
import type { Course, EmergencyAlert } from "@/lib/sanity/types";

import type {
  AcademicLevel,
  BannerCtaActionType,
  BannerMatchContext,
  BannerPlacement,
  BannerTheme,
  CourseEnrollmentAction,
  CourseEnrollmentBadge,
  ResolvedBanner,
  ResolvedBannerSlots,
  SanityCampaignBanner,
} from "./types";

const DEFAULT_PORTAL_URL = "https://portal.dccp.edu.ph";

function stripHtml(value: string): string {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function normalizePathname(pathname: string): string {
  if (!pathname) return "/";
  const cleaned = pathname.split("?")[0].replace(/\/+$/, "");
  return cleaned === "" ? "/" : cleaned;
}

function isWithinSchedule(
  startsAt?: string | null,
  endsAt?: string | null,
  now: Date = new Date(),
): boolean {
  const nowMs = now.getTime();
  if (startsAt) {
    const startMs = Date.parse(startsAt);
    if (!Number.isNaN(startMs) && startMs > nowMs) {
      return false;
    }
  }
  if (endsAt) {
    const endMs = Date.parse(endsAt);
    if (!Number.isNaN(endMs) && endMs < nowMs) {
      return false;
    }
  }
  return true;
}

export function buildEnrollmentApplyHref(options: {
  level?: AcademicLevel;
  courseCode?: string;
  courseTitle?: string;
}): string {
  const params = new URLSearchParams();
  if (options.level === "ched") {
    params.set("type", "college");
  } else if (options.level === "tesda") {
    params.set("type", "tesda");
  } else if (options.level === "shs") {
    params.set("type", "shs");
  } else if (options.level === "short") {
    params.set("type", "short");
  }

  if (options.courseCode) {
    params.set("course", options.courseCode.trim().toUpperCase());
  }
  if (options.courseTitle) {
    params.set("program", options.courseTitle.trim());
  }

  const query = params.toString();
  return query ? `/apply?${query}` : "/apply";
}

export function buildPortalEnrollmentUrl(options: {
  portalUrl?: string;
  type?: "college" | "tesda" | null;
  courseCode?: string | null;
  programTitle?: string | null;
}): string {
  const base = (options.portalUrl || DEFAULT_PORTAL_URL).replace(/\/+$/, "");
  const params = new URLSearchParams();
  if (options.type === "college" || options.type === "tesda") {
    params.set("type", options.type);
  }
  if (options.courseCode && options.courseCode.trim().length > 0) {
    params.set("course", options.courseCode.trim().toUpperCase());
  }
  if (options.programTitle && options.programTitle.trim().length > 0) {
    params.set("program", options.programTitle.trim());
  }
  const query = params.toString();
  return `${base}/enrollment${query ? `?${query}` : ""}`;
}

function normalizeCourseMatchKey(value?: string | null): string {
  if (!value) return "";
  return value
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .toLowerCase();
}

export function matchKoakademyOpenCourse(
  course: Pick<Course, "category" | "code" | "credential"> & { title?: string },
  status: KoakademyEnrollmentStatus | null | undefined,
): KoakademyOpenCourse | undefined {
  if (!status?.open_courses?.length) return undefined;

  const codeKey = course.code?.trim().toUpperCase();
  const credentialKey = course.credential?.trim().toUpperCase();
  const titleKey = normalizeCourseMatchKey(course.title);

  // 1. Exact course code match
  if (codeKey) {
    const byCode = status.open_courses.find(
      (open) => open.code.trim().toUpperCase() === codeKey,
    );
    if (byCode) return byCode;
  }

  // 2. Credential code match (e.g., BSIT)
  if (credentialKey) {
    const byCredential = status.open_courses.find(
      (open) => open.code.trim().toUpperCase() === credentialKey,
    );
    if (byCredential) return byCredential;
  }

  // 3. Normalized title match (handles parenthetical suffixes like "(DHRT)")
  if (titleKey) {
    const byTitle = status.open_courses.find(
      (open) => normalizeCourseMatchKey(open.title) === titleKey,
    );
    if (byTitle) return byTitle;
  }

  return undefined;
}

export function isCourseOpenInKoakademy(
  course: Pick<Course, "category" | "code" | "credential"> & { title?: string },
  status: KoakademyEnrollmentStatus | null | undefined,
): boolean {
  if (course.category === "shs" || course.category === "short") {
    return false;
  }

  if (!status || status.source === "fallback") {
    return true;
  }

  if (status.portal_maintenance || !status.online_enrollment_enabled) {
    return false;
  }

  const levelOpen =
    course.category === "tesda"
      ? status.tesda_enrollment_enabled
      : status.college_enrollment_enabled;

  if (!levelOpen) {
    return false;
  }

  // When Koakademy returns explicit open courses, verify this specific course is among them
  if (status.open_courses.length > 0) {
    return Boolean(matchKoakademyOpenCourse(course, status));
  }

  if (status.open_course_codes.length > 0 && course.code) {
    return status.open_course_codes.includes(course.code.trim().toUpperCase());
  }

  return true;
}

export function resolveCourseEnrollmentAction(
  course: Pick<
    Course,
    "title" | "category" | "code" | "credential" | "enrollmentCtaMode" | "cta"
  >,
  status: KoakademyEnrollmentStatus | null | undefined,
): CourseEnrollmentAction {
  // Senior High School NEVER uses Koakademy online enrollment -> always Custom Inquiry
  if (course.category === "shs" || course.enrollmentCtaMode === "custom_inquiry") {
    const isShs = course.category === "shs";
    return {
      mode: "custom_inquiry",
      label: isShs ? "Inquire for Senior High" : "Request Course Inquiry",
      sublabel: isShs
        ? "SHS admissions & DepEd voucher counseling handled directly by our admissions desk."
        : "Get personalized schedule, fees, and admissions guidance from our Baguio team.",
      inquiryPreset: {
        level: course.category,
        courseCode: course.code,
        courseTitle: course.title,
        source: `course:${course.code || course.title}`,
        mode: isShs ? "shs_inquiry" : "general_inquiry",
      },
    };
  }

  if (course.category === "short" && course.enrollmentCtaMode !== "online_portal") {
    return {
      mode: "custom_inquiry",
      label: "Inquire & Reserve Slot",
      sublabel: "Short course intakes open per batch. Reserve your seat with admissions.",
      inquiryPreset: {
        level: "short",
        courseCode: course.code,
        courseTitle: course.title,
        source: `course:${course.code || course.title}`,
        mode: "general_inquiry",
      },
    };
  }

  const matchedOpenCourse = matchKoakademyOpenCourse(course, status);
  const isOpen = isCourseOpenInKoakademy(course, status);

  if (!isOpen && status?.source === "live") {
    return {
      mode: "waitlist_inquiry",
      label: "Notify Me When Enrollment Opens",
      sublabel: `${status.semester} (${status.school_year}) online enrollment is currently closed for this program. Leave your details for priority updates.`,
      inquiryPreset: {
        level: course.category,
        courseCode: course.code,
        courseTitle: course.title,
        source: `waitlist:${course.code || course.title}`,
        mode: "waitlist",
      },
    };
  }

  const effectiveLevel: AcademicLevel =
    matchedOpenCourse?.curriculum_kind === "tesda_qualification"
      ? "tesda"
      : course.category;

  const defaultApplyHref = buildEnrollmentApplyHref({
    level: effectiveLevel,
    courseCode: matchedOpenCourse?.code || course.code,
    courseTitle: course.title,
  });

  const customCtaUrl = course.cta?.url?.trim();
  const isGenericApplyOrEnrollmentUrl =
    !customCtaUrl ||
    /^\/apply(\?.*)?$/i.test(customCtaUrl) ||
    /^https?:\/\/(www\.)?dccp\.edu\.ph\/apply(\?.*)?$/i.test(customCtaUrl) ||
    /^https?:\/\/portal\.dccp\.edu\.ph\/enrollment(\?.*)?$/i.test(customCtaUrl);

  return {
    mode: "online_portal",
    label: course.cta?.label || "Enroll Online",
    sublabel:
      status?.source === "live"
        ? `Online enrollment is open for ${status.semester}, SY ${status.school_year}.`
        : "Continue to our secure DCCP student portal to complete online enrollment.",
    href: isGenericApplyOrEnrollmentUrl ? defaultApplyHref : customCtaUrl,
    inquiryPreset: {
      level: effectiveLevel,
      courseCode: matchedOpenCourse?.code || course.code,
      courseTitle: course.title,
      source: `course:${matchedOpenCourse?.code || course.code || course.title}`,
      mode: "general_inquiry",
    },
  };
}

export function resolveCourseEnrollmentBadge(
  course: Pick<Course, "category" | "code" | "credential" | "enrollmentCtaMode"> & {
    title?: string;
  },
  status: KoakademyEnrollmentStatus | null | undefined,
): CourseEnrollmentBadge {
  if (course.category === "shs") {
    return {
      label: "SHS Inquiry Open",
      detail: "DepEd Vouchers Accepted",
      tone: "shs",
      pulse: true,
    };
  }

  if (course.enrollmentCtaMode === "custom_inquiry" || course.category === "short") {
    return {
      label: "Accepting Inquiries",
      tone: "inquiry",
    };
  }

  if (!status || status.source === "fallback") {
    return {
      label: "Online Enrollment",
      tone: "open",
    };
  }

  if (isCourseOpenInKoakademy(course, status)) {
    return {
      label: "Enrollment Open",
      detail: `${status.semester} · SY ${status.school_year}`,
      tone: "open",
      pulse: true,
    };
  }

  return {
    label: "Notify Me · Next Intake",
    tone: "closed",
  };
}

function matchesCampaignScope(
  banner: SanityCampaignBanner,
  context: BannerMatchContext,
): boolean {
  const path = normalizePathname(context.pathname);

  switch (banner.scope) {
    case "global":
      return true;
    case "homepage":
      return path === "/";
    case "level": {
      if (!banner.targetLevels || banner.targetLevels.length === 0) return false;
      if (context.level) {
        return banner.targetLevels.includes(context.level);
      }
      // Show SHS/College/TESDA level banners on /courses catalog overview as well when no filter is picked
      return path === "/courses";
    }
    case "courses": {
      if (!banner.targetCourses || banner.targetCourses.length === 0) return false;
      return banner.targetCourses.some((ref) => {
        if (context.courseId && ref._id === context.courseId) return true;
        if (context.courseSlug && ref.slug && ref.slug === context.courseSlug) return true;
        if (
          context.courseCode &&
          ref.code &&
          ref.code.toUpperCase() === context.courseCode.toUpperCase()
        ) {
          return true;
        }
        return false;
      });
    }
    case "routes": {
      if (!banner.targetRoutes || banner.targetRoutes.length === 0) return false;
      return banner.targetRoutes.some((route) => {
        const normalizedRoute = normalizePathname(route);
        return path === normalizedRoute || (normalizedRoute !== "/" && path.startsWith(`${normalizedRoute}/`));
      });
    }
    default:
      return false;
  }
}

function evaluateKoakademySync(
  banner: SanityCampaignBanner,
  status: KoakademyEnrollmentStatus | null | undefined,
): "pass" | "closed" {
  const syncMode = banner.koakademySync || "none";
  if (syncMode === "none") return "pass";

  // When Koakademy live API is unreachable, fall back gracefully without hiding Sanity banners
  if (!status || status.source === "fallback") {
    return "pass";
  }

  if (status.portal_maintenance || !status.online_enrollment_enabled) {
    return "closed";
  }

  switch (syncMode) {
    case "require_online_enrollment_open":
      return status.college_enrollment_enabled || status.tesda_enrollment_enabled
        ? "pass"
        : "closed";
    case "require_college_open":
      return status.college_enrollment_enabled ? "pass" : "closed";
    case "require_tesda_open":
      return status.tesda_enrollment_enabled ? "pass" : "closed";
    case "require_course_code_open": {
      const requiredCodes = (banner.koakademyCourseCodes || [])
        .map((c) => c.trim().toUpperCase())
        .filter(Boolean);
      if (requiredCodes.length === 0) {
        return status.open_course_codes.length > 0 ? "pass" : "closed";
      }
      const hasAnyOpen = requiredCodes.some((code) =>
        status.open_course_codes.includes(code),
      );
      return hasAnyOpen ? "pass" : "closed";
    }
    default:
      return "pass";
  }
}

function mapKoakademyAnnouncement(
  item: KoakademyPublicAnnouncement,
  portalUrl: string,
): ResolvedBanner {
  const placement: BannerPlacement =
    item.display_mode === "modal"
      ? "modal"
      : item.display_mode === "toast"
        ? "floating-card"
        : "top-ribbon";

  const theme: BannerTheme =
    item.type === "danger" || item.priority === "urgent"
      ? "urgent"
      : item.type === "warning" || item.type === "maintenance"
        ? "deadline"
        : item.type === "success"
          ? "scholarship"
          : "enrollment";

  const priorityMap: Record<string, number> = {
    urgent: 95,
    high: 80,
    medium: 60,
    low: 40,
  };

  let resolvedHref: string | undefined;
  let ctaActionType: BannerCtaActionType = "custom_url";
  if (item.link) {
    if (item.link.startsWith("http://") || item.link.startsWith("https://")) {
      resolvedHref = item.link;
    } else if (item.link === "/enrollment") {
      resolvedHref = "/apply";
      ctaActionType = "online_enrollment";
    } else if (item.link.startsWith("/")) {
      resolvedHref = `${portalUrl.replace(/\/+$/, "")}${item.link}`;
    }
  }

  return {
    id: `koakademy-${item.id}`,
    source: "koakademy",
    title: item.title,
    eyebrow:
      item.type === "enrollment"
        ? "Live Portal Update"
        : item.type === "maintenance"
          ? "Portal Maintenance"
          : item.type === "danger" || item.priority === "urgent"
            ? "Campus Advisory"
            : "School Notice",
    headline: item.title,
    message: stripHtml(item.content),
    ctaLabel: item.action_label || (resolvedHref ? "Learn More" : undefined),
    ctaHref: resolvedHref,
    ctaActionType,
    placement,
    theme,
    dismissible: !item.requires_acknowledgment,
    frequencyDays: 1,
    priority: priorityMap[item.priority] ?? 60,
    endsAt: item.ends_at ?? undefined,
    showCountdown: false,
  };
}

function mapEmergencyAlert(alert: EmergencyAlert): ResolvedBanner {
  const theme: BannerTheme =
    alert.severity === "emergency" || alert.severity === "urgent"
      ? "urgent"
      : alert.severity === "reminder"
        ? "deadline"
        : "enrollment";

  return {
    id: `sanity-emergency-${alert.startTime || alert.message?.slice(0, 24) || "global"}`,
    source: "sanity-emergency",
    title: "Campus Alert",
    eyebrow:
      alert.severity === "emergency"
        ? "Emergency Advisory"
        : alert.severity === "urgent"
          ? "Urgent Notice"
          : "Campus Advisory",
    headline: alert.message || "Important campus advisory.",
    ctaLabel: alert.linkLabel || (alert.linkUrl ? "Read Details" : undefined),
    ctaHref: alert.linkUrl,
    ctaActionType: "custom_url",
    placement: "top-ribbon",
    theme,
    dismissible: alert.severity !== "emergency",
    frequencyDays: 1,
    priority: alert.severity === "emergency" ? 100 : 85,
    endsAt: alert.endTime,
    showCountdown: false,
  };
}

export function resolveActiveBanners(params: {
  sanityBanners?: SanityCampaignBanner[];
  koakademyAnnouncements?: KoakademyPublicAnnouncement[];
  emergencyAlert?: EmergencyAlert | null;
  enrollmentStatus?: KoakademyEnrollmentStatus | null;
  context: BannerMatchContext;
  resolveImageUrl?: (image?: SanityCampaignBanner["image"]) => string | undefined;
  now?: Date;
}): ResolvedBannerSlots {
  const now = params.now ?? new Date();
  const resolved: ResolvedBanner[] = [];
  const portalUrl = params.enrollmentStatus?.portal_url || DEFAULT_PORTAL_URL;

  // 1. Sanity Campaign Banners
  for (const banner of params.sanityBanners ?? []) {
    if (banner.isActive === false) continue;
    if (!isWithinSchedule(banner.startsAt, banner.endsAt, now)) continue;
    if (!matchesCampaignScope(banner, params.context)) continue;

    const syncResult = evaluateKoakademySync(banner, params.enrollmentStatus);
    if (syncResult === "closed" && (banner.closedFallbackMode || "hide") === "hide") {
      continue;
    }

    const effectiveLevel = banner.ctaLevel ?? params.context.level;
    const isShs = effectiveLevel === "shs";
    const switchedToInquiry = syncResult === "closed" && banner.closedFallbackMode === "switch_to_inquiry";

    let ctaActionType: BannerCtaActionType = banner.ctaActionType || "online_enrollment";
    if (isShs && ctaActionType === "online_enrollment") {
      // Enforce school rule: Senior High never uses online portal enrollment
      ctaActionType = "custom_inquiry";
    }
    if (switchedToInquiry) {
      ctaActionType = "custom_inquiry";
    }

    let ctaHref: string | undefined;
    if (ctaActionType === "online_enrollment") {
      ctaHref = buildEnrollmentApplyHref({
        level: effectiveLevel,
        courseCode: banner.ctaCourseCode ?? params.context.courseCode,
      });
    } else if (ctaActionType === "course_page") {
      ctaHref =
        banner.ctaUrl ||
        (effectiveLevel ? `/courses?category=${effectiveLevel}` : "/courses");
    } else if (ctaActionType === "custom_url") {
      ctaHref = banner.ctaUrl;
    }

    const ctaLabel = switchedToInquiry
      ? "Notify Me When Open"
      : banner.ctaLabel ||
        (ctaActionType === "custom_inquiry"
          ? isShs
            ? "Inquire for SHS"
            : "Send Inquiry"
          : "Enroll Now");

    resolved.push({
      id: `campaign-${banner._id}`,
      source: "sanity-campaign",
      title: banner.title,
      eyebrow: banner.eyebrow,
      headline: banner.headline,
      message: banner.message,
      badgeText: banner.badgeText,
      ctaLabel,
      ctaHref,
      ctaActionType,
      inquiryPreset:
        ctaActionType === "custom_inquiry"
          ? {
              level: effectiveLevel,
              courseCode: banner.ctaCourseCode ?? params.context.courseCode,
              source: `banner:${banner.title}`,
              mode: switchedToInquiry
                ? "waitlist"
                : isShs
                  ? "shs_inquiry"
                  : "general_inquiry",
            }
          : undefined,
      secondaryCtaLabel: banner.secondaryCtaLabel,
      secondaryCtaHref: banner.secondaryCtaUrl,
      imageUrl: params.resolveImageUrl ? params.resolveImageUrl(banner.image) : undefined,
      imageAlt: banner.image?.alt || banner.headline,
      placement: banner.placement || "top-ribbon",
      theme: banner.theme || (isShs ? "shs-inquiry" : "enrollment"),
      dismissible: banner.dismissible !== false,
      frequencyDays: banner.frequencyDays ?? 7,
      priority: banner.priority ?? 50,
      endsAt: banner.endsAt,
      showCountdown: Boolean(banner.showCountdown && banner.endsAt),
    });
  }

  // 2. Koakademy Operational Website Announcements
  for (const announcement of params.koakademyAnnouncements ?? []) {
    if (!announcement.is_active) continue;
    if (!isWithinSchedule(announcement.starts_at, announcement.ends_at, now)) continue;
    resolved.push(mapKoakademyAnnouncement(announcement, portalUrl));
  }

  // 3. Global Sanity Emergency Alert (now actually surfaced!)
  if (
    params.emergencyAlert?.isActive &&
    params.emergencyAlert.message &&
    isWithinSchedule(
      params.emergencyAlert.startTime,
      params.emergencyAlert.endTime,
      now,
    )
  ) {
    resolved.push(mapEmergencyAlert(params.emergencyAlert));
  }

  // 4. Automatic live Koakademy enrollment top ribbon fallback when live enrollment is open
  // and no top-ribbon campaign is already active.
  const hasTopRibbon = resolved.some((b) => b.placement === "top-ribbon");
  if (
    !hasTopRibbon &&
    params.enrollmentStatus?.source === "live" &&
    params.enrollmentStatus.online_enrollment_enabled &&
    !params.enrollmentStatus.portal_maintenance &&
    (params.enrollmentStatus.college_enrollment_enabled ||
      params.enrollmentStatus.tesda_enrollment_enabled)
  ) {
    const openTracks = [
      params.enrollmentStatus.college_enrollment_enabled ? "College" : null,
      params.enrollmentStatus.tesda_enrollment_enabled ? "TESDA" : null,
    ].filter(Boolean);

    resolved.push({
      id: `koakademy-live-enrollment-${params.enrollmentStatus.school_year}-${params.enrollmentStatus.semester_number}`,
      source: "koakademy",
      title: "Live Enrollment Open",
      eyebrow: `${params.enrollmentStatus.semester} · SY ${params.enrollmentStatus.school_year}`,
      headline: `Online Enrollment Now Open for ${openTracks.join(" & ")} Programs — SHS Inquiries Welcome`,
      ctaLabel: "Apply Now",
      ctaHref: "/apply",
      ctaActionType: "online_enrollment",
      placement: "top-ribbon",
      theme: "enrollment",
      dismissible: true,
      frequencyDays: 1,
      priority: 30,
      showCountdown: false,
    });
  }

  const byPriority = (a: ResolvedBanner, b: ResolvedBanner) => b.priority - a.priority;

  return {
    topRibbons: resolved.filter((b) => b.placement === "top-ribbon").sort(byPriority),
    courseCallouts: resolved.filter((b) => b.placement === "course-callout").sort(byPriority),
    floatingCards: resolved.filter((b) => b.placement === "floating-card").sort(byPriority),
    modals: resolved.filter((b) => b.placement === "modal").sort(byPriority),
  };
}

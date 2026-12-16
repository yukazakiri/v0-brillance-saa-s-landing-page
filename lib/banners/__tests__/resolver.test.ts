import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { KoakademyEnrollmentStatus } from "@/lib/koakademy/types";
import {
  buildEnrollmentApplyHref,
  buildPortalEnrollmentUrl,
  isCourseOpenInKoakademy,
  resolveActiveBanners,
  resolveCourseEnrollmentAction,
  resolveCourseEnrollmentBadge,
} from "../resolver";
import type { SanityCampaignBanner } from "../types";

const liveOpenStatus: KoakademyEnrollmentStatus = {
  source: "live",
  online_enrollment_enabled: true,
  college_enrollment_enabled: true,
  tesda_enrollment_enabled: false,
  shs_online_enrollment_enabled: false,
  shs_enrollment_mode: "custom_inquiry",
  portal_maintenance: false,
  portal_url: "https://portal.dccp.edu.ph",
  school_year: "2026 - 2027",
  semester: "1st Semester",
  semester_number: 1,
  open_course_codes: ["BSIT", "BSBA"],
  open_courses: [],
  discounts: [],
};

const liveClosedStatus: KoakademyEnrollmentStatus = {
  ...liveOpenStatus,
  online_enrollment_enabled: false,
  college_enrollment_enabled: false,
  tesda_enrollment_enabled: false,
  open_course_codes: [],
};

describe("SHS Custom Inquiry & Course Enrollment Actions", () => {
  it("always routes Senior High courses to custom inquiry even when online enrollment is open", () => {
    const action = resolveCourseEnrollmentAction(
      {
        title: "TVL - ICT Programming Strand",
        category: "shs",
        code: "SHS-ICT",
      },
      liveOpenStatus,
    );

    assert.equal(action.mode, "custom_inquiry");
    assert.equal(action.href, undefined);
    assert.equal(action.inquiryPreset.mode, "shs_inquiry");
    assert.equal(action.inquiryPreset.level, "shs");
    assert.equal(
      isCourseOpenInKoakademy({ category: "shs", code: "SHS-ICT" }, liveOpenStatus),
      false,
    );

    const badge = resolveCourseEnrollmentBadge(
      { category: "shs", code: "SHS-ICT" },
      liveOpenStatus,
    );
    assert.equal(badge.tone, "shs");
  });

  it("routes open College courses to /apply with prefilled type and course code", () => {
    const action = resolveCourseEnrollmentAction(
      {
        title: "BS Information Technology",
        category: "ched",
        code: "BSIT",
      },
      liveOpenStatus,
    );

    assert.equal(action.mode, "online_portal");
    assert.equal(
      action.href,
      "/apply?type=college&course=BSIT&program=BS+Information+Technology",
    );

    const badge = resolveCourseEnrollmentBadge(
      { category: "ched", code: "BSIT" },
      liveOpenStatus,
    );
    assert.equal(badge.tone, "open");
    assert.equal(badge.pulse, true);
  });

  it("switches closed TESDA or unlisted courses to waitlist inquiry when Koakademy live status is closed", () => {
    const tesdaAction = resolveCourseEnrollmentAction(
      {
        title: "Caregiving NC II",
        category: "tesda",
        code: "CAREGIVING",
      },
      liveOpenStatus,
    );

    assert.equal(tesdaAction.mode, "waitlist_inquiry");
    assert.equal(tesdaAction.inquiryPreset.mode, "waitlist");

    const closedCourseAction = resolveCourseEnrollmentAction(
      {
        title: "BS Computer Science",
        category: "ched",
        code: "BSCS",
      },
      liveOpenStatus,
    );
    assert.equal(closedCourseAction.mode, "waitlist_inquiry");
  });

  it("builds deep-linked Koakademy enrollment URLs cleanly", () => {
    assert.equal(
      buildPortalEnrollmentUrl({
        portalUrl: "https://portal.dccp.edu.ph/",
        type: "college",
        courseCode: "bsit",
        programTitle: "BS Information Technology",
      }),
      "https://portal.dccp.edu.ph/enrollment?type=college&course=BSIT&program=BS+Information+Technology",
    );

    assert.equal(
      buildEnrollmentApplyHref({ level: "shs", courseCode: "STEM" }),
      "/apply?type=shs&course=STEM",
    );
  });

  it("matches open Koakademy courses by normalized title and prefills exact Koakademy course code", () => {
    const statusWithOpenCourses: KoakademyEnrollmentStatus = {
      ...liveOpenStatus,
      tesda_enrollment_enabled: true,
      open_course_codes: ["DHRT"],
      open_courses: [
        {
          id: 7,
          code: "DHRT",
          title: "Diploma in Hotel and Restaurant Technology",
          curriculum_kind: "tesda_qualification",
          department_code: "TESDA",
          department_name: "TESDA",
          tuition_per_unit: null,
          lab_per_unit: null,
          program_fee: 15000,
          miscellaneous_fee: 3500,
          duration_years: 2,
          duration_hours: null,
        },
      ],
    };

    const action = resolveCourseEnrollmentAction(
      {
        title: "Diploma in Hotel and Restaurant Technology (DHRT)",
        category: "tesda",
        code: undefined,
        cta: {
          label: "Apply for DHRT",
          url: "https://www.dccp.edu.ph/apply",
        },
      },
      statusWithOpenCourses,
    );

    assert.equal(action.mode, "online_portal");
    assert.equal(
      action.href,
      "/apply?type=tesda&course=DHRT&program=Diploma+in+Hotel+and+Restaurant+Technology+%28DHRT%29",
    );

    const closedCourseBadge = resolveCourseEnrollmentBadge(
      {
        title: "Diploma in Culinary Arts Technology (DCAT)",
        category: "tesda",
        code: "DCAT",
      },
      statusWithOpenCourses,
    );
    assert.equal(closedCourseBadge.tone, "closed");
  });
});

describe("Banner Targeting & Koakademy Sync Resolver", () => {
  const now = new Date("2026-08-10T10:00:00Z");

  const bsitOfferBanner: SanityCampaignBanner = {
    _id: "banner-bsit",
    _type: "campaignBanner",
    title: "BSIT Batch 1 Offer",
    eyebrow: "LIMITED LAB SLOTS",
    headline: "BSIT Enrollment Open — Reserve Your Seat",
    placement: "course-callout",
    theme: "enrollment",
    scope: "courses",
    targetCourses: [
      { _id: "course-1", slug: "bs-information-technology", code: "BSIT" },
    ],
    ctaActionType: "online_enrollment",
    ctaLevel: "ched",
    ctaCourseCode: "BSIT",
    isActive: true,
    priority: 90,
    koakademySync: "require_course_code_open",
    koakademyCourseCodes: ["BSIT"],
    closedFallbackMode: "switch_to_inquiry",
  };

  const shsBanner: SanityCampaignBanner = {
    _id: "banner-shs",
    _type: "campaignBanner",
    title: "SHS Voucher Campaign",
    headline: "DepEd Vouchers Accepted for Incoming Grade 11",
    placement: "course-callout",
    theme: "shs-inquiry",
    scope: "level",
    targetLevels: ["shs"],
    // Even if an editor accidentally picks online_enrollment for SHS, resolver enforces custom_inquiry!
    ctaActionType: "online_enrollment",
    ctaLevel: "shs",
    isActive: true,
    priority: 85,
  };

  it("shows targeted course banner on matching course page and hides on non-matching course", () => {
    const onBsit = resolveActiveBanners({
      sanityBanners: [bsitOfferBanner, shsBanner],
      enrollmentStatus: liveOpenStatus,
      context: {
        pathname: "/courses/bs-information-technology",
        level: "ched",
        courseSlug: "bs-information-technology",
        courseCode: "BSIT",
      },
      now,
    });

    assert.equal(onBsit.courseCallouts.length, 1);
    assert.equal(onBsit.courseCallouts[0].id, "campaign-banner-bsit");
    assert.equal(onBsit.courseCallouts[0].ctaActionType, "online_enrollment");

    const onBsba = resolveActiveBanners({
      sanityBanners: [bsitOfferBanner, shsBanner],
      enrollmentStatus: liveOpenStatus,
      context: {
        pathname: "/courses/bs-business-administration",
        level: "ched",
        courseSlug: "bs-business-administration",
        courseCode: "BSBA",
      },
      now,
    });

    assert.equal(onBsba.courseCallouts.length, 0);
  });

  it("enforces Custom Inquiry CTA for Senior High banners", () => {
    const onShs = resolveActiveBanners({
      sanityBanners: [shsBanner],
      enrollmentStatus: liveOpenStatus,
      context: {
        pathname: "/courses",
        level: "shs",
      },
      now,
    });

    assert.equal(onShs.courseCallouts.length, 1);
    assert.equal(onShs.courseCallouts[0].ctaActionType, "custom_inquiry");
    assert.equal(onShs.courseCallouts[0].inquiryPreset?.mode, "shs_inquiry");
  });

  it("switches Koakademy-synced banner to waitlist inquiry when enrollment closes", () => {
    const closedResult = resolveActiveBanners({
      sanityBanners: [bsitOfferBanner],
      enrollmentStatus: liveClosedStatus,
      context: {
        pathname: "/courses/bs-information-technology",
        level: "ched",
        courseSlug: "bs-information-technology",
        courseCode: "BSIT",
      },
      now,
    });

    assert.equal(closedResult.courseCallouts.length, 1);
    assert.equal(closedResult.courseCallouts[0].ctaActionType, "custom_inquiry");
    assert.equal(closedResult.courseCallouts[0].ctaLabel, "Notify Me When Open");
    assert.equal(closedResult.courseCallouts[0].inquiryPreset?.mode, "waitlist");
  });

  it("respects startsAt / endsAt scheduling and synthesizes live Koakademy enrollment top ribbon fallback", () => {
    const expiredBanner: SanityCampaignBanner = {
      ...bsitOfferBanner,
      _id: "expired",
      placement: "top-ribbon",
      scope: "global",
      endsAt: "2026-08-01T00:00:00Z",
    };

    const result = resolveActiveBanners({
      sanityBanners: [expiredBanner],
      enrollmentStatus: liveOpenStatus,
      context: { pathname: "/" },
      now,
    });

    assert.equal(result.topRibbons.length, 1);
    assert.equal(result.topRibbons[0].source, "koakademy");
    assert.match(result.topRibbons[0].headline, /College/);
  });

  it("surfaces active Sanity emergencyAlert and Koakademy announcements sorted by priority", () => {
    const result = resolveActiveBanners({
      sanityBanners: [],
      koakademyAnnouncements: [
        {
          id: 42,
          title: "Enrollment Desk Extended Until 6 PM",
          content: "<p>Visit the Baguio campus registrar.</p>",
          type: "enrollment",
          priority: "high",
          display_mode: "banner",
          requires_acknowledgment: false,
          link: "/enrollment",
          action_label: "Enroll Online",
          is_active: true,
          starts_at: null,
          ends_at: null,
        },
      ],
      emergencyAlert: {
        isActive: true,
        severity: "emergency",
        message: "Classes suspended due to typhoon signal #2.",
      },
      enrollmentStatus: liveOpenStatus,
      context: { pathname: "/" },
      now,
    });

    assert.equal(result.topRibbons.length, 2);
    assert.equal(result.topRibbons[0].source, "sanity-emergency");
    assert.equal(result.topRibbons[0].theme, "urgent");
    assert.equal(result.topRibbons[1].source, "koakademy");
    assert.equal(result.topRibbons[1].ctaHref, "/apply");
  });
});

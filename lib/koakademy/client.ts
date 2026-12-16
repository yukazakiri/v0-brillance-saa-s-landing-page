import { cache } from "react";

import type {
  KoakademyEnrollmentStatus,
  KoakademyPublicAnnouncement,
  KoakademyPublicEvent,
} from "./types";

const DEFAULT_PORTAL_URL = "https://portal.dccp.edu.ph";
const FETCH_TIMEOUT_MS = 3500;
const REVALIDATE_SECONDS = 60;

export function getKoakademyBaseUrl(): string {
  const raw =
    process.env.KOAKADEMY_API_URL ||
    process.env.NEXT_PUBLIC_PORTAL_URL ||
    DEFAULT_PORTAL_URL;
  return raw.replace(/\/+$/, "");
}

export function getDefaultEnrollmentStatus(): KoakademyEnrollmentStatus {
  const year = new Date().getFullYear();
  return {
    source: "fallback",
    online_enrollment_enabled: true,
    college_enrollment_enabled: true,
    tesda_enrollment_enabled: true,
    shs_online_enrollment_enabled: false,
    shs_enrollment_mode: "custom_inquiry",
    portal_maintenance: false,
    portal_url: getKoakademyBaseUrl(),
    school_year: `${year} - ${year + 1}`,
    semester: "1st Semester",
    semester_number: 1,
    open_course_codes: [],
    open_courses: [],
    discounts: [],
  };
}

function isBridgeEnabled(): boolean {
  return process.env.KOAKADEMY_BRIDGE_ENABLED !== "false";
}

async function fetchKoakademyJson<T>(path: string): Promise<T | null> {
  if (!isBridgeEnabled()) {
    return null;
  }

  const baseUrl = getKoakademyBaseUrl();
  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as { data?: T } | null;
    return payload?.data ?? null;
  } catch {
    // Graceful degradation: never break the public website if Koakademy is temporarily unreachable
    return null;
  }
}

export const fetchKoakademyEnrollmentStatus = cache(
  async (): Promise<KoakademyEnrollmentStatus> => {
    const fallback = getDefaultEnrollmentStatus();
    const data = await fetchKoakademyJson<Omit<KoakademyEnrollmentStatus, "source">>(
      "/api/v1/public/enrollment-status",
    );

    if (!data) {
      return fallback;
    }

    return {
      ...fallback,
      ...data,
      source: "live",
      shs_online_enrollment_enabled: false,
      shs_enrollment_mode: "custom_inquiry",
      portal_url: (data.portal_url || fallback.portal_url).replace(/\/+$/, ""),
      open_course_codes: Array.isArray(data.open_course_codes)
        ? data.open_course_codes.map((code) => code.toUpperCase())
        : [],
      open_courses: Array.isArray(data.open_courses) ? data.open_courses : [],
      discounts: Array.isArray(data.discounts) ? data.discounts : [],
    };
  },
);

export const fetchKoakademyPublicAnnouncements = cache(
  async (location = "website"): Promise<KoakademyPublicAnnouncement[]> => {
    const data = await fetchKoakademyJson<KoakademyPublicAnnouncement[]>(
      `/api/v1/public/announcements?location=${encodeURIComponent(location)}`,
    );

    return Array.isArray(data) ? data : [];
  },
);

export const fetchKoakademyPublicEvents = cache(
  async (limit = 10): Promise<KoakademyPublicEvent[]> => {
    const safeLimit = Math.max(1, Math.min(30, limit));
    const data = await fetchKoakademyJson<KoakademyPublicEvent[]>(
      `/api/v1/public/events?limit=${safeLimit}`,
    );

    return Array.isArray(data) ? data : [];
  },
);

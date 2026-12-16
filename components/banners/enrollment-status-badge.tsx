"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import CustomInquiryModal from "@/components/admissions/custom-inquiry-modal";
import { trackEvent } from "@/lib/analytics";
import {
  resolveCourseEnrollmentAction,
  resolveCourseEnrollmentBadge,
} from "@/lib/banners/resolver";
import type { CourseEnrollmentBadge } from "@/lib/banners/types";
import type { KoakademyEnrollmentStatus } from "@/lib/koakademy/types";
import type { Course } from "@/lib/sanity/types";
import { cn } from "@/lib/utils";

type EnrollmentStatusBadgeProps = {
  badge: CourseEnrollmentBadge;
  className?: string;
  showDetail?: boolean;
};

const TONE_CLASSES: Record<
  CourseEnrollmentBadge["tone"],
  { wrap: string; interactive: string; dot: string }
> = {
  open: {
    wrap: "border-emerald-500/40 bg-emerald-50/95 text-emerald-900",
    interactive:
      "hover:bg-emerald-600 hover:text-white hover:border-emerald-600 cursor-pointer transition-colors",
    dot: "bg-emerald-500",
  },
  shs: {
    wrap: "border-[#242854]/30 bg-[#242854]/10 text-[#242854]",
    interactive:
      "hover:bg-[#242854] hover:text-white hover:border-[#242854] cursor-pointer transition-colors",
    dot: "bg-[#C79244]",
  },
  inquiry: {
    wrap: "border-amber-500/35 bg-amber-50/95 text-amber-900",
    interactive:
      "hover:bg-amber-600 hover:text-white hover:border-amber-600 cursor-pointer transition-colors",
    dot: "bg-amber-500",
  },
  closed: {
    wrap: "border-border bg-muted/85 text-muted-foreground",
    interactive:
      "hover:border-[#1a3a52]/40 hover:text-foreground cursor-pointer transition-colors",
    dot: "bg-muted-foreground/60",
  },
};

export default function EnrollmentStatusBadge({
  badge,
  className,
  showDetail = false,
}: EnrollmentStatusBadgeProps) {
  const styles = TONE_CLASSES[badge.tone];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-wide backdrop-blur-md",
        styles.wrap,
        className,
      )}
    >
      <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
        {badge.pulse ? (
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
              styles.dot,
            )}
          />
        ) : null}
        <span className={cn("relative inline-flex size-1.5 rounded-full", styles.dot)} />
      </span>
      <span>{badge.label}</span>
      {showDetail && badge.detail ? (
        <span className="hidden sm:inline opacity-80 font-normal">· {badge.detail}</span>
      ) : null}
    </span>
  );
}

type InteractiveEnrollmentTagProps = {
  course: Pick<
    Course,
    "title" | "category" | "code" | "credential" | "enrollmentCtaMode" | "cta"
  >;
  enrollmentStatus?: KoakademyEnrollmentStatus | null;
  className?: string;
  showDetail?: boolean;
};

export function InteractiveEnrollmentTag({
  course,
  enrollmentStatus,
  className,
  showDetail = false,
}: InteractiveEnrollmentTagProps) {
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const badge = resolveCourseEnrollmentBadge(course, enrollmentStatus);
  const action = resolveCourseEnrollmentAction(course, enrollmentStatus);
  const styles = TONE_CLASSES[badge.tone];

  const innerContent = (
    <>
      <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
        {badge.pulse ? (
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
              styles.dot,
            )}
          />
        ) : null}
        <span className={cn("relative inline-flex size-1.5 rounded-full", styles.dot)} />
      </span>
      <span>{badge.label}</span>
      {showDetail && badge.detail ? (
        <span className="hidden sm:inline opacity-80 font-normal">· {badge.detail}</span>
      ) : null}
      <ArrowUpRight className="size-3 shrink-0 opacity-80" aria-hidden="true" />
    </>
  );

  const sharedClasses = cn(
    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide backdrop-blur-md shadow-2xs",
    styles.wrap,
    styles.interactive,
    className,
  );

  return (
    <>
      {action.mode === "online_portal" && action.href ? (
        <Link
          href={action.href}
          title={`Apply for ${course.title} with prefilled course details`}
          onClick={() =>
            trackEvent("CourseEnrollmentTag", "ClickOpenTag", course.code || course.title)
          }
          className={sharedClasses}
        >
          {innerContent}
        </Link>
      ) : (
        <button
          type="button"
          title={action.label}
          onClick={() => {
            trackEvent(
              "CourseEnrollmentTag",
              action.mode === "waitlist_inquiry" ? "ClickWaitlistTag" : "ClickInquiryTag",
              course.code || course.title,
            );
            setInquiryOpen(true);
          }}
          className={sharedClasses}
        >
          {innerContent}
        </button>
      )}

      <CustomInquiryModal
        isOpen={inquiryOpen}
        onOpenChange={setInquiryOpen}
        preset={action.inquiryPreset}
      />
    </>
  );
}

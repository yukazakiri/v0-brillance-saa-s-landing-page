"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BellRing, MessageSquareText } from "lucide-react";

import CustomInquiryModal from "@/components/admissions/custom-inquiry-modal";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { resolveCourseEnrollmentAction } from "@/lib/banners/resolver";
import type { KoakademyEnrollmentStatus } from "@/lib/koakademy/types";
import type { Course } from "@/lib/sanity/types";
import { cn } from "@/lib/utils";

type CourseApplyActionProps = {
  course: Pick<Course, "title" | "category" | "code" | "enrollmentCtaMode" | "cta">;
  enrollmentStatus?: KoakademyEnrollmentStatus | null;
  size?: "default" | "sm" | "lg";
  className?: string;
  showSublabel?: boolean;
};

export default function CourseApplyAction({
  course,
  enrollmentStatus,
  size = "default",
  className,
  showSublabel = false,
}: CourseApplyActionProps) {
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const action = resolveCourseEnrollmentAction(course, enrollmentStatus);

  return (
    <>
      <div className="flex flex-col gap-1.5">
        {action.mode === "online_portal" && action.href ? (
          <Button
            asChild
            size={size}
            className={cn("rounded-full px-6 text-xs font-medium gap-1.5", className)}
          >
            <Link
              href={action.href}
              onClick={() =>
                trackEvent("CourseCTA", "OnlineEnrollClick", course.code || course.title)
              }
            >
              <span>{action.label}</span>
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        ) : (
          <Button
            type="button"
            size={size}
            onClick={() => {
              trackEvent(
                "CourseCTA",
                action.mode === "waitlist_inquiry" ? "WaitlistOpen" : "CustomInquiryOpen",
                course.code || course.title,
              );
              setInquiryOpen(true);
            }}
            className={cn(
              "rounded-full px-6 text-xs font-medium gap-1.5",
              course.category === "shs" &&
                "bg-[#242854] text-white hover:bg-[#242854]/90",
              className,
            )}
          >
            {action.mode === "waitlist_inquiry" ? (
              <BellRing className="size-3.5 text-[#C79244]" />
            ) : (
              <MessageSquareText className="size-3.5 text-[#C79244]" />
            )}
            <span>{action.label}</span>
          </Button>
        )}

        {showSublabel ? (
          <p className="text-[11px] text-muted-foreground max-w-md leading-relaxed">
            {action.sublabel}
          </p>
        ) : null}
      </div>

      <CustomInquiryModal
        isOpen={inquiryOpen}
        onOpenChange={setInquiryOpen}
        preset={action.inquiryPreset}
      />
    </>
  );
}

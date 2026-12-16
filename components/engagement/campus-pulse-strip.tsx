"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  ExternalLink,
  GraduationCap,
  MessageSquareText,
  Smartphone,
  Wallet,
} from "lucide-react";

import CustomInquiryModal from "@/components/admissions/custom-inquiry-modal";
import { trackEvent } from "@/lib/analytics";
import type { KoakademyEnrollmentStatus } from "@/lib/koakademy/types";
import { cn } from "@/lib/utils";

type CampusPulseStripProps = {
  enrollmentStatus: KoakademyEnrollmentStatus;
  className?: string;
};

export default function CampusPulseStrip({
  enrollmentStatus,
  className,
}: CampusPulseStripProps) {
  const [shsOpen, setShsOpen] = useState(false);
  const portalBase = enrollmentStatus.portal_url.replace(/\/+$/, "");

  const quickLinks = [
    {
      label: "Student Portal",
      href: portalBase,
      external: true,
      icon: GraduationCap,
    },
    {
      label: "Grades & Schedule",
      href: `${portalBase}/login`,
      external: true,
      icon: Calendar,
    },
    {
      label: "Tuition & SOA",
      href: `${portalBase}/login`,
      external: true,
      icon: Wallet,
    },
    {
      label: "DCCPHub App",
      href: "/portal",
      external: false,
      icon: Smartphone,
    },
  ];

  return (
    <>
      <section
        aria-label="Campus live pulse and student quick links"
        className={cn(
          "w-full border-y border-border bg-white/80 backdrop-blur-sm",
          className,
        )}
      >
        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 md:px-8 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Term & Live Enrollment Pulse */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#1a3a52]/15 bg-[#F7F5F3] px-3 py-1 text-xs font-semibold text-[#1a3a52]">
              <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>
                {enrollmentStatus.semester} · SY {enrollmentStatus.school_year}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium">
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 border",
                  enrollmentStatus.college_enrollment_enabled
                    ? "border-emerald-500/30 bg-emerald-50 text-emerald-800"
                    : "border-border bg-muted text-muted-foreground",
                )}
              >
                College:{" "}
                {enrollmentStatus.college_enrollment_enabled ? "Online Open" : "Closed"}
              </span>

              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 border",
                  enrollmentStatus.tesda_enrollment_enabled
                    ? "border-emerald-500/30 bg-emerald-50 text-emerald-800"
                    : "border-border bg-muted text-muted-foreground",
                )}
              >
                TESDA:{" "}
                {enrollmentStatus.tesda_enrollment_enabled ? "Online Open" : "Closed"}
              </span>

              <button
                type="button"
                onClick={() => {
                  trackEvent("CampusPulse", "OpenShsInquiry");
                  setShsOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-full border border-[#242854]/25 bg-[#242854]/10 px-2.5 py-0.5 text-[#242854] hover:bg-[#242854] hover:text-white transition-colors"
              >
                <MessageSquareText className="size-3" />
                <span>SHS: Custom Inquiry</span>
              </button>
            </div>
          </div>

          {/* Student Hub Quick Launch */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="hidden xl:inline font-mono text-[10px] uppercase tracking-wider text-muted-foreground mr-1">
              Student Hub:
            </span>
            {quickLinks.map((item) => {
              const Icon = item.icon;
              const classes =
                "inline-flex items-center gap-1.5 rounded-full border border-border bg-[#F7F5F3] px-3 py-1.5 text-xs font-medium text-[#1a3a52] hover:border-[#1a3a52]/40 hover:bg-white transition-colors";
              return item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("CampusPulse", "QuickLink", item.label)}
                  className={classes}
                >
                  <Icon className="size-3.5 text-[#C79244]" />
                  <span>{item.label}</span>
                  <ExternalLink className="size-2.5 opacity-60" />
                </a>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => trackEvent("CampusPulse", "QuickLink", item.label)}
                  className={classes}
                >
                  <Icon className="size-3.5 text-[#C79244]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <CustomInquiryModal
        isOpen={shsOpen}
        onOpenChange={setShsOpen}
        preset={{ level: "shs", mode: "shs_inquiry", source: "campus-pulse-strip" }}
      />
    </>
  );
}

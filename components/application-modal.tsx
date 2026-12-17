"use client";

import * as React from "react";
import {
  BellRing,
  ExternalLink,
  GraduationCap,
  Info,
  MessageSquareText,
  Sparkles,
  X,
} from "lucide-react";

import { CustomInquiryForm } from "@/components/admissions/custom-inquiry-modal";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/animate-ui/components/radix/dialog";
import { ADMISSIONS_EMAIL } from "@/lib/admissions-contact";
import { ApplyButton } from "@/components/ui/apply-button";
import { trackEvent } from "@/lib/analytics";
import { buildPortalEnrollmentUrl } from "@/lib/banners/resolver";
import type { KoakademyEnrollmentStatus } from "@/lib/koakademy/types";
import { cn } from "@/lib/utils";

type ApplicationModalProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  enrollmentStatus?: KoakademyEnrollmentStatus | null;
};

type ModalTab = "online" | "shs";

export default function ApplicationModal({
  isOpen,
  onOpenChange,
  enrollmentStatus,
}: ApplicationModalProps) {
  const [activeTab, setActiveTab] = React.useState<ModalTab>("online");

  const isLive = enrollmentStatus?.source === "live";
  const onlineOpen =
    !isLive ||
    (enrollmentStatus.online_enrollment_enabled &&
      !enrollmentStatus.portal_maintenance &&
      (enrollmentStatus.college_enrollment_enabled ||
        enrollmentStatus.tesda_enrollment_enabled));

  const portalHref = buildPortalEnrollmentUrl({
    portalUrl: enrollmentStatus?.portal_url,
  });

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[#F7F5F3] p-0 border-none"
        from="top"
        transition={{
          type: "spring",
          stiffness: 200,
          damping: 25,
        }}
      >
        <DialogHeader className="bg-[#1a3a52] text-white p-6 sm:p-8 rounded-t-lg relative">
          <DialogTitle className="text-2xl sm:text-3xl font-bold font-serif flex items-center gap-3">
            <GraduationCap className="w-8 h-8 text-[#C79244] shrink-0" />
            Admissions &amp; Enrollment
          </DialogTitle>
          <DialogDescription className="text-white/80 mt-2 text-sm sm:text-base">
            Choose your track below: College &amp; TESDA enroll online through DCCPHub, while
            Senior High School uses our dedicated Custom Inquiry desk.
          </DialogDescription>
          <DialogClose className="text-white/80 hover:text-white hover:bg-white/20 absolute top-4 right-4 transition-colors p-2 rounded-full">
            <X size={20} />
            <span className="sr-only">Close</span>
          </DialogClose>

          {/* Pathway Switcher */}
          <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-white/10 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("online")}
              className={cn(
                "rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-all text-center",
                activeTab === "online"
                  ? "bg-white text-[#1a3a52] shadow-sm"
                  : "text-white/85 hover:text-white",
              )}
            >
              College &amp; TESDA Portal
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("shs")}
              className={cn(
                "rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition-all text-center flex items-center justify-center gap-1.5",
                activeTab === "shs"
                  ? "bg-[#C79244] text-[#112434] shadow-sm"
                  : "text-white/85 hover:text-white",
              )}
            >
              <MessageSquareText className="size-3.5" />
              <span>Senior High (Custom Inquiry)</span>
            </button>
          </div>
        </DialogHeader>

        <div className="p-6 sm:p-8 space-y-6">
          {activeTab === "shs" ? (
            <CustomInquiryForm
              preset={{
                level: "shs",
                mode: "shs_inquiry",
                source: "header-apply-modal-shs",
              }}
              compact
            />
          ) : onlineOpen ? (
            <>
              {isLive ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-emerald-900">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                    Online Enrollment Open · {enrollmentStatus.semester}, SY{" "}
                    {enrollmentStatus.school_year}
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700">
                    {[
                      enrollmentStatus.college_enrollment_enabled ? "College" : null,
                      enrollmentStatus.tesda_enrollment_enabled ? "TESDA" : null,
                    ]
                      .filter(Boolean)
                      .join(" & ")}
                  </span>
                </div>
              ) : null}

              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2 text-[#1a3a52]">
                  <Info className="w-5 h-5" />
                  Online Enrollment Process
                </h3>
                <div className="space-y-3">
                  {[
                    "Access the DCCP Online Enrollment System (DCCPHub Portal)",
                    "Choose College or TESDA and select your desired course",
                    "Complete the student registration details",
                    "Upload available requirements & submit for verification",
                  ].map((step, i) => (
                    <div key={i} className="flex gap-3 items-center">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#1a3a52]/10 text-[#1a3a52] flex items-center justify-center text-xs font-bold">
                        {i + 1}
                      </div>
                      <p className="text-gray-600 text-sm">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
                <p className="text-sm text-gray-600">
                  Click below to proceed to our secure enrollment portal at{" "}
                  <strong>portal.dccp.edu.ph</strong>. Applying for Senior High School?{" "}
                  <button
                    type="button"
                    onClick={() => setActiveTab("shs")}
                    className="font-semibold text-[#1a3a52] underline underline-offset-4 hover:text-[#C79244]"
                  >
                    Use SHS Custom Inquiry instead
                  </button>
                  .
                </p>
                <div className="pt-1">
                  <a
                    href={portalHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("Admissions", "ProceedToPortal", "header-modal")
                    }
                    className="w-full block"
                  >
                    <ApplyButton
                      variant="default"
                      size="large"
                      animated
                      className="w-full"
                    >
                      Proceed to Online Enrollment
                      <ExternalLink className="w-4 h-4 ml-2" />
                    </ApplyButton>
                  </a>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-5">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3">
                <BellRing className="size-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-amber-950">
                    Online Enrollment Window Is Currently Closed
                  </p>
                  <p className="text-xs text-amber-800/90 leading-relaxed">
                    Online registration for {enrollmentStatus?.semester} (SY{" "}
                    {enrollmentStatus?.school_year}) is paused. Leave your details below to be
                    notified first when enrollment reopens.
                  </p>
                </div>
              </div>

              <CustomInquiryForm
                preset={{
                  level: "ched",
                  mode: "waitlist",
                  source: "header-modal-waitlist",
                }}
                compact
              />
            </div>
          )}

          <div className="text-center pt-1">
            <p className="text-xs text-gray-500 flex items-center justify-center gap-1.5">
              <Sparkles className="size-3.5 text-[#C79244]" />
              Need help? Contact us at {ADMISSIONS_EMAIL} or +63 74 442 2222
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

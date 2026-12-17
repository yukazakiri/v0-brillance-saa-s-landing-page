"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BellRing,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Info,
  Loader2,
  MessageSquareText,
  Sparkles,
  X,
} from "lucide-react";

import { CustomInquiryForm } from "@/components/admissions/custom-inquiry-modal";
import { ApplyButton } from "@/components/ui/apply-button";
import { ADMISSIONS_EMAIL } from "@/lib/admissions-contact";
import { trackEvent } from "@/lib/analytics";
import { buildPortalEnrollmentUrl } from "@/lib/banners/resolver";
import type { AcademicLevel } from "@/lib/banners/types";
import type { KoakademyEnrollmentStatus } from "@/lib/koakademy/types";

type ApplyInterstitialProps = {
  requestedType?: string;
  requestedCourse?: string;
  requestedProgram?: string;
  enrollmentStatus?: KoakademyEnrollmentStatus | null;
};

function normalizeLevel(requestedType?: string): AcademicLevel | undefined {
  const val = requestedType?.trim().toLowerCase();
  if (val === "college" || val === "ched") return "ched";
  if (val === "tesda") return "tesda";
  if (val === "shs") return "shs";
  if (val === "short") return "short";
  return undefined;
}

export default function ApplyInterstitial({
  requestedType,
  requestedCourse,
  requestedProgram,
  enrollmentStatus,
}: ApplyInterstitialProps) {
  const router = useRouter();
  const initialLevel = normalizeLevel(requestedType);
  const [inquiryView, setInquiryView] = useState<"portal" | "shs" | "waitlist">(() => {
    if (initialLevel === "shs" || initialLevel === "short") return "shs";
    if (enrollmentStatus?.source === "live") {
      if (enrollmentStatus.portal_maintenance || !enrollmentStatus.online_enrollment_enabled) {
        return "waitlist";
      }
      if (initialLevel === "ched" && !enrollmentStatus.college_enrollment_enabled) {
        return "waitlist";
      }
      if (initialLevel === "tesda" && !enrollmentStatus.tesda_enrollment_enabled) {
        return "waitlist";
      }
      if (
        !enrollmentStatus.college_enrollment_enabled &&
        !enrollmentStatus.tesda_enrollment_enabled
      ) {
        return "waitlist";
      }
    }
    return "portal";
  });

  const [countdown, setCountdown] = useState(5);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);

  const portalType: "college" | "tesda" | null =
    initialLevel === "tesda"
      ? "tesda"
      : initialLevel === "ched"
        ? "college"
        : null;

  const portalUrl = buildPortalEnrollmentUrl({
    portalUrl: enrollmentStatus?.portal_url,
    type: portalType,
    courseCode: requestedCourse,
    programTitle: requestedProgram,
  });

  useEffect(() => {
    if (inquiryView !== "portal" || isCancelled) return;

    if (countdown > 0) {
      const timer = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => window.clearTimeout(timer);
    }

    setIsRedirecting(true);
    trackEvent("Admissions", "AutoRedirectToPortal", requestedCourse || portalType || "general");
    window.location.href = portalUrl;
  }, [countdown, isCancelled, inquiryView, portalUrl, portalType, requestedCourse]);

  const handleContinue = () => {
    setIsRedirecting(true);
    trackEvent("Admissions", "ManualRedirectToPortal", requestedCourse || portalType || "general");
    window.location.href = portalUrl;
  };

  const handleCancel = () => {
    setIsCancelled(true);
    router.back();
  };

  if (inquiryView === "shs" || inquiryView === "waitlist") {
    const isWaitlist = inquiryView === "waitlist";
    const presetLevel: AcademicLevel =
      initialLevel ?? (isWaitlist ? "ched" : "shs");

    return (
      <div className="w-full max-w-3xl bg-white rounded-2xl border border-border shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
        <div className="bg-[#242854] p-7 sm:p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C79244]/40 bg-[#C79244]/20 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#f3d199]">
              {isWaitlist ? (
                <>
                  <BellRing className="size-3" />
                  Enrollment Waitlist &amp; Notification
                </>
              ) : (
                <>
                  <Sparkles className="size-3" />
                  Senior High School &amp; Custom Inquiry
                </>
              )}
            </span>
            <h1 className="text-3xl font-serif font-bold">
              {isWaitlist
                ? "Online Enrollment Is Currently Closed"
                : presetLevel === "shs"
                  ? "Senior High School Admissions Inquiry"
                  : "Program Admissions Inquiry"}
            </h1>
            <p className="text-white/80 text-sm sm:text-base max-w-xl">
              {isWaitlist
                ? `Online enrollment for ${enrollmentStatus?.semester || "this term"} is paused. Submit your info below so Admissions notifies you first when slots reopen.`
                : "Senior High School does not require an online portal account. Send your preferred strand and DepEd voucher details directly to our Baguio admissions counselors."}
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 bg-[#F7F5F3]/50 space-y-6">
          <CustomInquiryForm
            preset={{
              level: presetLevel,
              courseCode: requestedCourse,
              courseTitle: requestedProgram,
              mode: isWaitlist
                ? "waitlist"
                : presetLevel === "shs"
                  ? "shs_inquiry"
                  : "general_inquiry",
              source: "apply-page",
            }}
          />

          <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>Applying for a College Degree or TESDA course instead?</span>
            <button
              type="button"
              onClick={() => {
                setIsCancelled(true);
                setInquiryView("portal");
              }}
              className="font-semibold text-[#1a3a52] hover:text-[#C79244] underline underline-offset-4"
            >
              Open College / TESDA Online Enrollment Portal →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl bg-white rounded-2xl border border-border shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
      <div className="bg-[#1a3a52] p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
              <GraduationCap className="w-8 h-8 text-[#C79244]" />
            </div>
            <div>
              <h1 className="text-3xl font-serif font-bold">Online Enrollment</h1>
              {enrollmentStatus?.source === "live" ? (
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#f3d199] mt-0.5">
                  {enrollmentStatus.semester} · SY {enrollmentStatus.school_year}
                </p>
              ) : null}
            </div>
          </div>

          <p className="text-white/80 text-base sm:text-lg max-w-xl">
            {requestedProgram || requestedCourse
              ? `Taking you to our secure student portal with ${requestedProgram || requestedCourse} pre-selected.`
              : "You are being redirected to our secure student portal to complete your College or TESDA application."}
          </p>
        </div>

        {!isCancelled && !isRedirecting ? (
          <div className="absolute bottom-0 left-0 w-full h-1.5 bg-white/10">
            <div
              className="h-full bg-[#C79244] transition-all duration-1000 ease-linear"
              style={{ width: `${(countdown / 5) * 100}%` }}
            />
          </div>
        ) : null}
      </div>

      <div className="p-8 space-y-7">
        {!isCancelled ? (
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-100 rounded-full shrink-0">
                <Loader2 className="w-4 h-4 text-amber-700 animate-spin" />
              </div>
              <div>
                <p className="font-semibold text-amber-900">
                  Redirecting in {countdown} seconds...
                </p>
                <p className="text-sm text-amber-700/80 mt-1">
                  Taking you to <strong>portal.dccp.edu.ph</strong>
                  {requestedCourse ? (
                    <>
                      {" "}
                      with course <strong>{requestedCourse.toUpperCase()}</strong>
                    </>
                  ) : null}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCancelled(true)}
              className="text-xs font-medium text-amber-900 underline underline-offset-4 shrink-0"
            >
              Pause
            </button>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-start gap-3">
            <div className="p-2 bg-slate-200 rounded-full shrink-0">
              <X className="w-4 h-4 text-slate-700" />
            </div>
            <div>
              <p className="font-semibold text-slate-900">Auto-Redirect Paused</p>
              <p className="text-sm text-slate-600 mt-1">
                Review your enrollment steps below, continue to the portal anytime, or switch to
                Senior High Custom Inquiry.
              </p>
            </div>
          </div>
        )}

        {/* Prefilled Application Summary */}
        {portalType || requestedCourse || requestedProgram ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-50/70 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-900">
              <Sparkles className="size-3.5 text-emerald-700" />
              <span>Prefilled Enrollment Values Ready</span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {portalType ? (
                <span className="rounded-full bg-white border border-emerald-500/30 px-3 py-1 font-medium text-emerald-950">
                  Track: <strong>{portalType === "tesda" ? "TESDA Tech-Voc" : "College Degree"}</strong>
                </span>
              ) : null}
              {requestedCourse ? (
                <span className="rounded-full bg-white border border-emerald-500/30 px-3 py-1 font-mono font-semibold text-emerald-950">
                  Code: {requestedCourse.toUpperCase()}
                </span>
              ) : null}
              {requestedProgram ? (
                <span className="rounded-full bg-white border border-emerald-500/30 px-3 py-1 font-medium text-emerald-950">
                  Program: {requestedProgram}
                </span>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* SHS Clarification Strip */}
        <div className="rounded-xl border border-[#242854]/20 bg-[#242854]/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#1a3a52]">
            <MessageSquareText className="size-4 text-[#C79244] shrink-0 mt-0.5" />
            <span>
              <strong>Applying for Senior High School (Grade 11 / 12)?</strong> SHS uses our
              direct Custom Inquiry &amp; DepEd Voucher desk instead of the online portal.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsCancelled(true);
              setInquiryView("shs");
            }}
            className="shrink-0 rounded-full bg-[#242854] px-4 py-2 text-xs font-semibold text-white hover:bg-[#242854]/90 transition-colors"
          >
            Open SHS Inquiry
          </button>
        </div>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2 text-[#1a3a52]">
            <Info className="w-5 h-5" />
            What to expect
          </h2>
          <div className="grid gap-3.5">
            {[
              "Access the DCCP Online Enrollment System via DCCPHub Portal.",
              "Select New Student (or look up your record if you're a continuing student).",
              "Confirm your College or TESDA program and fill out your personal details.",
              "Upload available documents (or submit them later at the Baguio registrar).",
              "Receive your enrollment summary and assessment confirmation.",
            ].map((step, i) => (
              <div key={i} className="flex gap-3 items-start group">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#1a3a52]/10 text-[#1a3a52] flex items-center justify-center text-sm font-bold mt-0.5 group-hover:bg-[#1a3a52] group-hover:text-white transition-colors duration-300">
                  {i + 1}
                </div>
                <p className="text-muted-foreground group-hover:text-foreground transition-colors duration-300 text-sm">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
          <ApplyButton
            onClick={handleContinue}
            disabled={isRedirecting}
            variant="default"
            size="large"
            className="w-full sm:flex-1 justify-center"
          >
            {isRedirecting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Redirecting...
              </>
            ) : (
              <>
                Continue to Portal Now
                <ExternalLink className="w-4 h-4 ml-2" />
              </>
            )}
          </ApplyButton>

          <button
            type="button"
            onClick={handleCancel}
            disabled={isRedirecting}
            className="px-6 py-3 rounded-sm text-[#1a3a52] font-semibold hover:bg-muted transition-colors border border-transparent hover:border-border w-full sm:w-auto text-center"
          >
            Cancel / Go Back
          </button>
        </div>

        <section className="pt-6 border-t border-border">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
            Need Assistance?
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 text-sm">
              <div className="p-2 bg-muted rounded-full">
                <CheckCircle2 className="w-4 h-4 text-[#1a3a52]" />
              </div>
              <span>Call: +63 74 442 2222</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <div className="p-2 bg-muted rounded-full">
                <CheckCircle2 className="w-4 h-4 text-[#1a3a52]" />
              </div>
              <span>
                Email:{" "}
                <a href={`mailto:${ADMISSIONS_EMAIL}`} className="underline underline-offset-2">
                  {ADMISSIONS_EMAIL}
                </a>
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

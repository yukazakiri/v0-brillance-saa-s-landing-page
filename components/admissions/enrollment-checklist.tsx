"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  MessageSquareText,
  RotateCcw,
} from "lucide-react";

import CustomInquiryModal from "@/components/admissions/custom-inquiry-modal";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import type { AcademicLevel } from "@/lib/banners/types";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "dccp_enrollment_checklist_v1";

type ApplicantTrackId = "freshman" | "transferee" | "shs" | "tesda";

const CHECKLIST_BY_TRACK: Record<
  ApplicantTrackId,
  { label: string; level: AcademicLevel; items: string[] }
> = {
  freshman: {
    label: "College Freshman",
    level: "ched",
    items: [
      "Original Form 138 (Senior High Report Card)",
      "PSA Birth Certificate (photocopy)",
      "Certificate of Good Moral Character",
      "Two (2) recent 1x1 or 2x2 ID photos",
      "SHS Diploma or Certificate of Graduation (if available)",
    ],
  },
  transferee: {
    label: "College Transferee",
    level: "ched",
    items: [
      "Honorable Dismissal / Transfer Credential",
      "Informative Copy of Grades / Official Transcript of Records",
      "Certificate of Good Moral Character",
      "PSA Birth Certificate (photocopy)",
      "Two (2) recent 1x1 ID photos",
    ],
  },
  shs: {
    label: "Senior High (Gr. 11 / 12)",
    level: "shs",
    items: [
      "Original Grade 10 Form 138 (Report Card)",
      "PSA Birth Certificate (photocopy)",
      "Certificate of Good Moral Character",
      "DepEd Voucher / ESC Certificate (if from private JHS)",
      "Two (2) recent 1x1 ID photos",
    ],
  },
  tesda: {
    label: "TESDA Tech-Voc",
    level: "tesda",
    items: [
      "High School / SHS Report Card or TOR / ALS Certificate",
      "PSA Birth Certificate (photocopy)",
      "Valid Government or School ID",
      "Passport-size ID photos (white background, collar)",
    ],
  },
};

type EnrollmentChecklistProps = {
  defaultTrack?: ApplicantTrackId;
  customItems?: string[];
  courseCode?: string;
  courseTitle?: string;
  className?: string;
};

export default function EnrollmentChecklist({
  defaultTrack = "freshman",
  customItems,
  courseCode,
  courseTitle,
  className,
}: EnrollmentChecklistProps) {
  const [track, setTrack] = useState<ApplicantTrackId>(defaultTrack);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [inquiryOpen, setInquiryOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setCheckedMap(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const currentTrack = CHECKLIST_BY_TRACK[track];
  const items =
    customItems && customItems.length > 0 && track === defaultTrack
      ? customItems
      : currentTrack.items;

  const readyCount = items.filter((_, idx) => Boolean(checkedMap[`${track}-${idx}`])).length;
  const progressPct = Math.round((readyCount / Math.max(1, items.length)) * 100);

  const toggleItem = (idx: number) => {
    const key = `${track}-${idx}`;
    const updated = { ...checkedMap, [key]: !checkedMap[key] };
    setCheckedMap(updated);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota errors
    }
  };

  const resetTrack = () => {
    const updated = { ...checkedMap };
    items.forEach((_, idx) => {
      delete updated[`${track}-${idx}`];
    });
    setCheckedMap(updated);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  return (
    <>
      <section
        aria-label="Interactive enrollment requirements checklist"
        className={cn(
          "rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-6",
          className,
        )}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-5">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C79244]">
              <ClipboardCheck className="size-3.5" />
              Interactive Readiness Checklist
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
              Check Your Enrollment Documents
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Tick off documents you already have. Your progress stays saved on this device—missing
              documents can still be submitted later as to-follow items.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <span className="font-mono text-xs font-bold text-[#1a3a52] block">
                {readyCount} of {items.length} ready
              </span>
              <span className="text-[11px] text-muted-foreground">{progressPct}% prepared</span>
            </div>
            {readyCount > 0 ? (
              <button
                type="button"
                onClick={resetTrack}
                className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                aria-label="Reset checklist"
              >
                <RotateCcw className="size-3.5" />
              </button>
            ) : null}
          </div>
        </div>

        {/* Track selector */}
        <div className="flex flex-wrap gap-2">
          {(Object.keys(CHECKLIST_BY_TRACK) as ApplicantTrackId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setTrack(id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                track === id
                  ? "bg-[#1a3a52] text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              {CHECKLIST_BY_TRACK[id].label}
            </button>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full bg-emerald-600 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Interactive items */}
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {items.map((item, idx) => {
            const key = `${track}-${idx}`;
            const checked = Boolean(checkedMap[key]);
            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => toggleItem(idx)}
                  className={cn(
                    "w-full flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all",
                    checked
                      ? "border-emerald-500/40 bg-emerald-50/70 text-foreground"
                      : "border-border bg-background hover:border-[#1a3a52]/40",
                  )}
                >
                  <CheckCircle2
                    className={cn(
                      "size-4 shrink-0 mt-0.5 transition-colors",
                      checked ? "text-emerald-600" : "text-muted-foreground/40",
                    )}
                  />
                  <span
                    className={cn(
                      "text-xs sm:text-sm leading-relaxed",
                      checked && "line-through text-muted-foreground",
                    )}
                  >
                    {item}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-border">
          <p className="text-xs text-muted-foreground">
            {track === "shs"
              ? "Ready to reserve your SHS strand or verify your DepEd voucher?"
              : "Don't have every document yet? You can still start your online registration now."}
          </p>

          {track === "shs" ? (
            <Button
              type="button"
              onClick={() => {
                trackEvent("Checklist", "OpenShsInquiry", `${readyCount}/${items.length}`);
                setInquiryOpen(true);
              }}
              className="rounded-full bg-[#242854] text-white hover:bg-[#242854]/90 text-xs font-semibold gap-1.5 shrink-0"
            >
              <MessageSquareText className="size-3.5 text-[#C79244]" />
              Submit SHS Custom Inquiry
            </Button>
          ) : (
            <Button
              asChild
              className="rounded-full bg-[#1a3a52] text-white hover:bg-[#1a3a52]/90 text-xs font-semibold gap-1.5 shrink-0"
            >
              <Link
                href={`/apply?type=${currentTrack.level === "tesda" ? "tesda" : "college"}${courseCode ? `&course=${encodeURIComponent(courseCode)}` : ""}`}
                onClick={() =>
                  trackEvent("Checklist", "ProceedToApply", `${track}:${readyCount}/${items.length}`)
                }
              >
                <span>Proceed to Online Enrollment</span>
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          )}
        </div>
      </section>

      <CustomInquiryModal
        isOpen={inquiryOpen}
        onOpenChange={setInquiryOpen}
        preset={{
          level: "shs",
          courseCode,
          courseTitle,
          mode: "shs_inquiry",
          source: "enrollment-checklist",
        }}
      />
    </>
  );
}

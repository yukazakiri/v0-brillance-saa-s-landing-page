"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, RotateCcw, Sparkles } from "lucide-react";

import CourseApplyAction from "@/components/admissions/course-apply-action";
import EnrollmentStatusBadge from "@/components/banners/enrollment-status-badge";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { resolveCourseEnrollmentBadge } from "@/lib/banners/resolver";
import type { AcademicLevel } from "@/lib/banners/types";
import type { KoakademyEnrollmentStatus } from "@/lib/koakademy/types";
import type { Course } from "@/lib/sanity/types";
import { cn } from "@/lib/utils";

type HomepagePathfinderSectionProps = {
  courses: Course[];
  enrollmentStatus?: KoakademyEnrollmentStatus | null;
};

const BACKGROUNDS: Array<{
  id: string;
  label: string;
  hint: string;
  targetCategory: AcademicLevel;
}> = [
  {
    id: "grade10",
    label: "Grade 10 Completer",
    hint: "Explore Senior High tracks & DepEd Vouchers",
    targetCategory: "shs",
  },
  {
    id: "shs_grad",
    label: "SHS / High School Graduate",
    hint: "Explore CHED Bachelor’s Degrees",
    targetCategory: "ched",
  },
  {
    id: "transferee",
    label: "College Transferee",
    hint: "Continue your IT, Business, or Hospitality degree",
    targetCategory: "ched",
  },
  {
    id: "skills",
    label: "Fast-Track Skills / Career Shifter",
    hint: "Explore TESDA NC II & Short Courses",
    targetCategory: "tesda",
  },
];

const INTERESTS = [
  { id: "all", label: "Show All Matches", keywords: [] as string[] },
  {
    id: "tech",
    label: "IT, Coding & Tech",
    keywords: ["information technology", "bsit", "computer", "ict", "programming", "hardware", "tech"],
  },
  {
    id: "business",
    label: "Business & Finance",
    keywords: ["business", "bsba", "abm", "finance", "management", "accounting"],
  },
  {
    id: "hospitality",
    label: "Hospitality, Culinary & Care",
    keywords: ["hotel", "restaurant", "hospitality", "bread", "pastry", "bartending", "food", "housekeeping", "caregiving", "health"],
  },
];

export default function HomepagePathfinderSection({
  courses,
  enrollmentStatus,
}: HomepagePathfinderSectionProps) {
  const [selectedBg, setSelectedBg] = useState<string>("");
  const [selectedInterest, setSelectedInterest] = useState<string>("all");

  const activeBg = BACKGROUNDS.find((b) => b.id === selectedBg);

  const recommendations = useMemo(() => {
    if (!activeBg) return [];

    let pool = courses.filter((course) => {
      if (activeBg.targetCategory === "tesda") {
        return course.category === "tesda" || course.category === "short";
      }
      return course.category === activeBg.targetCategory;
    });

    const interestObj = INTERESTS.find((i) => i.id === selectedInterest);
    if (interestObj && interestObj.keywords.length > 0) {
      const narrowed = pool.filter((course) => {
        const text = [
          course.title,
          course.summary ?? "",
          course.credential ?? "",
          ...(course.careerPaths ?? []),
          ...(course.highlights ?? []),
        ]
          .join(" ")
          .toLowerCase();
        return interestObj.keywords.some((kw) => text.includes(kw));
      });
      if (narrowed.length > 0) {
        pool = narrowed;
      }
    }

    return pool.slice(0, 3);
  }, [activeBg, courses, selectedInterest]);

  if (courses.length === 0) return null;

  return (
    <section
      id="pathfinder"
      aria-labelledby="pathfinder-heading"
      className="w-full py-14 sm:py-20 bg-[#F7F5F3]"
    >
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 md:px-8">
        <div className="rounded-3xl border border-[#1a3a52]/15 bg-white p-6 sm:p-10 shadow-sm space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1a3a52]/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#1a3a52]">
                <Compass className="size-3.5 text-[#C79244]" />
                30-Second Program Matcher
              </span>
              <h2
                id="pathfinder-heading"
                className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1a3a52]"
              >
                Not sure which DCCP program fits you?
              </h2>
              <p className="text-sm text-[#605A57]">
                Pick your current level and interest to get instant matched courses with live
                enrollment status.
              </p>
            </div>

            {selectedBg ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedBg("");
                  setSelectedInterest("all");
                }}
                className="self-start md:self-auto text-xs gap-1.5 text-muted-foreground"
              >
                <RotateCcw className="size-3.5" />
                Start Over
              </Button>
            ) : null}
          </div>

          {/* Step 1: Background */}
          <div className="space-y-3">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Step 1 · Where are you right now?
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {BACKGROUNDS.map((bg) => {
                const isSelected = selectedBg === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => {
                      setSelectedBg(bg.id);
                      trackEvent("Pathfinder", "SelectBackground", bg.id);
                    }}
                    className={cn(
                      "rounded-2xl border p-4 text-left transition-all",
                      isSelected
                        ? "border-[#1a3a52] bg-[#1a3a52] text-white shadow-md"
                        : "border-border bg-[#F7F5F3]/60 text-[#1a3a52] hover:border-[#1a3a52]/40 hover:bg-white",
                    )}
                  >
                    <span className="block font-serif text-lg font-bold leading-snug">
                      {bg.label}
                    </span>
                    <span
                      className={cn(
                        "block text-xs mt-1",
                        isSelected ? "text-white/80" : "text-[#605A57]",
                      )}
                    >
                      {bg.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Interest Pills */}
          {activeBg ? (
            <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Step 2 · Narrow by field of interest
              </span>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((interest) => (
                  <button
                    key={interest.id}
                    type="button"
                    onClick={() => {
                      setSelectedInterest(interest.id);
                      trackEvent("Pathfinder", "SelectInterest", interest.id);
                    }}
                    className={cn(
                      "rounded-full px-4 py-2 text-xs font-semibold transition-colors",
                      selectedInterest === interest.id
                        ? "bg-[#C79244] text-[#112434]"
                        : "bg-muted text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {interest.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {/* Matched Results */}
          {activeBg ? (
            <div className="space-y-4 pt-2 animate-in fade-in duration-300">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1a3a52]">
                  <Sparkles className="size-3.5 text-[#C79244]" />
                  Recommended DCCP Programs for {activeBg.label}
                </span>
                <Link
                  href={`/courses?category=${activeBg.targetCategory}`}
                  className="text-xs font-semibold text-[#1a3a52] hover:text-[#C79244] inline-flex items-center gap-1"
                >
                  View all in catalog
                  <ArrowRight className="size-3" />
                </Link>
              </div>

              {recommendations.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {recommendations.map((course) => {
                    const badge = resolveCourseEnrollmentBadge(course, enrollmentStatus);
                    return (
                      <div
                        key={course.id}
                        className="flex flex-col justify-between rounded-2xl border border-border bg-[#F7F5F3]/50 p-5 gap-4"
                      >
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <EnrollmentStatusBadge badge={badge} />
                            <span className="font-mono text-[10px] uppercase text-muted-foreground">
                              {course.duration}
                            </span>
                          </div>
                          <Link href={`/courses/${course.slug}`}>
                            <h3 className="font-serif text-xl font-bold text-[#1a3a52] hover:underline leading-snug">
                              {course.title}
                            </h3>
                          </Link>
                          {course.summary ? (
                            <p className="text-xs text-[#605A57] line-clamp-2 leading-relaxed">
                              {course.summary}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border/70">
                          <CourseApplyAction
                            course={course}
                            enrollmentStatus={enrollmentStatus}
                            size="sm"
                            className="h-8 px-4 text-[11px]"
                          />
                          <Link
                            href={`/courses/${course.slug}`}
                            className="text-xs font-medium text-[#1a3a52] hover:underline"
                          >
                            Details →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  No direct matches in this category yet—browse the full catalog or send a custom
                  inquiry to Admissions.
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

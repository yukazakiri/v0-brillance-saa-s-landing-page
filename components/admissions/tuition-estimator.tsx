"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, MessageSquareText, Sparkles } from "lucide-react";

import CustomInquiryModal from "@/components/admissions/custom-inquiry-modal";
import { Button } from "@/components/ui/button";
import {
  calculateTuitionEstimate,
  findKoakademyCourseMatch,
  getEstimatorDiscounts,
  type PaymentPlan,
  type ShsVoucherTier,
} from "@/lib/admissions/tuition-calculator";
import { trackEvent } from "@/lib/analytics";
import type { AcademicLevel } from "@/lib/banners/types";
import type { KoakademyEnrollmentStatus } from "@/lib/koakademy/types";
import { cn } from "@/lib/utils";

type TuitionEstimatorProps = {
  defaultLevel?: AcademicLevel;
  lockedLevel?: boolean;
  courseCode?: string;
  courseTitle?: string;
  enrollmentStatus?: KoakademyEnrollmentStatus | null;
  className?: string;
};

const PHP_FORMATTER = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

function formatPhp(amount: number): string {
  return PHP_FORMATTER.format(amount);
}

export default function TuitionEstimator({
  defaultLevel = "ched",
  lockedLevel = false,
  courseCode,
  courseTitle,
  enrollmentStatus,
  className,
}: TuitionEstimatorProps) {
  const [level, setLevel] = useState<AcademicLevel>(defaultLevel);
  const [units, setUnits] = useState(21);
  const [discountPct, setDiscountPct] = useState(0);
  const [shsVoucherTier, setShsVoucherTier] = useState<ShsVoucherTier>("public_jhs");
  const [tesdaScholarship, setTesdaScholarship] = useState(false);
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan>("installment_3");
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const liveCourse = useMemo(
    () => findKoakademyCourseMatch(courseCode, enrollmentStatus),
    [courseCode, enrollmentStatus],
  );

  const discounts = useMemo(
    () => getEstimatorDiscounts(enrollmentStatus),
    [enrollmentStatus],
  );

  const estimate = useMemo(
    () =>
      calculateTuitionEstimate({
        level,
        units,
        tuitionPerUnit: liveCourse?.tuition_per_unit ?? 520,
        miscellaneousFee: liveCourse?.miscellaneous_fee ?? 3700,
        baseSemesterFee: liveCourse?.program_fee ?? undefined,
        discountPercentage: discountPct,
        shsVoucherTier,
        tesdaScholarship,
        paymentPlan,
      }),
    [level, units, liveCourse, discountPct, shsVoucherTier, tesdaScholarship, paymentPlan],
  );

  return (
    <>
      <section
        aria-label="Tuition and voucher estimator"
        className={cn(
          "rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xs",
          className,
        )}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border pb-5">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C79244]">
              <Calculator className="size-3.5" />
              Interactive Cost &amp; Voucher Planner
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">
              Estimate Your Tuition &amp; Subsidies
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {liveCourse
                ? `Using live rate data from DCCPHub for ${liveCourse.code}.`
                : "Plan semester costs with DepEd Vouchers, scholarships, and flexible installment plans."}
            </p>
          </div>
          {liveCourse ? (
            <span className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800">
              <Sparkles className="size-3" />
              Live Koakademy Rates
            </span>
          ) : null}
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls */}
          <div className="lg:col-span-7 space-y-5">
            {!lockedLevel ? (
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  1. Select Academic Level
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { id: "ched", label: "College" },
                      { id: "shs", label: "Senior High" },
                      { id: "tesda", label: "TESDA" },
                      { id: "short", label: "Short Course" },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setLevel(item.id);
                        trackEvent("TuitionEstimator", "SelectLevel", item.id);
                      }}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-xs font-semibold transition-colors",
                        level === item.id
                          ? "border-[#1a3a52] bg-[#1a3a52] text-white"
                          : "border-border bg-background text-foreground hover:border-[#1a3a52]/40",
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {level === "ched" ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="estimator-units" className="font-semibold uppercase tracking-wider text-muted-foreground">
                      Enrolled Units per Semester
                    </label>
                    <span className="font-mono font-bold text-foreground">
                      {units} units
                    </span>
                  </div>
                  <input
                    id="estimator-units"
                    type="range"
                    min={9}
                    max={27}
                    step={3}
                    value={units}
                    onChange={(e) => setUnits(Number(e.target.value))}
                    className="w-full accent-[#1a3a52] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-muted-foreground">
                    <span>9 units (Part-time)</span>
                    <span>21 units (Regular)</span>
                    <span>27 units (Max)</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="estimator-discount" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Scholarship / Discount Tier
                  </label>
                  <select
                    id="estimator-discount"
                    value={discountPct}
                    onChange={(e) => setDiscountPct(Number(e.target.value))}
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-xs sm:text-sm text-foreground outline-none focus-visible:border-ring"
                  >
                    <option value={0}>Standard Tuition (No Discount)</option>
                    {discounts.map((d) => (
                      <option key={d.id} value={d.percentage}>
                        {d.name} ({d.percentage}% off tuition)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : null}

            {level === "shs" ? (
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  DepEd Senior High School Voucher Status
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      {
                        id: "public_jhs",
                        title: "Public JHS Completer",
                        desc: "Automatic DepEd Voucher recipient",
                      },
                      {
                        id: "esc_grantee",
                        title: "Private JHS ESC Grantee",
                        desc: "Automatic partial voucher coverage",
                      },
                      {
                        id: "qvr_private",
                        title: "Private JHS QVR Applicant",
                        desc: "Subject to PEAC QVR approval",
                      },
                      {
                        id: "none",
                        title: "Non-Voucher / Regular",
                        desc: "Standard installment payment options",
                      },
                    ] as const
                  ).map((tier) => (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setShsVoucherTier(tier.id)}
                      className={cn(
                        "rounded-xl border p-3 text-left transition-all",
                        shsVoucherTier === tier.id
                          ? "border-[#242854] bg-[#242854]/5 ring-1 ring-[#242854]"
                          : "border-border bg-background hover:border-foreground/40",
                      )}
                    >
                      <span className="block text-xs font-semibold text-foreground">
                        {tier.title}
                      </span>
                      <span className="block text-[11px] text-muted-foreground mt-0.5">
                        {tier.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {level === "tesda" ? (
              <div className="rounded-xl border border-border bg-background p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-foreground">
                    TESDA Scholarship Slot (TWSP / PESFA / STEP)
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Toggle to preview subsidized training fee when scholarship slots are open.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={tesdaScholarship}
                  onChange={(e) => setTesdaScholarship(e.target.checked)}
                  aria-label="Apply TESDA scholarship"
                  className="size-4 accent-[#1a3a52] cursor-pointer"
                />
              </div>
            ) : null}

            {/* Payment plan */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Payment Scheme
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(
                  [
                    { id: "full_cash", label: "Full Cash", hint: "5% cash discount" },
                    { id: "installment_3", label: "3-Term Plan", hint: "DP + Midterm + Finals" },
                    { id: "monthly_5", label: "Monthly Plan", hint: "Downpayment + 4 mos" },
                  ] as const
                ).map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setPaymentPlan(plan.id)}
                    className={cn(
                      "rounded-xl border p-3 text-left transition-colors",
                      paymentPlan === plan.id
                        ? "border-[#1a3a52] bg-[#1a3a52]/5 ring-1 ring-[#1a3a52]"
                        : "border-border bg-background hover:border-foreground/40",
                    )}
                  >
                    <span className="block text-xs font-semibold text-foreground">
                      {plan.label}
                    </span>
                    <span className="block text-[11px] text-muted-foreground mt-0.5">
                      {plan.hint}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-5 rounded-2xl bg-[#1a3a52] text-white p-6 space-y-4 shadow-md">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#f3d199]">
                {estimate.label}
              </span>
              <div className="mt-1 font-serif text-4xl font-bold tracking-tight">
                {formatPhp(estimate.netSemesterTotal)}
              </div>
            </div>

            <dl className="space-y-2 border-y border-white/15 py-3 text-xs">
              <div className="flex justify-between">
                <dt className="text-white/75">Base Tuition &amp; Misc</dt>
                <dd className="font-mono">{formatPhp(estimate.grossAmount)}</dd>
              </div>
              {estimate.subsidyOrDiscountAmount > 0 ? (
                <div className="flex justify-between text-emerald-300">
                  <dt>
                    {level === "shs"
                      ? "DepEd Voucher Subsidy"
                      : level === "tesda" && tesdaScholarship
                        ? "TESDA Scholarship"
                        : "Scholarship / Discount"}
                  </dt>
                  <dd className="font-mono">
                    -{formatPhp(estimate.subsidyOrDiscountAmount)}
                  </dd>
                </div>
              ) : null}
              {estimate.cashDiscountAmount > 0 ? (
                <div className="flex justify-between text-emerald-300">
                  <dt>Full Cash Discount (5%)</dt>
                  <dd className="font-mono">-{formatPhp(estimate.cashDiscountAmount)}</dd>
                </div>
              ) : null}
            </dl>

            {paymentPlan !== "full_cash" && estimate.netSemesterTotal > 0 ? (
              <div className="rounded-xl bg-white/10 p-3.5 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-white/80">Est. Upon Enrollment</span>
                  <strong className="font-mono text-[#f3d199]">
                    {formatPhp(estimate.downpaymentEstimate)}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/80">
                    Then {estimate.installmentCount} payments of
                  </span>
                  <strong className="font-mono">
                    {formatPhp(estimate.perInstallmentAmount)}
                  </strong>
                </div>
              </div>
            ) : null}

            <div className="pt-1 flex flex-col gap-2">
              {level === "shs" ? (
                <Button
                  type="button"
                  onClick={() => {
                    trackEvent("TuitionEstimator", "OpenShsInquiry", courseTitle || "shs");
                    setInquiryOpen(true);
                  }}
                  className="w-full rounded-full bg-[#C79244] text-[#112434] hover:bg-[#d6a354] font-semibold text-xs gap-1.5"
                >
                  <MessageSquareText className="size-3.5" />
                  Verify SHS Voucher via Custom Inquiry
                </Button>
              ) : (
                <Button
                  asChild
                  className="w-full rounded-full bg-[#C79244] text-[#112434] hover:bg-[#d6a354] font-semibold text-xs"
                >
                  <Link
                    href={`/apply?type=${level === "tesda" ? "tesda" : "college"}${courseCode ? `&course=${encodeURIComponent(courseCode)}` : ""}`}
                    onClick={() =>
                      trackEvent("TuitionEstimator", "ClickApply", courseCode || level)
                    }
                  >
                    Proceed to Official Assessment
                  </Link>
                </Button>
              )}
              <p className="text-[10px] leading-relaxed text-white/65">
                Illustrative estimate only. Official tuition assessment and laboratory fees
                are confirmed by the DCCP Baguio Registrar &amp; Cashier upon enrollment.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CustomInquiryModal
        isOpen={inquiryOpen}
        onOpenChange={setInquiryOpen}
        preset={{
          level,
          courseCode,
          courseTitle,
          mode: level === "shs" ? "shs_inquiry" : "general_inquiry",
          source: "tuition-estimator",
        }}
      />
    </>
  );
}

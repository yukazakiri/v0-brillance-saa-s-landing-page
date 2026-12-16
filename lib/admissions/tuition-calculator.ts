import type {
  KoakademyDiscount,
  KoakademyEnrollmentStatus,
  KoakademyOpenCourse,
} from "@/lib/koakademy/types";
import type { AcademicLevel } from "@/lib/banners/types";

export type PaymentPlan = "full_cash" | "installment_3" | "monthly_5";

export type ShsVoucherTier =
  | "public_jhs"
  | "esc_grantee"
  | "qvr_private"
  | "none";

export type TuitionEstimateInput = {
  level: AcademicLevel;
  units?: number;
  tuitionPerUnit?: number;
  miscellaneousFee?: number;
  baseSemesterFee?: number;
  discountPercentage?: number;
  shsVoucherTier?: ShsVoucherTier;
  tesdaScholarship?: boolean;
  paymentPlan: PaymentPlan;
};

export type TuitionEstimateResult = {
  grossAmount: number;
  subsidyOrDiscountAmount: number;
  cashDiscountAmount: number;
  netSemesterTotal: number;
  downpaymentEstimate: number;
  installmentCount: number;
  perInstallmentAmount: number;
  label: string;
};

const SHS_VOUCHER_VALUES_NCR_OUTSIDE: Record<ShsVoucherTier, number> = {
  public_jhs: 8750, // per semester share of PHP 17,500 DepEd SHS Voucher (non-NCR)
  esc_grantee: 7000, // per semester share of PHP 14,000 ESC voucher
  qvr_private: 7000, // Qualified Voucher Recipient
  none: 0,
};

export function findKoakademyCourseMatch(
  courseCode: string | undefined,
  enrollmentStatus?: KoakademyEnrollmentStatus | null,
): KoakademyOpenCourse | undefined {
  if (!courseCode || !enrollmentStatus?.open_courses?.length) return undefined;
  const normalized = courseCode.trim().toUpperCase();
  return enrollmentStatus.open_courses.find(
    (c) => c.code.trim().toUpperCase() === normalized,
  );
}

export function getEstimatorDiscounts(
  enrollmentStatus?: KoakademyEnrollmentStatus | null,
): KoakademyDiscount[] {
  if (enrollmentStatus?.discounts && enrollmentStatus.discounts.length > 0) {
    return enrollmentStatus.discounts;
  }

  return [
    { id: 1, name: "Academic Honor / Dean's List (25%)", percentage: 25 },
    { id: 2, name: "Sibling / Family Grant (10%)", percentage: 10 },
    { id: 3, name: "Working Student / Alumni Grant (15%)", percentage: 15 },
    { id: 4, name: "Full Academic Scholarship (100% Tuition)", percentage: 100 },
  ];
}

export function calculateTuitionEstimate(
  input: TuitionEstimateInput,
): TuitionEstimateResult {
  const safeDiscountPct = Math.max(0, Math.min(100, input.discountPercentage ?? 0));

  let tuitionPart = 0;
  let miscPart = 0;
  let subsidyOrDiscountAmount = 0;
  let label = "Estimated per semester";

  if (input.level === "shs") {
    const basePerSem = input.baseSemesterFee ?? 9500;
    tuitionPart = basePerSem;
    miscPart = 0;
    const voucherAmount =
      SHS_VOUCHER_VALUES_NCR_OUTSIDE[input.shsVoucherTier ?? "public_jhs"] ?? 0;
    subsidyOrDiscountAmount = Math.min(basePerSem, voucherAmount);
    label = "Estimated SHS balance per semester";
  } else if (input.level === "tesda") {
    const baseProgramFee = input.baseSemesterFee ?? 12000;
    tuitionPart = baseProgramFee;
    miscPart = 0;
    subsidyOrDiscountAmount = input.tesdaScholarship
      ? baseProgramFee
      : Math.round((baseProgramFee * safeDiscountPct) / 100);
    label = "Estimated TESDA training fee";
  } else if (input.level === "short") {
    const baseFee = input.baseSemesterFee ?? 4500;
    tuitionPart = baseFee;
    miscPart = 0;
    subsidyOrDiscountAmount = Math.round((baseFee * safeDiscountPct) / 100);
    label = "Estimated short course fee";
  } else {
    // College (CHED)
    const units = Math.max(3, Math.min(30, input.units ?? 21));
    const rate = input.tuitionPerUnit ?? 520;
    tuitionPart = units * rate;
    miscPart = input.miscellaneousFee ?? 3700;
    subsidyOrDiscountAmount = Math.round((tuitionPart * safeDiscountPct) / 100);
    label = `Estimated for ${units} units (1 semester)`;
  }

  const grossAmount = Math.round(tuitionPart + miscPart);
  const afterSubsidy = Math.max(0, grossAmount - subsidyOrDiscountAmount);

  const cashDiscountAmount =
    input.paymentPlan === "full_cash" && afterSubsidy > 0
      ? Math.round(afterSubsidy * 0.05)
      : 0;

  const netSemesterTotal = Math.max(0, afterSubsidy - cashDiscountAmount);

  if (netSemesterTotal === 0 || input.paymentPlan === "full_cash") {
    return {
      grossAmount,
      subsidyOrDiscountAmount,
      cashDiscountAmount,
      netSemesterTotal,
      downpaymentEstimate: netSemesterTotal,
      installmentCount: 1,
      perInstallmentAmount: netSemesterTotal,
      label,
    };
  }

  if (input.paymentPlan === "installment_3") {
    const downpayment = Math.round(netSemesterTotal * 0.4);
    const remaining = Math.max(0, netSemesterTotal - downpayment);
    return {
      grossAmount,
      subsidyOrDiscountAmount,
      cashDiscountAmount: 0,
      netSemesterTotal,
      downpaymentEstimate: downpayment,
      installmentCount: 2,
      perInstallmentAmount: Math.round(remaining / 2),
      label,
    };
  }

  // monthly_5
  const downpayment = Math.round(netSemesterTotal * 0.25);
  const remaining = Math.max(0, netSemesterTotal - downpayment);
  return {
    grossAmount,
    subsidyOrDiscountAmount,
    cashDiscountAmount: 0,
    netSemesterTotal,
    downpaymentEstimate: downpayment,
    installmentCount: 4,
    perInstallmentAmount: Math.round(remaining / 4),
    label,
  };
}

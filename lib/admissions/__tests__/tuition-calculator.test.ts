import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { calculateTuitionEstimate } from "../tuition-calculator";

describe("Tuition & Voucher Estimator", () => {
  it("calculates college tuition with per-unit discount and installment split", () => {
    const result = calculateTuitionEstimate({
      level: "ched",
      units: 20,
      tuitionPerUnit: 500,
      miscellaneousFee: 3700,
      discountPercentage: 25,
      paymentPlan: "installment_3",
    });

    // Tuition = 10,000, Misc = 3,700, Gross = 13,700
    // 25% tuition discount = 2,500 -> Net = 11,200
    assert.equal(result.grossAmount, 13700);
    assert.equal(result.subsidyOrDiscountAmount, 2500);
    assert.equal(result.netSemesterTotal, 11200);
    assert.equal(result.installmentCount, 2);
    assert.equal(
      result.downpaymentEstimate + result.perInstallmentAmount * 2,
      11200,
    );
  });

  it("applies DepEd SHS Voucher reduction for public JHS completers", () => {
    const result = calculateTuitionEstimate({
      level: "shs",
      baseSemesterFee: 9500,
      shsVoucherTier: "public_jhs",
      paymentPlan: "full_cash",
    });

    assert.equal(result.grossAmount, 9500);
    assert.equal(result.subsidyOrDiscountAmount, 8750);
    assert.ok(result.netSemesterTotal < 800);
  });

  it("zeroes balance when TESDA scholarship is selected", () => {
    const result = calculateTuitionEstimate({
      level: "tesda",
      baseSemesterFee: 12000,
      tesdaScholarship: true,
      paymentPlan: "monthly_5",
    });

    assert.equal(result.netSemesterTotal, 0);
    assert.equal(result.downpaymentEstimate, 0);
  });
});

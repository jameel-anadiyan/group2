import { describe, it, expect } from "vitest";
import { getProductById } from "@/lib/registry";
import {
  computeValuation,
  computeRedesignNetPayable,
  formatMoney,
  getValuationConfig,
} from "@/lib/valuation";
import type { Concept } from "@/lib/schema";

describe("Phase 3: Deterministic valuation engine", () => {
  const p03 = getProductById("P03")!;
  const config = getValuationConfig();

  it("computes intrinsic metal value, 2.5% certified deduction, cash range, and 100% exchange credit accurately", () => {
    // P03: netMetalG = 1.61 g, 18K (75%), rate = 9000 INR/g
    // Metal value = 1.61 * 0.75 * 9000 = 10867.5 → 10868 INR
    const res = computeValuation(
      p03,
      { rate24kInr: 9000, currency: "INR", conditionAdjPct: 0 },
      config
    );

    expect(res.metalValueInr).toBe(10868);
    expect(res.stoneStatus).toBe("needs_valuer_input");
    expect(res.stoneRecoveryInr).toBe(0);
    expect(res.refiningDeductionPct).toBe(2.5);
    expect(res.refiningDeductionInr).toBe(Math.round(10868 * 0.025));
    expect(res.cashBuybackInr).toBe(res.metalValueInr - res.refiningDeductionInr);
    expect(res.exchangeCreditInr).toBe(res.metalValueInr);
    expect(res.exchangeAdvantageInr).toBe(res.refiningDeductionInr);
    expect(res.cashBuybackRangeInr.low).toBeLessThan(res.cashBuybackInr);
    expect(res.cashBuybackRangeInr.high).toBeGreaterThan(res.cashBuybackInr);
  });

  it("applies natural-certified stone recovery (80%) only when valuer supplies a stone value", () => {
    const res = computeValuation(
      p03,
      {
        rate24kInr: 9000,
        currency: "INR",
        conditionAdjPct: 0,
        stoneValueOverrideInr: 20000,
      },
      config
    );

    expect(res.stoneStatus).toBe("valued");
    expect(res.stoneRecoveryPct).toBe(80);
    expect(res.stoneRecoveryInr).toBe(16000);
    expect(res.exchangeCreditInr).toBe(res.metalValueInr + 16000);
    expect(res.cashBuybackInr).toBe(
      res.metalValueInr - res.refiningDeductionInr + 16000
    );
  });

  it("applies condition adjustment transparently to cash buyback", () => {
    const base = computeValuation(
      p03,
      { rate24kInr: 9000, conditionAdjPct: 0 },
      config
    );
    const worn = computeValuation(
      p03,
      { rate24kInr: 9000, conditionAdjPct: -5 },
      config
    );

    expect(worn.conditionAdjInr).toBeLessThan(0);
    expect(worn.cashBuybackInr).toBeLessThan(base.cashBuybackInr);
    expect(worn.breakdown.some((b) => b.id === "condition-adj")).toBe(true);
  });

  it("computes net payable when applying exchange credit to a redesign concept", () => {
    const valuation = computeValuation(
      p03,
      { rate24kInr: 9000, stoneValueOverrideInr: 15000 },
      config
    );

    const concept: Concept = {
      id: "B",
      title: "Heritage Drop Convertible Earrings",
      styleTag: "Royal Heritage",
      summary: "Refined festive drop silhouette reusing all 20 diamonds and 2 red pear stones.",
      highlights: [
        "Scalloped open-back gallery",
        "100% stone reuse",
        "Balanced everyday drop weight",
      ],
      stonePlan: "Reuses all 20 VVS-EF diamonds and 2 pear red gemstones.",
      metalPlan: "Refined 18K yellow gold with lighter articulated links.",
      estRedesignWeightG: 1.5,
      metalReusePct: 93,
      indicativeMakingChargePct: 16,
      imagePrompt: "Test prompt",
    };

    const payable = computeRedesignNetPayable(p03, concept, valuation);
    expect(payable.conceptId).toBe("B");
    expect(payable.appliedExchangeCreditInr).toBe(valuation.exchangeCreditInr);
    expect(payable.makingChargeInr).toBe(
      Math.round(payable.redesignedMetalValueInr * 0.16)
    );
    expect(payable.netPayableInr).toBeGreaterThanOrEqual(0);
  });

  it("formats INR and USD cleanly", () => {
    expect(formatMoney(44200, "INR")).toContain("44,200");
    expect(formatMoney(44200, "USD", 0.0117)).toContain("$");
  });
});

import valuationConfigJson from "../../registry/config/valuation.json";
import {
  ValuationConfigSchema,
  type Concept,
  type Product,
  type ValuationConfig,
} from "@/lib/schema";

export interface ValuationBreakdownLine {
  id: string;
  label: string;
  formula: string;
  amountInr: number | null;
  type: "credit" | "deduction" | "info" | "total";
}

export interface ValuationResult {
  productId: string;
  productName: string;
  currency: "INR" | "USD";
  usdPerInrRate: number;
  rate24kInrPerG: number;
  netMetalG: number;
  purityPct: number;
  metalValueInr: number;
  refiningDeductionPct: number;
  refiningDeductionInr: number;
  conditionAdjPct: number;
  conditionAdjInr: number;
  stoneStatus: "valued" | "needs_valuer_input";
  stoneValueInputInr: number | null;
  stoneRecoveryPct: number;
  stoneRecoveryInr: number;
  cashBuybackInr: number;
  cashBuybackRangeInr: {
    low: number;
    high: number;
  };
  exchangeCreditInr: number;
  exchangeAdvantageInr: number;
  isCertified: boolean;
  breakdown: ValuationBreakdownLine[];
  policyNote: string;
}

export interface RedesignPayableResult {
  conceptId: Concept["id"];
  conceptTitle: string;
  estRedesignWeightG: number;
  redesignedMetalValueInr: number;
  indicativeMakingChargePct: number;
  makingChargeInr: number;
  carriedStoneValueInr: number;
  grossNewPieceEstimateInr: number;
  appliedExchangeCreditInr: number;
  netPayableInr: number;
  creditSurplusInr: number;
}

export function getValuationConfig(): ValuationConfig {
  return ValuationConfigSchema.parse(valuationConfigJson);
}

function roundInr(n: number): number {
  return Math.round(n);
}

export function selectStoneRecoveryPct(
  product: Product,
  config: ValuationConfig
): number {
  const hasNatural = product.stones.some((s) => s.natural === true);
  const allLabGrown =
    product.stones.length > 0 && product.stones.every((s) => s.natural === false);
  const hasLabReport = Boolean(product.labReport.reportNumber);

  if (allLabGrown) return config.stoneRecoveryPct.labGrown;
  if (hasNatural && hasLabReport) return config.stoneRecoveryPct.naturalCertified;
  return config.stoneRecoveryPct.uncertified;
}

/**
 * Deterministic, pure TypeScript valuation calculator (BUILD_PLAN §7 Slide 2c).
 * The AI model must NEVER generate or modify these figures.
 */
export function computeValuation(
  product: Product,
  params: {
    rate24kInr: number;
    currency?: "INR" | "USD";
    conditionAdjPct?: number;
    stoneValueOverrideInr?: number | null;
  },
  configOverride?: ValuationConfig
): ValuationResult {
  const config = configOverride ?? getValuationConfig();
  const currency = params.currency ?? "INR";
  const rate24kInrPerG = params.rate24kInr;
  const conditionAdjPct = params.conditionAdjPct ?? 0;

  const netMetalG = product.weights.netMetalG ?? 0;
  const purityPct = product.metal.purityPct ?? 0;
  const isCertified = Boolean(product.labReport.reportNumber);

  // 1. Intrinsic metal value = net metal g × purity × 24K rate per g
  const metalValueInr = roundInr(netMetalG * (purityPct / 100) * rate24kInrPerG);

  // 2. Stone value — strictly supplied or entered live by valuer; NEVER invented silently
  const effectiveStoneValueInr =
    params.stoneValueOverrideInr !== undefined
      ? params.stoneValueOverrideInr
      : product.pricing.stoneValueInr;

  const stoneStatus: ValuationResult["stoneStatus"] =
    effectiveStoneValueInr !== null && effectiveStoneValueInr > 0
      ? "valued"
      : "needs_valuer_input";

  const stoneRecoveryPct = selectStoneRecoveryPct(product, config);
  const stoneRecoveryInr =
    stoneStatus === "valued" && effectiveStoneValueInr !== null
      ? roundInr(effectiveStoneValueInr * (stoneRecoveryPct / 100))
      : 0;

  // 3. Deductions on cash buyback
  const refiningDeductionPct = isCertified
    ? config.metalDeductionPctCertified
    : config.metalDeductionPctUncertified;
  const refiningDeductionInr = roundInr(
    metalValueInr * (refiningDeductionPct / 100)
  );
  const conditionAdjInr = roundInr(metalValueInr * (conditionAdjPct / 100));

  // 4. Cash buyback & ± variance range
  const cashBuybackInr = Math.max(
    0,
    roundInr(metalValueInr - refiningDeductionInr + conditionAdjInr + stoneRecoveryInr)
  );
  const variance = config.cashRangeVariancePct / 100;
  const cashBuybackRangeInr = {
    low: Math.max(0, roundInr(cashBuybackInr * (1 - variance))),
    high: roundInr(cashBuybackInr * (1 + variance)),
  };

  // 5. Exchange / redesign credit (up to 100% metal value + stone recovery)
  const exchangeCreditInr = roundInr(
    metalValueInr * (config.exchangeMetalCreditPct / 100) + stoneRecoveryInr
  );
  const exchangeAdvantageInr = Math.max(0, exchangeCreditInr - cashBuybackInr);

  const breakdown: ValuationBreakdownLine[] = [
    {
      id: "metal-value",
      label: `Intrinsic ${product.metal.karat ?? ""} ${product.metal.type} value`.trim(),
      formula: `${netMetalG.toFixed(3)} g × ${purityPct}% × ₹${rate24kInrPerG.toLocaleString("en-IN")}/g`,
      amountInr: metalValueInr,
      type: "credit",
    },
    {
      id: "stone-recovery",
      label:
        stoneStatus === "valued"
          ? `Stone recovery (${stoneRecoveryPct}% of valuer stone value)`
          : "Stone recovery (needs valuer input)",
      formula:
        stoneStatus === "valued" && effectiveStoneValueInr !== null
          ? `₹${effectiveStoneValueInr.toLocaleString("en-IN")} × ${stoneRecoveryPct}%`
          : "Valuer inspects & enters stone value live",
      amountInr: stoneStatus === "valued" ? stoneRecoveryInr : null,
      type: stoneStatus === "valued" ? "credit" : "info",
    },
    {
      id: "refining-deduction",
      label: `Cash buyback refining & handling (${refiningDeductionPct}%)`,
      formula: `−${refiningDeductionPct}% on metal (${isCertified ? "lab-certified rate" : "uncertified rate"})`,
      amountInr: -refiningDeductionInr,
      type: "deduction",
    },
  ];

  if (conditionAdjPct !== 0) {
    breakdown.push({
      id: "condition-adj",
      label: `Physical condition adjustment (${conditionAdjPct > 0 ? "+" : ""}${conditionAdjPct}%)`,
      formula: `${conditionAdjPct}% on metal value`,
      amountInr: conditionAdjInr,
      type: conditionAdjInr < 0 ? "deduction" : "credit",
    });
  }

  breakdown.push(
    {
      id: "cash-total",
      label: "Indicative Cash Buyback",
      formula: `Metal − deductions + stone recovery (±${config.cashRangeVariancePct}% range)`,
      amountInr: cashBuybackInr,
      type: "total",
    },
    {
      id: "exchange-total",
      label: "Exchange / Redesign Credit",
      formula: `${config.exchangeMetalCreditPct}% metal value + stone recovery (zero refining deduction)`,
      amountInr: exchangeCreditInr,
      type: "total",
    }
  );

  return {
    productId: product.id,
    productName: product.name,
    currency,
    usdPerInrRate: config.usdPerInrRate,
    rate24kInrPerG,
    netMetalG,
    purityPct,
    metalValueInr,
    refiningDeductionPct,
    refiningDeductionInr,
    conditionAdjPct,
    conditionAdjInr,
    stoneStatus,
    stoneValueInputInr: effectiveStoneValueInr,
    stoneRecoveryPct,
    stoneRecoveryInr,
    cashBuybackInr,
    cashBuybackRangeInr,
    exchangeCreditInr,
    exchangeAdvantageInr,
    isCertified,
    breakdown,
    policyNote:
      config.note ??
      "Indicative estimate only; final value requires physical valuer sign-off.",
  };
}

/**
 * Applies Exchange / Redesign Credit to a chosen Redesign Concept (A / B / C).
 */
export function computeRedesignNetPayable(
  product: Product,
  concept: Concept,
  valuation: ValuationResult
): RedesignPayableResult {
  const purityPct = product.metal.purityPct ?? 75;
  const redesignedMetalValueInr = roundInr(
    concept.estRedesignWeightG * (purityPct / 100) * valuation.rate24kInrPerG
  );
  const makingChargeInr = roundInr(
    redesignedMetalValueInr * (concept.indicativeMakingChargePct / 100)
  );
  // Customer's original stones are reused in the redesign, so stone recovery credit offsets stone transfer cost.
  const carriedStoneValueInr = valuation.stoneRecoveryInr;
  const grossNewPieceEstimateInr =
    redesignedMetalValueInr + makingChargeInr + carriedStoneValueInr;

  const delta = grossNewPieceEstimateInr - valuation.exchangeCreditInr;
  return {
    conceptId: concept.id,
    conceptTitle: concept.title,
    estRedesignWeightG: concept.estRedesignWeightG,
    redesignedMetalValueInr,
    indicativeMakingChargePct: concept.indicativeMakingChargePct,
    makingChargeInr,
    carriedStoneValueInr,
    grossNewPieceEstimateInr,
    appliedExchangeCreditInr: valuation.exchangeCreditInr,
    netPayableInr: Math.max(0, delta),
    creditSurplusInr: Math.max(0, -delta),
  };
}

export function formatMoney(
  amountInr: number,
  currency: "INR" | "USD",
  usdPerInrRate = 0.0117
): string {
  if (currency === "USD") {
    const usd = amountInr * usdPerInrRate;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(usd);
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amountInr);
}

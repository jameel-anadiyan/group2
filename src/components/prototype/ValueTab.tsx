"use client";

import { useMemo, useState } from "react";
import {
  Scale,
  HelpCircle,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import type { Concept, Product } from "@/lib/schema";
import {
  computeValuation,
  computeRedesignNetPayable,
  formatMoney,
  getValuationConfig,
} from "@/lib/valuation";
import type { GeneratedConceptItem } from "@/components/prototype/RedesignTab";

interface ValueTabProps {
  product: Product;
  demoMode: boolean;
  rate24kInr: number;
  onRateChange: (rate: number) => void;
  currency: "INR" | "USD";
  onCurrencyChange: (c: "INR" | "USD") => void;
  stoneValueOverrideInr: number | null;
  onStoneValueOverrideChange: (val: number | null) => void;
  concepts: GeneratedConceptItem[];
  selectedConceptId: Concept["id"] | null;
  onSelectConceptId: (id: Concept["id"]) => void;
}

export function ValueTab({
  product,
  demoMode,
  rate24kInr,
  onRateChange,
  currency,
  onCurrencyChange,
  stoneValueOverrideInr,
  onStoneValueOverrideChange,
  concepts,
  selectedConceptId,
  onSelectConceptId,
}: ValueTabProps) {
  const config = useMemo(() => getValuationConfig(), []);
  const [conditionAdjPct, setConditionAdjPct] = useState(0);
  const [explainerState, setExplainerState] = useState<{
    productId: string;
    text: string;
  } | null>(null);
  const [explaining, setExplaining] = useState(false);

  const explainer =
    explainerState?.productId === product.id ? explainerState.text : null;

  // Deterministic live calculation — zero AI involved in numbers
  const valuation = useMemo(
    () =>
      computeValuation(
        product,
        {
          rate24kInr: rate24kInr > 0 ? rate24kInr : config.defaultRate24kInrPerG,
          currency,
          conditionAdjPct,
          stoneValueOverrideInr,
        },
        config
      ),
    [
      product,
      rate24kInr,
      currency,
      conditionAdjPct,
      stoneValueOverrideInr,
      config,
    ]
  );

  const selectedConcept = useMemo(() => {
    if (concepts.length === 0) return null;
    if (selectedConceptId) {
      return (
        concepts.find((c) => c.concept.id === selectedConceptId)?.concept ??
        concepts[0].concept
      );
    }
    return concepts[0].concept;
  }, [concepts, selectedConceptId]);

  const redesignPayable = useMemo(() => {
    if (!selectedConcept) return null;
    return computeRedesignNetPayable(product, selectedConcept, valuation);
  }, [product, selectedConcept, valuation]);

  async function fetchExplainer() {
    setExplaining(true);
    try {
      const res = await fetch("/api/valuation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rate24kInr,
          currency,
          conditionAdjPct,
          stoneValueOverrideInr,
          includeExplainer: true,
          demoMode,
        }),
      });
      const data = await res.json();
      if (data.explainer) {
        setExplainerState({ productId: product.id, text: data.explainer });
      }
    } catch {
      setExplainerState({
        productId: product.id,
        text: `Exchange credit (${formatMoney(valuation.exchangeCreditInr, currency, valuation.usdPerInrRate)}) is higher than cash buyback (${formatMoney(valuation.cashBuybackInr, currency, valuation.usdPerInrRate)}) because cash buyback deducts ${valuation.refiningDeductionPct}% for refining and handling, whereas exchange credits 100% of intrinsic gold value toward your redesign.`,
      });
    } finally {
      setExplaining(false);
    }
  }

  const fmt = (inr: number) =>
    formatMoney(inr, currency, valuation.usdPerInrRate);

  return (
    <div className="flex h-full flex-col gap-3 min-h-0 overflow-y-auto pr-1">
      {/* Controls bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3.5">
        <div>
          <label className="block text-[10px] uppercase tracking-wider text-[var(--muted)] mb-1">
            24K Gold Rate (₹ / g)
          </label>
          <input
            type="number"
            min={1000}
            max={50000}
            step={50}
            value={rate24kInr}
            onChange={(e) => onRateChange(Number(e.target.value) || 0)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-code text-xs text-[var(--text)] focus:border-[var(--gold)] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-[var(--muted)] mb-1">
            Valuer Stone Value (₹)
          </label>
          <input
            type="number"
            min={0}
            step={500}
            placeholder="Needs valuer input"
            value={stoneValueOverrideInr ?? ""}
            onChange={(e) => {
              const raw = e.target.value.trim();
              onStoneValueOverrideChange(raw === "" ? null : Math.max(0, Number(raw)));
            }}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-code text-xs text-[var(--text)] placeholder:text-[var(--warn)]/75 focus:border-[var(--gold)] focus:outline-none"
          />
        </div>

        <div>
          <label className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[var(--muted)] mb-1">
            <span>Condition Adj.</span>
            <span className="font-code text-[var(--gold)]">{conditionAdjPct}%</span>
          </label>
          <input
            type="range"
            min={-15}
            max={0}
            step={1}
            value={conditionAdjPct}
            onChange={(e) => setConditionAdjPct(Number(e.target.value))}
            className="w-full accent-[var(--gold)] mt-1.5"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-[var(--muted)] mb-1">
            Display Currency
          </label>
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0.5">
            {(["INR", "USD"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => onCurrencyChange(c)}
                className={`rounded-lg py-1 font-code text-xs transition-colors ${
                  currency === c
                    ? "bg-[var(--gold-soft)] text-[var(--gold)] font-semibold"
                    : "text-[var(--muted)]"
                }`}
              >
                {c === "INR" ? "₹ INR" : "$ USD"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main split: Breakdown + Exchange vs Cash + Apply to Concept */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
        {/* Left 7 cols: Summary Cards + Breakdown Table */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          {/* Two big value cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
              <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                Indicative Cash Buyback
              </p>
              <p className="mt-1 font-code text-2xl font-semibold text-[var(--text)]">
                {fmt(valuation.cashBuybackInr)}
              </p>
              <p className="mt-1 font-code text-[11px] text-[var(--muted)]">
                Range: {fmt(valuation.cashBuybackRangeInr.low)} –{" "}
                {fmt(valuation.cashBuybackRangeInr.high)}
              </p>
            </div>

            <div className="rounded-2xl border border-[var(--gold)]/50 bg-gradient-to-br from-[var(--gold-soft)]/70 to-[var(--card)] p-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] uppercase tracking-wider text-[var(--gold)]">
                  Exchange / Redesign Credit
                </p>
                <span className="rounded-full bg-[var(--ok)]/15 px-2 py-0.5 font-code text-[10px] text-[var(--ok)]">
                  +{fmt(valuation.exchangeAdvantageInr)} more
                </span>
              </div>
              <p className="mt-1 font-code text-2xl font-semibold text-[var(--gold)]">
                {fmt(valuation.exchangeCreditInr)}
              </p>
              <p className="mt-1 text-[11px] text-[var(--text)]/80">
                100% intrinsic metal value + stone recovery
              </p>
            </div>
          </div>

          {/* Transparent Breakdown Table */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="label-kicker text-[10px] flex items-center gap-1.5">
                <Scale className="h-3.5 w-3.5" /> LINE-BY-LINE DETERMINISTIC BREAKDOWN
              </p>
              <button
                type="button"
                onClick={() => void fetchExplainer()}
                disabled={explaining}
                className="inline-flex items-center gap-1 rounded-full border border-[var(--gold)]/40 bg-[var(--gold-soft)] px-2.5 py-0.5 text-[11px] text-[var(--gold)] hover:brightness-110"
              >
                <HelpCircle className="h-3 w-3" />
                {explaining ? "Explaining..." : "Why is exchange higher?"}
              </button>
            </div>

            <div className="divide-y divide-[var(--border)]/60 text-xs">
              {valuation.breakdown.map((line) => (
                <div
                  key={line.id}
                  className={`flex items-center justify-between gap-3 py-2 ${
                    line.type === "total" ? "font-semibold" : ""
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-[var(--text)]">{line.label}</p>
                    <p className="font-code text-[10px] text-[var(--muted)]">
                      {line.formula}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-code ${
                      line.amountInr === null
                        ? "text-[var(--warn)] text-[11px]"
                        : line.type === "deduction"
                          ? "text-[var(--bad)]"
                          : line.id === "exchange-total"
                            ? "text-[var(--gold)]"
                            : "text-[var(--text)]"
                    }`}
                  >
                    {line.amountInr === null
                      ? "Needs valuer input"
                      : `${line.amountInr < 0 ? "−" : ""}${fmt(Math.abs(line.amountInr))}`}
                  </span>
                </div>
              ))}
            </div>

            {explainer && (
              <div className="rounded-xl border border-[var(--gold)]/35 bg-[var(--surface)] p-3 text-xs text-[var(--text)]/90 leading-relaxed">
                <span className="label-kicker text-[9px] block mb-1">
                  AI PLAIN-ENGLISH EXPLANATION (NUMBERS FROM CODE)
                </span>
                {explainer}
              </div>
            )}
          </div>
        </div>

        {/* Right 5 cols: Apply Exchange Credit to Concept A / B / C */}
        <div className="lg:col-span-5 rounded-2xl border border-[var(--gold)]/35 bg-[var(--card)] p-4 flex flex-col justify-between gap-3">
          <div className="space-y-3">
            <div>
              <p className="label-kicker text-[10px] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" /> APPLY CREDIT TO REDESIGN
              </p>
              <h4 className="font-display text-2xl text-[var(--text)] mt-0.5">
                Customer Net Payable
              </h4>
            </div>

            {concepts.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)]/60 p-4 text-xs text-[var(--muted)]">
                Generate 3 redesign concepts on the{" "}
                <strong className="text-[var(--gold)]">Redesign</strong> tab
                first to apply your {fmt(valuation.exchangeCreditInr)} exchange
                credit directly to Concept A, B, or C.
              </div>
            ) : (
              <>
                {/* Concept A / B / C selector pills */}
                <div className="grid grid-cols-3 gap-1.5">
                  {concepts.map((item) => {
                    const active = selectedConcept?.id === item.concept.id;
                    return (
                      <button
                        key={item.concept.id}
                        type="button"
                        onClick={() => onSelectConceptId(item.concept.id)}
                        className={`rounded-xl border px-2 py-2 text-center transition-colors ${
                          active
                            ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)]"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
                        }`}
                      >
                        <p className="font-code text-[11px] font-semibold">
                          Concept {item.concept.id}
                        </p>
                        <p className="text-[10px] truncate mt-0.5">
                          {item.concept.estRedesignWeightG} g
                        </p>
                      </button>
                    );
                  })}
                </div>

                {redesignPayable && (
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-2 text-xs">
                    <p className="font-display text-lg text-[var(--text)]">
                      {redesignPayable.conceptTitle}
                    </p>
                    <div className="flex justify-between text-[var(--muted)]">
                      <span>
                        Redesigned metal ({redesignPayable.estRedesignWeightG} g)
                      </span>
                      <span className="font-code text-[var(--text)]">
                        {fmt(redesignPayable.redesignedMetalValueInr)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--muted)]">
                      <span>
                        Indicative making ({redesignPayable.indicativeMakingChargePct}
                        %)
                      </span>
                      <span className="font-code text-[var(--text)]">
                        {fmt(redesignPayable.makingChargeInr)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[var(--ok)]">
                      <span>Less Exchange Credit applied</span>
                      <span className="font-code">
                        −{fmt(redesignPayable.appliedExchangeCreditInr)}
                      </span>
                    </div>
                    <div className="border-t border-[var(--border)] pt-2 flex items-center justify-between">
                      <span className="font-semibold text-[var(--text)]">
                        {redesignPayable.creditSurplusInr > 0
                          ? "Estimated Credit Surplus"
                          : "Estimated Net Payable"}
                      </span>
                      <span className="font-code text-xl font-semibold text-[var(--gold)]">
                        {redesignPayable.creditSurplusInr > 0
                          ? `+${fmt(redesignPayable.creditSurplusInr)}`
                          : fmt(redesignPayable.netPayableInr)}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Human-in-the-loop sign-off footer */}
          <div className="rounded-xl border border-[var(--warn)]/35 bg-[var(--warn)]/10 p-3 text-[11px] text-[var(--text)]/85 flex items-start gap-2">
            {valuation.stoneStatus === "needs_valuer_input" ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--warn)] mt-0.5" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--ok)] mt-0.5" />
            )}
            <span>
              <strong>Valuer sign-off required:</strong> Numbers are computed by
              unit-tested policy code (`valuation.ts`), never AI. Final price is
              confirmed only after physical testing and gemmologist inspection.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

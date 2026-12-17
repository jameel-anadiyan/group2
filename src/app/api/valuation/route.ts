import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProductById } from "@/lib/registry";
import { computeValuation, formatMoney } from "@/lib/valuation";
import { getModelName, getOpenAIClient, isDemoMode } from "@/lib/openai";
import { checkRateLimit, enforcePasscode } from "@/lib/guardrails";

const ValuationRequestSchema = z.object({
  productId: z.string().trim().min(1),
  rate24kInr: z.number().positive().max(100000),
  currency: z.enum(["INR", "USD"]).default("INR"),
  conditionAdjPct: z.number().min(-25).max(10).default(0),
  stoneValueOverrideInr: z.number().nonnegative().nullable().optional(),
  includeExplainer: z.boolean().optional(),
  demoMode: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, "valuation", 60);
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = ValuationRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid valuation inputs." },
        { status: 400 }
      );
    }

    const product = getProductById(parsed.data.productId);
    if (!product) {
      return NextResponse.json(
        { error: `Product "${parsed.data.productId}" is not in our registry.` },
        { status: 404 }
      );
    }

    // Pure deterministic valuation math — AI NEVER computes numbers
    const valuation = computeValuation(product, {
      rate24kInr: parsed.data.rate24kInr,
      currency: parsed.data.currency,
      conditionAdjPct: parsed.data.conditionAdjPct,
      stoneValueOverrideInr: parsed.data.stoneValueOverrideInr,
    });

    let explainer: string | undefined;

    if (parsed.data.includeExplainer) {
      const effectiveDemo = parsed.data.demoMode ?? isDemoMode();
      const passcodeBlocked = enforcePasscode(req, effectiveDemo);
      if (passcodeBlocked) return passcodeBlocked;

      const advFormatted = formatMoney(
        valuation.exchangeAdvantageInr,
        valuation.currency,
        valuation.usdPerInrRate
      );
      const exFormatted = formatMoney(
        valuation.exchangeCreditInr,
        valuation.currency,
        valuation.usdPerInrRate
      );
      const cashFormatted = formatMoney(
        valuation.cashBuybackInr,
        valuation.currency,
        valuation.usdPerInrRate
      );

      explainer = `Choosing Exchange / Redesign Credit gives you ${exFormatted} versus ${cashFormatted} for cash buyback—a ${advFormatted} advantage. On cash buyback, the retailer absorbs refining, assay, and melting costs (${valuation.refiningDeductionPct}% deduction on metal). When you upgrade or redesign in-store, up to 100% of your intrinsic gold value is credited directly toward the new piece while keeping your original diamonds in the design.`;

      if (!effectiveDemo && process.env.OPENAI_API_KEY?.trim()) {
        try {
          const client = getOpenAIClient();
          const model = getModelName("brain");
          const aiRes = await client.responses.create({
            model,
            input: [
              {
                role: "system",
                content:
                  "Explain in 2-3 clear, friendly sentences why exchange/redesign credit is higher than cash buyback using ONLY the exact numbers provided. Do not alter or invent any figures.",
              },
              {
                role: "user",
                content: JSON.stringify({
                  productName: valuation.productName,
                  cashBuyback: cashFormatted,
                  exchangeCredit: exFormatted,
                  exchangeAdvantage: advFormatted,
                  refiningDeductionPct: valuation.refiningDeductionPct,
                  stoneStatus: valuation.stoneStatus,
                }),
              },
            ],
            max_output_tokens: 150,
          });
          if (aiRes.output_text?.trim()) {
            explainer = aiRes.output_text.trim();
          }
        } catch {
          // Keep deterministic explanation cleanly
        }
      }
    }

    return NextResponse.json({
      valuation,
      explainer,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to compute valuation right now." },
      { status: 500 }
    );
  }
}

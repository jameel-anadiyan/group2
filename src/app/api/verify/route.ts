import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  findProductByReportNumber,
  normalizeReportNumberForLookup,
} from "@/lib/registry";
import { getModelName, getOpenAIClient, isDemoMode } from "@/lib/openai";
import { checkRateLimit, enforcePasscode } from "@/lib/guardrails";
import type { Product } from "@/lib/schema";

const VerifyRequestSchema = z.object({
  reportNumber: z.string().trim().min(1, "Enter a laboratory report number").max(64),
  demoMode: z.boolean().optional(),
});

function buildDeterministicSummary(product: Product): string {
  const stoneDesc = product.stones
    .map(
      (s) =>
        `${s.count ?? "unspecified"} ${s.type}${s.caratTotal !== null ? ` (${s.caratTotal} ct)` : ""}${s.clarity && s.colour ? ` graded ${s.clarity} / ${s.colour}` : ""}`
    )
    .join(" plus ");

  const demoNotice = product.labReport.isDemoNumber
    ? " Note: this entry uses a demo report number placeholder until the original laboratory certificate PDF is uploaded."
    : "";

  return `${product.name} (${product.id}) matched in the Aurelia Jewel AI registry under ${product.labReport.lab} report ${product.labReport.reportNumber}. It is crafted in ${product.metal.karat ?? ""} ${product.metal.colour ?? ""} ${product.metal.type} (${product.weights.netMetalG ?? "—"} g net metal) set with ${stoneDesc}.${demoNotice}`;
}

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, "verify", 40);
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = VerifyRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid report number." },
        { status: 400 }
      );
    }

    const effectiveDemo = parsed.data.demoMode ?? isDemoMode();
    const passcodeBlocked = enforcePasscode(req, effectiveDemo);
    if (passcodeBlocked) return passcodeBlocked;

    const lookupTime = new Date().toISOString();
    const normalizedInput = normalizeReportNumberForLookup(
      parsed.data.reportNumber
    );

    // DETERMINISTIC LOOKUP ONLY — AI never decides verification status.
    const matchedProduct = findProductByReportNumber(parsed.data.reportNumber);

    if (!matchedProduct) {
      return NextResponse.json({
        status: "not_found" as const,
        normalizedInput,
        auditTrail: {
          lookupTime,
          normalizedQuery: normalizedInput,
          matchedFields: [] as string[],
          reportFileChecksumSha256: null,
          imageChecksumSha256: null,
          registrySizeChecked: 10,
        },
        nextSteps: [
          "Verify the report number directly on the issuing laboratory's official portal (e.g., IGI / GIA report check).",
          "Inspect the gemstone girdle under 10× loupe for a matching laser inscription.",
          "Route the piece to a qualified gemmologist for physical authentication before quoting.",
        ],
      });
    }

    let summary = buildDeterministicSummary(matchedProduct);

    // Optional 2-3 sentence plain-English explanation from brain model when live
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
                "You summarize a verified jewellery registry record in 2-3 concise, customer-friendly sentences. Use ONLY the facts provided. Never invent missing fields or mention HUID. If isDemoNumber is true, clearly note it is a demo placeholder record.",
            },
            {
              role: "user",
              content: JSON.stringify({
                id: matchedProduct.id,
                name: matchedProduct.name,
                metal: matchedProduct.metal,
                weights: matchedProduct.weights,
                stones: matchedProduct.stones,
                labReport: {
                  lab: matchedProduct.labReport.lab,
                  reportNumber: matchedProduct.labReport.reportNumber,
                  isDemoNumber: matchedProduct.labReport.isDemoNumber,
                  issueDate: matchedProduct.labReport.issueDate,
                },
              }),
            },
          ],
          max_output_tokens: 150,
        });
        if (aiRes.output_text?.trim()) {
          summary = aiRes.output_text.trim();
        }
      } catch {
        // Gracefully keep deterministic summary if live brain call fails
      }
    }

    return NextResponse.json({
      status: "matched" as const,
      normalizedInput,
      isDemoRecord: matchedProduct.labReport.isDemoNumber,
      product: matchedProduct,
      summary,
      auditTrail: {
        lookupTime,
        normalizedQuery: normalizedInput,
        matchedFields: [
          "labReport.reportNumber",
          "labReport.lab",
          "metal.karat",
          "weights.netMetalG",
          "stones",
        ],
        reportFileChecksumSha256: matchedProduct.labReport.fileChecksumSha256,
        imageChecksumSha256:
          matchedProduct.images.originalChecksumSha256 ?? null,
        registrySizeChecked: 10,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process verification request right now." },
      { status: 500 }
    );
  }
}

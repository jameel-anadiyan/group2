import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  findProductByReportNumber,
  getProductById,
} from "@/lib/registry";
import { checkRateLimit } from "@/lib/guardrails";

const LookupSchema = z.object({
  code: z.string().trim().min(1, "Enter a product code or lab report number").max(64),
});

/**
 * Deterministic lookup by product code (P01..P10) or lab report number.
 * Ensures Slide 2 shows zero demo data until a code is explicitly typed.
 */
export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, "lookup", 60);
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = LookupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Enter a valid code." },
        { status: 400 }
      );
    }

    const code = parsed.data.code.trim();
    const product = getProductById(code) ?? findProductByReportNumber(code);

    if (!product) {
      return NextResponse.json({
        found: false as const,
        code,
        message: `Code "${code}" was not found in our registry.`,
      });
    }

    return NextResponse.json({
      found: true as const,
      product,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to look up code right now." },
      { status: 500 }
    );
  }
}

import crypto from "node:crypto";
import type { Concept, Product } from "@/lib/schema";

export type StudioBackdrop = "deep charcoal" | "warm ivory";

export function formatStonesLockLine(product: Product): string {
  return product.stones
    .map((s) => {
      const count = s.count ?? 1;
      const shape = s.shape ? `${s.shape} ` : "";
      const plural = count === 1 ? "" : "s";
      const cleanType = s.type.replace(/\s*\([^)]*\)/g, "").trim();
      const typeWithPlural = cleanType.endsWith("s")
        ? cleanType
        : `${cleanType}${plural}`;
      return `${count} ${shape}${typeWithPlural}`;
    })
    .join(" and ");
}

export function getTotalStoneCount(product: Product): number {
  return product.stones.reduce((sum, s) => sum + (s.count ?? 0), 0);
}

/**
 * Exact jewellery redesign prompt template from BUILD_PLAN §7 (Slide 2a)
 * for registry products with known stone & metal specifications.
 */
export function buildRedesignImagePrompt(args: {
  product: Product;
  concept: Pick<Concept, "title" | "summary" | "metalPlan" | "stonePlan">;
  designChanges: string;
  backdrop: StudioBackdrop;
  stoneCountCorrection?: boolean;
}): string {
  const { product, concept, designChanges, backdrop, stoneCountCorrection } =
    args;

  const stonesDesc = formatStonesLockLine(product);
  const totalStones = getTotalStoneCount(product);
  const metalColour = product.metal.colour ?? "yellow";
  const karat = product.metal.karat ?? "18K";
  const metalType = product.metal.type;

  const prefix =
    stoneCountCorrection && totalStones > 0
      ? `Correction: the piece must show exactly ${totalStones} stones.\n\n`
      : "";

  return `${prefix}Use the reference photo as the source piece. Redesign it into: ${concept.title} — ${concept.summary}.

KEEP EXACTLY: the same gemstones — ${stonesDesc}, same colour, same cut, same approximate size — and the same metal: ${metalColour} ${karat} ${metalType}.
CHANGE ONLY: ${concept.metalPlan}. ${concept.stonePlan}. ${designChanges}.

PHOTOGRAPHY: luxury jewellery catalogue product shot. Single piece, centred, three-quarter angle, macro lens, shallow depth of field, soft studio lighting with gentle rim light, ${backdrop} seamless backdrop, soft contact shadow. Crisp prong and pavé detail, realistic polished-metal reflections, natural diamond fire and scintillation.

REALISM: a bench jeweller could make it. Every stone is held by a visible setting. No floating stones, no melted metal, wearable proportions, correct scale.

EXCLUDE: hands, models, mannequins, text, logos, brand marks, watermarks, props, extra jewellery pieces.`;
}

/**
 * Jewellery redesign prompt template for a user-uploaded product photo.
 * Anchors directly to the uploaded image's visible gemstones and metal.
 */
export function buildUploadedImageRedesignPrompt(args: {
  concept: Pick<Concept, "title" | "summary" | "metalPlan" | "stonePlan">;
  designChanges: string;
  backdrop: StudioBackdrop;
}): string {
  const { concept, designChanges, backdrop } = args;

  return `Use the reference photo as the source piece. Redesign it into a visibly new, distinctly restyled jewellery piece: ${concept.title} — ${concept.summary}.

KEEP EXACTLY: the same gemstones visible in the reference photo — same approximate stone count, stone type, colour, cut, and size — and the same precious metal finish unless explicitly changed below.
CHANGE ONLY: ${concept.metalPlan}. ${concept.stonePlan}. ${designChanges}. Make the structural redesign clearly distinct from the original silhouette while staying true to the source gemstones.

PHOTOGRAPHY: luxury jewellery catalogue product shot. Single piece, centred, three-quarter angle, macro lens, shallow depth of field, soft studio lighting with gentle rim light, ${backdrop} seamless backdrop, soft contact shadow. Crisp prong and pavé detail, realistic polished-metal reflections, natural diamond fire and scintillation.

REALISM: a bench jeweller could make it. Every stone is held by a visible setting. No floating stones, no melted metal, wearable proportions, correct scale.

EXCLUDE: hands, models, mannequins, text, logos, brand marks, watermarks, props, extra jewellery pieces.`;
}

export function hashPrompt(prompt: string): string {
  return crypto.createHash("sha256").update(prompt).digest("hex").slice(0, 16);
}

import directionsJson from "../../registry/config/design-directions.json";
import type { Concept, Product } from "@/lib/schema";
import {
  buildRedesignImagePrompt,
  formatStonesLockLine,
  type StudioBackdrop,
} from "@/lib/prompts/redesign-image";

export interface DesignDirection {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  makingChargePct: number;
}

export const DESIGN_DIRECTIONS: DesignDirection[] = directionsJson;

export function getDesignDirection(id: string): DesignDirection {
  return (
    DESIGN_DIRECTIONS.find((d) => d.id === id) ?? DESIGN_DIRECTIONS[0]
  );
}

function roundWeight(g: number): number {
  return Math.max(0.25, Math.round(g * 1000) / 1000);
}

/**
 * Generates 3 realistic, stone-accurate, buildable concepts for Demo Mode
 * (and as a resilient fallback if live API is unavailable).
 */
export function buildDemoConcepts(args: {
  product: Product;
  directionId: string;
  notes?: string;
  backdrop?: StudioBackdrop;
}): [Concept, Concept, Concept] {
  const { product, directionId, notes = "", backdrop = "deep charcoal" } = args;
  const dir = getDesignDirection(directionId);
  const netG = product.weights.netMetalG ?? 1.0;
  const stonesText = formatStonesLockLine(product);
  const metalBase = `${product.metal.karat ?? "18K"} ${product.metal.colour ?? "yellow"} ${product.metal.type}`;

  const lowerNotes = notes.toLowerCase();
  const wantsRoseAccent =
    lowerNotes.includes("rose") || lowerNotes.includes("two-tone");
  const wantsPendant =
    lowerNotes.includes("pendant") && product.category !== "pendant";
  const wantsLighter =
    lowerNotes.includes("lighter") ||
    lowerNotes.includes("office") ||
    lowerNotes.includes("daily") ||
    directionId === "lighter-modular" ||
    directionId === "modern-minimalist";

  const targetForm = wantsPendant ? "pendant" : product.category;
  const accentPhrase = wantsRoseAccent
    ? "subtle rose-gold inner bezel accent"
    : `brushed & mirror-polished ${metalBase}`;

  const presets: Record<
    string,
    Array<{
      id: "A" | "B" | "C";
      nameSuffix: string;
      summary: string;
      highlights: [string, string, string];
      weightRatio: number;
      metalReusePct: number;
      makingDelta: number;
      designChanges: string;
    }>
  > = {
    "modern-minimalist": [
      {
        id: "A",
        nameSuffix: "Sleek Architectural Frame",
        summary: `Low-profile ${targetForm} with knife-edge ${metalBase} lines designed for effortless daily wear.`,
        highlights: [
          `Reuses all ${stonesText} in flush micro-prongs`,
          "Streamlined gallery reduces snagging for office wear",
          "High-polish inner bevel enhances diamond light return",
        ],
        weightRatio: 0.92,
        metalReusePct: 92,
        makingDelta: 0,
        designChanges: `Refine silhouette into a clean architectural ${targetForm} with ${accentPhrase} and minimal open gallery`,
      },
      {
        id: "B",
        nameSuffix: "Floating Bezel Silhouette",
        summary: `Ultra-clean half-bezel ${targetForm} emphasizing airy geometry and crisp modern symmetry.`,
        highlights: [
          "Protective low bezel shields stones during daily wear",
          `Retains every original stone (${stonesText})`,
          "Featherweight balanced profile",
        ],
        weightRatio: 0.88,
        metalReusePct: 88,
        makingDelta: 1,
        designChanges: `Convert setting to crisp sculptural half-bezel ${targetForm} with satin-finished shoulders and ${accentPhrase}`,
      },
      {
        id: "C",
        nameSuffix: "Linear Ribbon Edit",
        summary: `Contemporary ribbon-contour ${targetForm} pairing fine pavé rhythm with minimalist negative space.`,
        highlights: [
          "Open negative-space bridge lightens visual profile",
          "Bench-ready shared-prong pavé alignment",
          `Preserves 100% of ${stonesText}`,
        ],
        weightRatio: 0.95,
        metalReusePct: 95,
        makingDelta: 2,
        designChanges: `Reshape frame into an airy minimalist ribbon ${targetForm} with crisp shared prongs and ${accentPhrase}`,
      },
    ],
    "royal-heritage": [
      {
        id: "A",
        nameSuffix: "Scalloped Heritage Crown",
        summary: `Festive ${targetForm} inspired by Indian palace arches with fine milgrain framing every original stone.`,
        highlights: [
          "Hand-beaded milgrain rim around stone cluster",
          `Reuses all ${stonesText} with zero stone loss`,
          "Openwork lotus under-gallery reduces weight",
        ],
        weightRatio: 0.96,
        metalReusePct: 96,
        makingDelta: 0,
        designChanges: `Add delicate scalloped heritage filigree and fine milgrain borders around the ${targetForm} using ${accentPhrase}`,
      },
      {
        id: "B",
        nameSuffix: "Temple Motif Convertible",
        summary: `Regal temple-inspired ${targetForm} blending classic warmth with lighter modern ergonomics.`,
        highlights: [
          "Subtle temple-arch engraving along outer frame",
          "Balanced weight suitable for long celebrations",
          `Secures all ${stonesText} in scalloped prongs`,
        ],
        weightRatio: 0.94,
        metalReusePct: 94,
        makingDelta: 1,
        designChanges: `Re-sculpt into a refined temple-fusion ${targetForm} with carved gallery petals and ${accentPhrase}`,
      },
      {
        id: "C",
        nameSuffix: "Heirloom Jali Halo",
        summary: `Airy jali-lattice ${targetForm} highlighting traditional craftsmanship while modernising wearability.`,
        highlights: [
          "Pierced jali back-plate keeps piece breathable",
          "Warm high-karat visual presence",
          `Full stone preservation (${stonesText})`,
        ],
        weightRatio: 0.91,
        metalReusePct: 91,
        makingDelta: 2,
        designChanges: `Introduce fine pierced jali metalwork around the original stone cluster in a regal ${targetForm} with ${accentPhrase}`,
      },
    ],
    "contemporary-bridal": [
      {
        id: "A",
        nameSuffix: "Couture Sculpted Halo",
        summary: `Elevated bridal ${targetForm} with tapered cathedral-style framing that maximizes stone presence.`,
        highlights: [
          "Mirrored stepped halo amplifies apparent stone spread",
          `Precision-set with all original ${stonesText}`,
          "Couture knife-edge contour",
        ],
        weightRatio: 0.98,
        metalReusePct: 98,
        makingDelta: 0,
        designChanges: `Elevate setting height slightly with a sculpted couture stepped gallery on the ${targetForm} and ${accentPhrase}`,
      },
      {
        id: "B",
        nameSuffix: "Petal-Set Bridal Radiance",
        summary: `Romantic floral-prong ${targetForm} opening light angles beneath every gemstone for bridal brilliance.`,
        highlights: [
          "Open tulip-prong basket boosts scintillation",
          "Refined celebratory proportions",
          `Reuses 100% of ${stonesText}`,
        ],
        weightRatio: 0.95,
        metalReusePct: 95,
        makingDelta: 0,
        designChanges: `Redesign prongs into sculptural tulip petals framing the exact gemstones in a luminous bridal ${targetForm}`,
      },
      {
        id: "C",
        nameSuffix: "Infinity Ribbon Couture",
        summary: `Intertwined dual-band ${targetForm} wrapping the original stones in graceful bridal movement.`,
        highlights: [
          "Graceful split-contour metalwork",
          "Comfort-fit interior polish",
          `Preserves every stone (${stonesText})`,
        ],
        weightRatio: 0.97,
        metalReusePct: 97,
        makingDelta: -1,
        designChanges: `Wrap the original stone layout in an intertwined couture ribbon ${targetForm} with ${accentPhrase}`,
      },
    ],
    "lighter-modular": [
      {
        id: "A",
        nameSuffix: "Airy Openwork Edition",
        summary: `Weight-optimised ${targetForm} with hollowed gallery geometry for all-day featherlight comfort.`,
        highlights: [
          "Trims excess metal while preserving strength",
          `Retains all ${stonesText} securely`,
          "Ideal for everyday travel & workwear",
        ],
        weightRatio: 0.84,
        metalReusePct: 84,
        makingDelta: 0,
        designChanges: `Create a significantly lighter openwork ${targetForm} with slender structural rails and ${accentPhrase}`,
      },
      {
        id: "B",
        nameSuffix: "Detachable Dual-Wear Edit",
        summary: `Smart modular ${targetForm} separating centre stone focus from an attachable halo jacket.`,
        highlights: [
          "Two looks in one: solo daily piece or framed evening wear",
          `Uses all ${stonesText} across core + detachable jacket`,
          "Hidden precision locking clasp",
        ],
        weightRatio: 0.89,
        metalReusePct: 89,
        makingDelta: 2,
        designChanges: `Re-engineer into a clean two-part modular ${targetForm} with detachable outer halo jacket and ${accentPhrase}`,
      },
      {
        id: "C",
        nameSuffix: "Slender Wire-Frame Profile",
        summary: `Delicate fine-wire ${targetForm} spotlighting the gemstones with minimal metal footprint.`,
        highlights: [
          "Lowest gold-weight footprint of the three concepts",
          "Effortless stacking & pairing",
          `100% reuse of ${stonesText}`,
        ],
        weightRatio: 0.82,
        metalReusePct: 82,
        makingDelta: -1,
        designChanges: `Slim metalwork into a delicate fine-wire ${targetForm} holding the exact stones with crisp micro-prongs`,
      },
    ],
    "balanced-luxury": [
      {
        id: "A",
        nameSuffix: "Timeless Atelier Classic",
        summary: `Refined fine-jewellery ${targetForm} balancing clean elegance, durable settings, and lasting appeal.`,
        highlights: [
          "Classic balanced proportions built for decades of wear",
          `Reuses all ${stonesText} with clean prong symmetry`,
          "Strong long-term resale appeal",
        ],
        weightRatio: 0.94,
        metalReusePct: 94,
        makingDelta: 0,
        designChanges: `Refresh the piece into a timeless atelier ${targetForm} with refined proportions and ${accentPhrase}`,
      },
      {
        id: "B",
        nameSuffix: "Soft Cushion Contour",
        summary: `Gently rounded luxury ${targetForm} softening hard edges into a tactile modern heirloom.`,
        highlights: [
          "Smooth cushion bevels catch soft studio light",
          "Snag-free daily luxury ergonomics",
          `Zero stone waste — keeps all ${stonesText}`,
        ],
        weightRatio: 0.92,
        metalReusePct: 92,
        makingDelta: 1,
        designChanges: `Soften the frame into a subtle cushion-contoured luxury ${targetForm} with ${accentPhrase}`,
      },
      {
        id: "C",
        nameSuffix: "Signature Gallery Edit",
        summary: `Polished gallery ${targetForm} combining understated modern restraint with fine bridal polish.`,
        highlights: [
          "Architectural side-gallery windows boost sparkle",
          "Balanced metal distribution",
          `Full reuse of ${stonesText}`,
        ],
        weightRatio: 0.96,
        metalReusePct: 96,
        makingDelta: 1,
        designChanges: `Update into a signature luxury ${targetForm} with crisp side-gallery windows and ${accentPhrase}`,
      },
    ],
  };

  const chosen = presets[dir.id] ?? presets["modern-minimalist"];
  const notesClause = notes.trim()
    ? `Customer preference respected: ${notes.trim()}`
    : "Maintain original wearability and gemstone prominence";

  return chosen.map((item) => {
    const ratio = wantsLighter ? Math.min(item.weightRatio, 0.88) : item.weightRatio;
    const estWeight = roundWeight(netG * ratio);
    const metalPlan = wantsRoseAccent
      ? `Reuses ${item.metalReusePct}% of original ${metalBase} with delicate 18K rose-gold inner bezel accent`
      : `Reuses ${item.metalReusePct}% of original ${metalBase} in a refined ${targetForm} profile`;
    const stonePlan = `Reuses all ${stonesText} securely in visible bench-ready settings; no unlisted stones added`;

    const baseConcept = {
      id: item.id,
      title: `${product.name.split(" ")[0]} ${item.nameSuffix}`,
      styleTag: dir.shortLabel,
      summary: item.summary,
      highlights: item.highlights,
      stonePlan,
      metalPlan,
      estRedesignWeightG: estWeight,
      metalReusePct: item.metalReusePct,
      indicativeMakingChargePct: Math.max(
        10,
        Math.min(18, dir.makingChargePct + item.makingDelta)
      ),
      imagePrompt: "",
    };

    baseConcept.imagePrompt = buildRedesignImagePrompt({
      product,
      concept: baseConcept,
      designChanges: `${item.designChanges}. ${notesClause}`,
      backdrop,
    });

    return baseConcept;
  }) as unknown as [Concept, Concept, Concept];
}

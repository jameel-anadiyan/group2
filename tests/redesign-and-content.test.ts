import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { getAllProducts, getProductById } from "@/lib/registry";
import { buildRedesignImagePrompt } from "@/lib/prompts/redesign-image";
import { buildDemoConcepts, DESIGN_DIRECTIONS } from "@/lib/redesign-demo";
import { SLIDE1_CONTENT } from "@/content/slide1";
import { SLIDE4_RESULTS } from "@/content/results";
import { SLIDE5_RESPONSIBLE_AI } from "@/content/responsible-ai";
import { SLIDE3_TESTIMONY } from "@/content/testimony";

describe("Phase 4 & 6: Redesign prompts, pre-generated demo assets, and slide copy", () => {
  it("locks exact stones, metal, backdrop, and optional stone-count correction in the image prompt", () => {
    const p03 = getProductById("P03")!;
    const concepts = buildDemoConcepts({
      product: p03,
      directionId: "royal-heritage",
      notes: "lighter for daily wear",
      backdrop: "deep charcoal",
    });

    expect(concepts).toHaveLength(3);
    expect(concepts.map((c) => c.id)).toEqual(["A", "B", "C"]);
    for (const c of concepts) {
      expect(c.estRedesignWeightG).toBeLessThanOrEqual(p03.weights.netMetalG!);
      expect(c.indicativeMakingChargePct).toBeGreaterThanOrEqual(10);
      expect(c.indicativeMakingChargePct).toBeLessThanOrEqual(18);
      expect(c.imagePrompt).toContain("KEEP EXACTLY:");
      expect(c.imagePrompt).toContain("20 diamonds");
      expect(c.imagePrompt).toContain("2 pear red gemstones");
      expect(c.imagePrompt).toContain("deep charcoal seamless backdrop");
      expect(c.imagePrompt).toContain("EXCLUDE: hands, models");
    }

    const corrected = buildRedesignImagePrompt({
      product: p03,
      concept: concepts[0],
      designChanges: "Lighter filigree",
      backdrop: "warm ivory",
      stoneCountCorrection: true,
    });
    expect(corrected.startsWith("Correction: the piece must show exactly 22 stones.")).toBe(true);
    expect(corrected).toContain("warm ivory seamless backdrop");
  });

  it("has all 150 pre-generated offline demo WebP images on disk (10 products × 5 directions × 3 concepts)", () => {
    const products = getAllProducts();
    let count = 0;
    for (const p of products) {
      for (const dir of DESIGN_DIRECTIONS) {
        for (const letter of ["a", "b", "c"]) {
          const abs = path.join(
            process.cwd(),
            "public",
            "demo",
            p.id,
            dir.id,
            `${letter}.webp`
          );
          expect(fs.existsSync(abs), `Missing demo asset ${abs}`).toBe(true);
          count++;
        }
      }
    }
    expect(count).toBe(150);
  });

  it("matches exact Group 2 team table, projected labels, honesty badge, and risk register", () => {
    expect(SLIDE1_CONTENT.teamMembers).toHaveLength(7);
    expect(SLIDE1_CONTENT.teamMembers.map((m) => m.rollNumber)).toEqual([
      "emba26004",
      "emba26010",
      "emba26021",
      "emba26034",
      "emba26048",
      "emba26052",
      "emba26067",
    ]);
    expect(SLIDE1_CONTENT.proofChips).toHaveLength(3);
    expect(SLIDE3_TESTIMONY.youtubeId).toBe("hHKnegvuowU");
    expect(SLIDE3_TESTIMONY.honestyBanner.toLowerCase()).toContain("pilot");
    expect(SLIDE4_RESULTS.title.toLowerCase()).toContain("projected");
    expect(SLIDE4_RESULTS.kpis).toHaveLength(5);
    expect(SLIDE4_RESULTS.targetSegment.profiles).toHaveLength(5);
    expect(SLIDE4_RESULTS.pilotRamp).toHaveLength(7);
    expect(
      SLIDE4_RESULTS.pilotRamp.reduce((sum, r) => sum + r.extraOrders, 0)
    ).toBe(106);
    expect(SLIDE5_RESPONSIBLE_AI.leftCard.rows).toHaveLength(4);
    expect(SLIDE5_RESPONSIBLE_AI.rightCard.metrics).toHaveLength(4);
    expect(SLIDE5_RESPONSIBLE_AI.rightCard.badge.toLowerCase()).toContain("projected");
    expect(SLIDE5_RESPONSIBLE_AI.footerLine).toContain("valuer's physical check");
    expect(SLIDE5_RESPONSIBLE_AI.regulatoryReferences).toHaveLength(2);
  });
});

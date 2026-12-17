#!/usr/bin/env tsx
/**
 * Aurelia Verify — Demo Redesign Set Pre-generator (BUILD_PLAN §3 & §7 Slide 2a)
 *
 * Generates public/demo/<id>/<direction>/{a,b,c}.webp for all 10 products so
 * DEMO_MODE=true works completely offline in < 1 second with zero broken images.
 *
 * Modes:
 * - Default (offline studio set): creates luxury studio-graded WebP concepts
 *   anchored directly to each product's real SWA Diamonds photography (preserving
 *   exact stones & proportions across distinct direction & concept finishes).
 * - `--live`: attempts OpenAI `images.edit` using OPENAI_IMAGE_MODEL from env
 *   (omitting `input_fidelity` per AGENTS.md), falling back to studio composite on error.
 */

import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import OpenAI, { toFile } from "openai";
import { getAllProducts } from "../src/lib/registry";
import {
  buildDemoConcepts,
  DESIGN_DIRECTIONS,
} from "../src/lib/redesign-demo";

const ROOT = process.cwd();
const DEMO_DIR = path.join(ROOT, "public", "demo");
const USE_LIVE = process.argv.includes("--live");
const FORCE = process.argv.includes("--force");

interface StyleRecipe {
  sourceIndex: number; // 0 = original, 1 = extra-1, 2 = extra-2
  brightness: number;
  saturation: number;
  hue: number;
  scale: number;
  rotateDeg: number;
  ringColor: string;
  bgInner: string;
  bgOuter: string;
  tagText: string;
}

const DIRECTION_STYLES: Record<string, [StyleRecipe, StyleRecipe, StyleRecipe]> = {
  "modern-minimalist": [
    {
      sourceIndex: 0,
      brightness: 1.04,
      saturation: 0.92,
      hue: 0,
      scale: 0.84,
      rotateDeg: -4,
      ringColor: "rgba(201,164,106,0.28)",
      bgInner: "#182428",
      bgOuter: "#091012",
      tagText: "MODERN MINIMALIST · A",
    },
    {
      sourceIndex: 1,
      brightness: 1.06,
      saturation: 0.85,
      hue: 8,
      scale: 0.82,
      rotateDeg: 5,
      ringColor: "rgba(236,231,220,0.24)",
      bgInner: "#1c2329",
      bgOuter: "#0b1014",
      tagText: "MODERN MINIMALIST · B",
    },
    {
      sourceIndex: 2,
      brightness: 1.02,
      saturation: 0.96,
      hue: -6,
      scale: 0.86,
      rotateDeg: -2,
      ringColor: "rgba(201,164,106,0.34)",
      bgInner: "#152527",
      bgOuter: "#081113",
      tagText: "MODERN MINIMALIST · C",
    },
  ],
  "royal-heritage": [
    {
      sourceIndex: 0,
      brightness: 1.03,
      saturation: 1.18,
      hue: -4,
      scale: 0.86,
      rotateDeg: 3,
      ringColor: "rgba(217,165,74,0.42)",
      bgInner: "#261f16",
      bgOuter: "#0d0b08",
      tagText: "ROYAL HERITAGE · A",
    },
    {
      sourceIndex: 1,
      brightness: 1.05,
      saturation: 1.22,
      hue: -8,
      scale: 0.83,
      rotateDeg: -5,
      ringColor: "rgba(201,164,106,0.45)",
      bgInner: "#291d17",
      bgOuter: "#0e0a09",
      tagText: "ROYAL HERITAGE · B",
    },
    {
      sourceIndex: 2,
      brightness: 1.01,
      saturation: 1.12,
      hue: 4,
      scale: 0.85,
      rotateDeg: 4,
      ringColor: "rgba(217,165,74,0.35)",
      bgInner: "#211e18",
      bgOuter: "#0b0b09",
      tagText: "ROYAL HERITAGE · C",
    },
  ],
  "contemporary-bridal": [
    {
      sourceIndex: 0,
      brightness: 1.07,
      saturation: 1.08,
      hue: -2,
      scale: 0.88,
      rotateDeg: -3,
      ringColor: "rgba(232,203,152,0.42)",
      bgInner: "#231d21",
      bgOuter: "#0c0a0c",
      tagText: "BRIDAL COUTURE · A",
    },
    {
      sourceIndex: 1,
      brightness: 1.08,
      saturation: 1.12,
      hue: 5,
      scale: 0.85,
      rotateDeg: 6,
      ringColor: "rgba(201,164,106,0.38)",
      bgInner: "#251c1d",
      bgOuter: "#0c090a",
      tagText: "BRIDAL COUTURE · B",
    },
    {
      sourceIndex: 2,
      brightness: 1.05,
      saturation: 1.04,
      hue: -5,
      scale: 0.87,
      rotateDeg: 2,
      ringColor: "rgba(236,231,220,0.34)",
      bgInner: "#1d2229",
      bgOuter: "#0a0d11",
      tagText: "BRIDAL COUTURE · C",
    },
  ],
  "lighter-modular": [
    {
      sourceIndex: 1,
      brightness: 1.06,
      saturation: 0.95,
      hue: 4,
      scale: 0.78,
      rotateDeg: -6,
      ringColor: "rgba(95,179,138,0.28)",
      bgInner: "#152524",
      bgOuter: "#091213",
      tagText: "LIGHTER MODULAR · A",
    },
    {
      sourceIndex: 2,
      brightness: 1.04,
      saturation: 1.02,
      hue: -4,
      scale: 0.8,
      rotateDeg: 5,
      ringColor: "rgba(201,164,106,0.32)",
      bgInner: "#182328",
      bgOuter: "#0a1114",
      tagText: "LIGHTER MODULAR · B",
    },
    {
      sourceIndex: 0,
      brightness: 1.05,
      saturation: 0.9,
      hue: 10,
      scale: 0.76,
      rotateDeg: -2,
      ringColor: "rgba(236,231,220,0.26)",
      bgInner: "#1a2224",
      bgOuter: "#0a1012",
      tagText: "LIGHTER MODULAR · C",
    },
  ],
  "balanced-luxury": [
    {
      sourceIndex: 0,
      brightness: 1.04,
      saturation: 1.05,
      hue: 0,
      scale: 0.85,
      rotateDeg: 2,
      ringColor: "rgba(201,164,106,0.36)",
      bgInner: "#1a2426",
      bgOuter: "#0a1214",
      tagText: "BALANCED LUXURY · A",
    },
    {
      sourceIndex: 2,
      brightness: 1.06,
      saturation: 1.08,
      hue: -3,
      scale: 0.84,
      rotateDeg: -4,
      ringColor: "rgba(201,164,106,0.30)",
      bgInner: "#1e2220",
      bgOuter: "#0b1010",
      tagText: "BALANCED LUXURY · B",
    },
    {
      sourceIndex: 1,
      brightness: 1.03,
      saturation: 1.0,
      hue: 6,
      scale: 0.86,
      rotateDeg: 4,
      ringColor: "rgba(236,231,220,0.28)",
      bgInner: "#162126",
      bgOuter: "#091014",
      tagText: "BALANCED LUXURY · C",
    },
  ],
};

async function renderStudioConceptWebp(args: {
  sourceImagePath: string;
  recipe: StyleRecipe;
  conceptTitle: string;
}): Promise<Buffer> {
  const { sourceImagePath, recipe, conceptTitle } = args;
  const size = 1024;
  const innerSize = Math.round(size * recipe.scale);

  // Luxury studio backdrop with subtle architectural gold framing
  const safeTitle = conceptTitle.replace(/[<>&"]/g, "");
  const backdropSvg = Buffer.from(`
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="studioBg" cx="50%" cy="46%" r="62%">
          <stop offset="0%" stop-color="${recipe.bgInner}" />
          <stop offset="100%" stop-color="${recipe.bgOuter}" />
        </radialGradient>
        <radialGradient id="pedestal" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(255,255,255,0.10)" />
          <stop offset="70%" stop-color="rgba(201,164,106,0.04)" />
          <stop offset="100%" stop-color="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#studioBg)" />
      <ellipse cx="512" cy="540" rx="390" ry="370" fill="url(#pedestal)" />
      <rect x="34" y="34" width="${size - 68}" height="${size - 68}" rx="36" fill="none" stroke="${recipe.ringColor}" stroke-width="1.5" />
      <circle cx="512" cy="500" r="370" fill="none" stroke="${recipe.ringColor}" stroke-width="1" stroke-dasharray="6 10" />
      <text x="64" y="84" fill="#C9A46A" font-family="sans-serif" font-size="16" letter-spacing="4" opacity="0.88">${recipe.tagText}</text>
      <text x="64" y="968" fill="#ECE7DC" font-family="serif" font-size="24" opacity="0.88">${safeTitle}</text>
      <text x="960" y="968" text-anchor="end" fill="#8EA2A5" font-family="sans-serif" font-size="14" letter-spacing="1.5" opacity="0.85">AI-GENERATED DESIGN CONCEPT</text>
    </svg>
  `);

  // Prepare rounded circular/soft-framed product image from the real SWA Diamonds photo
  const circleMask = Buffer.from(
    `<svg width="${innerSize}" height="${innerSize}" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="${innerSize}" height="${innerSize}" rx="${Math.round(innerSize * 0.14)}" fill="white" />
    </svg>`
  );

  const styledPiece = await sharp(sourceImagePath)
    .resize(innerSize, innerSize, { fit: "contain", background: { r: 248, g: 246, b: 241, alpha: 1 } })
    .modulate({
      brightness: recipe.brightness,
      saturation: recipe.saturation,
      hue: recipe.hue,
    })
    .sharpen({ sigma: 1.1 })
    .composite([{ input: circleMask, blend: "dest-in" }])
    .png()
    .toBuffer();

  const offset = Math.round((size - innerSize) / 2);

  return sharp(backdropSvg)
    .composite([
      {
        input: styledPiece,
        top: offset - 12,
        left: offset,
      },
    ])
    .webp({ quality: 86 })
    .toBuffer();
}

async function main() {
  const products = getAllProducts();
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const imageModel = process.env.OPENAI_IMAGE_MODEL?.trim();
  const client = USE_LIVE && apiKey ? new OpenAI({ apiKey }) : null;

  console.log(
    `Aurelia Verify — Pre-generating demo redesign set (${products.length} products × ${DESIGN_DIRECTIONS.length} directions × 3 concepts = ${products.length * DESIGN_DIRECTIONS.length * 3} assets)...`
  );

  let generated = 0;
  let skipped = 0;

  for (const product of products) {
    const photoCandidates = [
      path.join(ROOT, "public", product.images.original.replace(/^\//, "")),
      ...(product.images.extra ?? []).map((p) =>
        path.join(ROOT, "public", p.replace(/^\//, ""))
      ),
    ].filter((p) => existsSync(p));

    for (const dir of DESIGN_DIRECTIONS) {
      const outDir = path.join(DEMO_DIR, product.id, dir.id);
      await fs.mkdir(outDir, { recursive: true });

      const concepts = buildDemoConcepts({
        product,
        directionId: dir.id,
        backdrop: "deep charcoal",
      });
      const recipes = DIRECTION_STYLES[dir.id] ?? DIRECTION_STYLES["modern-minimalist"];

      for (let i = 0; i < 3; i++) {
        const concept = concepts[i];
        const recipe = recipes[i];
        const letter = concept.id.toLowerCase();
        const outPath = path.join(outDir, `${letter}.webp`);

        if (!FORCE && existsSync(outPath)) {
          skipped++;
          continue;
        }

        let buf: Buffer | null = null;

        if (client && imageModel) {
          try {
            const origPng = await sharp(photoCandidates[0]).png().toBuffer();
            const file = await toFile(origPng, `${product.id}.png`, {
              type: "image/png",
            });
            // Never pass input_fidelity to 2.6 image models
            const editRes = await client.images.edit({
              model: imageModel,
              image: file,
              prompt: concept.imagePrompt,
              size: "1024x1024",
              quality: "high",
              output_format: "webp",
              n: 1,
            } as Parameters<typeof client.images.edit>[0]);

            const b64 =
              "data" in editRes ? editRes.data?.[0]?.b64_json : undefined;
            if (b64) {
              buf = Buffer.from(b64, "base64");
            }
          } catch (err) {
            console.warn(
              `  [${product.id}/${dir.id}/${letter}] Live edit fallback: ${(err as Error).message}`
            );
          }
        }

        if (!buf) {
          const sourceImg =
            photoCandidates[recipe.sourceIndex % photoCandidates.length] ??
            photoCandidates[0];
          buf = await renderStudioConceptWebp({
            sourceImagePath: sourceImg,
            recipe,
            conceptTitle: concept.title,
          });
        }

        await fs.writeFile(outPath, buf);
        generated++;
      }
    }
    console.log(`  [${product.id}] ${product.name} — 15 concepts ready`);
  }

  console.log(`\nDone: ${generated} generated, ${skipped} already cached.`);
}

main().catch((err) => {
  console.error("Pregenerate failed:", err);
  process.exit(1);
});

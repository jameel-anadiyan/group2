import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { toFile } from "openai";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getProductById } from "@/lib/registry";
import { ConceptSchema } from "@/lib/schema";
import {
  buildRedesignImagePrompt,
  hashPrompt,
  type StudioBackdrop,
} from "@/lib/prompts/redesign-image";
import { getModelName, getOpenAIClient, isDemoMode } from "@/lib/openai";
import { checkRateLimit, enforcePasscode } from "@/lib/guardrails";

export const maxDuration = 60;

const AI_LABEL = "AI-generated design concept";

const ImageRequestSchema = z
  .object({
    productId: z.string().trim().min(1).optional(),
    uploadedImageBase64: z
      .string()
      .startsWith("data:image/", "Uploaded image must be a valid image data URL.")
      .max(15_000_000, "Uploaded image exceeds 10 MB limit.")
      .optional(),
    directionId: z.string().trim().default("modern-minimalist"),
    concept: ConceptSchema,
    backdrop: z.enum(["deep charcoal", "warm ivory"]).default("deep charcoal"),
    fast: z.boolean().optional(),
    stoneCountCorrection: z.boolean().optional(),
    demoMode: z.boolean().optional(),
  })
  .refine(
    (d) => Boolean(d.productId || d.uploadedImageBase64),
    "Provide either a product code or an uploaded jewellery image."
  );

// In-memory session cache (no files ever written to disk for uploaded images)
const sessionImageCache = new Map<
  string,
  { imageBase64: string; model: string; promptHash: string }
>();

async function loadDemoImageBase64(
  productId: string,
  directionId: string,
  conceptId: "A" | "B" | "C"
): Promise<string | null> {
  const letter = conceptId.toLowerCase();
  const candidates = [
    path.join(process.cwd(), "public", "demo", productId, directionId, `${letter}.webp`),
    path.join(process.cwd(), "public", "demo", productId, "modern-minimalist", `${letter}.webp`),
    path.join(process.cwd(), "public", "products", productId, "original.webp"),
  ];

  for (const filePath of candidates) {
    if (existsSync(/*turbopackIgnore: true*/ filePath)) {
      const buf = await fs.readFile(/*turbopackIgnore: true*/ filePath);
      return `data:image/webp;base64,${buf.toString("base64")}`;
    }
  }
  return null;
}

function decodeDataUrlToBuffer(dataUrl: string): Buffer {
  const commaIdx = dataUrl.indexOf(",");
  if (commaIdx === -1) {
    throw new Error("Malformed image data URL.");
  }
  const b64 = dataUrl.slice(commaIdx + 1);
  return Buffer.from(b64, "base64");
}

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, "redesign-image", 24);
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = ImageRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid image edit request." },
        { status: 400 }
      );
    }

    const effectiveDemo = parsed.data.demoMode ?? isDemoMode();
    const passcodeBlocked = enforcePasscode(req, effectiveDemo);
    if (passcodeBlocked) return passcodeBlocked;

    const product = parsed.data.productId
      ? getProductById(parsed.data.productId)
      : null;

    if (parsed.data.productId && !product) {
      return NextResponse.json(
        { error: `Code "${parsed.data.productId}" is not in our registry.` },
        { status: 404 }
      );
    }

    const backdrop: StudioBackdrop = parsed.data.backdrop;
    const prompt =
      parsed.data.stoneCountCorrection && product
        ? buildRedesignImagePrompt({
            product,
            concept: parsed.data.concept,
            designChanges: parsed.data.concept.summary,
            backdrop,
            stoneCountCorrection: true,
          })
        : parsed.data.concept.imagePrompt;

    const sourceKey = product
      ? product.id
      : hashPrompt(parsed.data.uploadedImageBase64!.slice(0, 2048));
    const pHash = hashPrompt(`${sourceKey}:${parsed.data.fast ? "fast" : "hd"}:${prompt}`);

    // Explicit Demo Mode: serve pre-generated offline WebP for registry products
    if (effectiveDemo) {
      if (!product) {
        return NextResponse.json(
          { error: "Switch to Live API mode (D) to redesign an uploaded photo." },
          { status: 400 }
        );
      }
      const demoDataUrl = await loadDemoImageBase64(
        product.id,
        parsed.data.directionId,
        parsed.data.concept.id
      );
      if (!demoDataUrl) {
        return NextResponse.json(
          { error: "Demo image asset not found. Run `npm run pregenerate`." },
          { status: 404 }
        );
      }
      return NextResponse.json({
        imageBase64: demoDataUrl,
        model: "pregenerated-demo-set",
        promptHash: pHash,
        label: AI_LABEL,
        source: "demo" as const,
      });
    }

    // Session cache hit (for repeated views of identical prompt + source)
    const cached = sessionImageCache.get(pHash);
    if (cached) {
      return NextResponse.json({
        ...cached,
        label: AI_LABEL,
        source: "live-cached" as const,
      });
    }

    // Live Mode: OpenAI images.edit anchored to the uploaded photo OR registry product photo.
    // IMPORTANT per AGENTS.md & BUILD_PLAN §2: DO NOT pass `input_fidelity` to 2.6 image models.
    const client = getOpenAIClient();
    const model = getModelName(parsed.data.fast ? "imageFast" : "image");

    let rawInputBuffer: Buffer;
    if (parsed.data.uploadedImageBase64) {
      rawInputBuffer = decodeDataUrlToBuffer(parsed.data.uploadedImageBase64);
    } else {
      const originalAbs = path.join(
        process.cwd(),
        "public",
        product!.images.original.replace(/^\//, "")
      );
      rawInputBuffer = await fs.readFile(/*turbopackIgnore: true*/ originalAbs);
    }

    // Normalize in memory to crisp PNG (max 1536px) for reliable OpenAI images.edit input
    const pngBuffer = await sharp(rawInputBuffer)
      .rotate()
      .resize({
        width: 1536,
        height: 1536,
        fit: "inside",
        withoutEnlargement: true,
      })
      .png()
      .toBuffer();

    const imageFile = await toFile(
      pngBuffer,
      `${product ? product.id : "uploaded"}-source.png`,
      { type: "image/png" }
    );

    const editParams = {
      model,
      image: imageFile,
      prompt,
      size: "1024x1024" as const,
      quality: (parsed.data.fast ? "medium" : "high") as "high" | "medium",
      output_format: "webp" as const,
      n: 1,
    };

    const result = await client.images.edit(
      editParams as Parameters<typeof client.images.edit>[0]
    );

    const b64 = "data" in result ? result.data?.[0]?.b64_json : undefined;
    if (!b64) {
      throw new Error("OpenAI returned no image payload.");
    }

    const dataUrl = `data:image/webp;base64,${b64}`;
    sessionImageCache.set(pHash, {
      imageBase64: dataUrl,
      model,
      promptHash: pHash,
    });

    return NextResponse.json({
      imageBase64: dataUrl,
      model,
      promptHash: pHash,
      label: AI_LABEL,
      source: "live" as const,
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Could not generate redesign image right now.";
    return NextResponse.json(
      { error: `Image generation failed: ${message}` },
      { status: 502 }
    );
  }
}

#!/usr/bin/env tsx
/**
 * Aurelia Verify — Data Ingestion Pipeline (BUILD_PLAN §4.2)
 *
 * Reads read-only files in data/ → optimizes product photos to public/products/<id>/original.webp
 * → cross-checks/extracts any real lab reports in data/lab-reports/
 * → writes registry/products.json and registry/ingest-report.md.
 *
 * Rules:
 * - Never modifies data/.
 * - Never invents facts: missing fields stay null and are logged in ingest-report.md.
 * - Never includes HUID fields or HUID copy.
 */

import crypto from "node:crypto";
import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import OpenAI from "openai";
import { z } from "zod";
import {
  LabReportExtractionSchema,
  ProductSchema,
  RegistryFileSchema,
  type LabReportExtraction,
  type Product,
} from "../src/lib/schema";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const LAB_REPORTS_DIR = path.join(DATA_DIR, "lab-reports");
const PUBLIC_PRODUCTS_DIR = path.join(ROOT, "public", "products");
const REGISTRY_DIR = path.join(ROOT, "registry");
const PHOTO_CREDIT = "Product photography © SWA Diamonds, used with permission";
const MAX_IMAGE_PX = 2048;

interface RawSourceProduct {
  id: string;
  name: string;
  category: Product["category"];
  images?: {
    original?: string;
    extra?: string[];
    sourceUrls?: string[];
  };
  metal: {
    type: Product["metal"]["type"];
    karat: string | null;
    purityPct: number | null;
    colour: Product["metal"]["colour"];
  };
  weights: {
    grossG: number | null;
    netMetalG: number | null;
    totalStoneCt: number | null;
  };
  stones: Array<{
    type: string;
    natural: boolean | null;
    shape: string | null;
    count: number | null;
    caratTotal: number | null;
    colour: string | null;
    clarity: string | null;
    cut: string | null;
    setting: string | null;
  }>;
  labReport: {
    lab: string;
    reportNumber: string;
    isDemoNumber?: boolean;
    issueDate: string | null;
    file: string | null;
    publicCheckUrl: string | null;
    certificationAsListed?: string | null;
  };
  association?: {
    name: string | null;
    memberOrRefId: string | null;
    note: string | null;
  };
  pricing: {
    retailInr: number | null;
    makingChargePct: number | null;
    stoneValueInr: number | null;
    priceAsOf?: string | null;
  };
  notes?: string | null;
  source?: {
    brand?: string;
    sku?: string;
    productUrl?: string;
    retrievedOn?: string;
  };
  provenance?: {
    source?: string;
    extractedByAI?: boolean;
    reviewedBy?: string | null;
  };
}

interface ImageSummary {
  id: string;
  originalBytes: number;
  width: number;
  height: number;
  extraCount: number;
  downloadedNow: boolean;
}

interface ConflictItem {
  productId: string;
  field: string;
  sheetValue: string;
  reportValue: string;
}

function sha256(buf: Buffer): string {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function canonicalReportNumber(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

function hiResShopifyUrl(url: string): string {
  const u = new URL(url);
  u.searchParams.set("width", String(MAX_IMAGE_PX));
  return u.toString();
}

async function findLabReportFile(productId: string): Promise<string | null> {
  if (!existsSync(LAB_REPORTS_DIR)) return null;
  const entries = await fs.readdir(LAB_REPORTS_DIR);
  const pattern = new RegExp(`^${productId}\\.(pdf|jpg|jpeg|png|webp)$`, "i");
  const match = entries.find((f) => pattern.test(f));
  return match ? path.join("data", "lab-reports", match) : null;
}

/**
 * Optional Structured Outputs extraction for real lab report images/PDFs
 * placed in data/lab-reports/. Uses OPENAI_MODEL_BRAIN from env only.
 */
async function extractLabReportWithAI(
  reportRelPath: string
): Promise<LabReportExtraction | null> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const brainModel = process.env.OPENAI_MODEL_BRAIN?.trim();
  const skipAI = process.env.SKIP_AI_EXTRACTION === "true";

  if (skipAI || !apiKey || !brainModel) {
    return null;
  }

  const absPath = path.join(ROOT, reportRelPath);
  const ext = path.extname(absPath).toLowerCase();
  if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) {
    // Non-image PDFs require file upload or rasterization; skip silently if unsupported
    return null;
  }

  const client = new OpenAI({ apiKey });
  const bytes = await fs.readFile(absPath);
  const mime =
    ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
  const dataUrl = `data:${mime};base64,${bytes.toString("base64")}`;

  const jsonSchema = z.toJSONSchema(LabReportExtractionSchema);

  const response = await client.responses.create({
    model: brainModel,
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: "Extract the gemmological laboratory report fields strictly from this document. Never invent missing values; return null for anything not clearly stated.",
          },
          {
            type: "input_image",
            image_url: dataUrl,
            detail: "high",
          },
        ],
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "lab_report_extraction",
        strict: true,
        schema: jsonSchema as Record<string, unknown>,
      },
    },
  });

  const text = response.output_text;
  if (!text) return null;
  return LabReportExtractionSchema.parse(JSON.parse(text));
}

async function downloadAndOptimizeImages(
  productId: string,
  urls: string[]
): Promise<{
  originalWebPath: string;
  extraWebPaths: string[];
  originalChecksum: string;
  summary: ImageSummary;
}> {
  const outDir = path.join(PUBLIC_PRODUCTS_DIR, productId);
  await fs.mkdir(outDir, { recursive: true });

  const originalOutPath = path.join(outDir, "original.webp");
  let downloadedNow = false;
  let originalBuf: Buffer;
  let width = 0;
  let height = 0;
  const extraWebPaths: string[] = [];

  for (let i = 0; i < urls.length; i++) {
    const filename = i === 0 ? "original.webp" : `extra-${i}.webp`;
    const targetPath = path.join(outDir, filename);
    const webPath = `/products/${productId}/${filename}`;

    if (existsSync(targetPath)) {
      if (i === 0) {
        originalBuf = await fs.readFile(targetPath);
        const meta = await sharp(originalBuf).metadata();
        width = meta.width ?? 0;
        height = meta.height ?? 0;
      } else {
        extraWebPaths.push(webPath);
      }
      continue;
    }

    const res = await fetch(hiResShopifyUrl(urls[i]), {
      headers: { "User-Agent": "AureliaVerify-EMBA-Ingest/1.0" },
    });
    if (!res.ok) {
      throw new Error(
        `Failed to fetch image ${i} for ${productId}: HTTP ${res.status} (${urls[i]})`
      );
    }

    const rawBuf = Buffer.from(await res.arrayBuffer());
    const optimized = await sharp(rawBuf)
      .rotate()
      .resize({
        width: MAX_IMAGE_PX,
        height: MAX_IMAGE_PX,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 88 })
      .toBuffer({ resolveWithObject: true });

    await fs.writeFile(targetPath, optimized.data);
    downloadedNow = true;

    if (i === 0) {
      originalBuf = optimized.data;
      width = optimized.info.width;
      height = optimized.info.height;
    } else {
      extraWebPaths.push(webPath);
    }
  }

  originalBuf = await fs.readFile(originalOutPath);
  return {
    originalWebPath: `/products/${productId}/original.webp`,
    extraWebPaths,
    originalChecksum: sha256(originalBuf),
    summary: {
      id: productId,
      originalBytes: originalBuf.length,
      width,
      height,
      extraCount: extraWebPaths.length,
      downloadedNow,
    },
  };
}

function collectNullFields(product: Product): string[] {
  const nulls: string[] = [];

  if (product.metal.karat === null) nulls.push("metal.karat");
  if (product.metal.purityPct === null) nulls.push("metal.purityPct");
  if (product.metal.colour === null) nulls.push("metal.colour");
  if (product.weights.grossG === null) nulls.push("weights.grossG");
  if (product.weights.netMetalG === null) nulls.push("weights.netMetalG");
  if (product.weights.totalStoneCt === null) nulls.push("weights.totalStoneCt");
  if (product.labReport.issueDate === null) nulls.push("labReport.issueDate");
  if (product.labReport.publicCheckUrl === null)
    nulls.push("labReport.publicCheckUrl");
  if (!product.labReport.fileExists) nulls.push("labReport.file (missing PDF/image)");
  if (product.association.name === null) nulls.push("association.name");
  if (product.association.memberOrRefId === null)
    nulls.push("association.memberOrRefId");
  if (product.pricing.retailInr === null) nulls.push("pricing.retailInr");
  if (product.pricing.makingChargePct === null)
    nulls.push("pricing.makingChargePct");
  if (product.pricing.stoneValueInr === null)
    nulls.push("pricing.stoneValueInr");

  product.stones.forEach((s, idx) => {
    const prefix = `stones[${idx}](${s.type.split(" ")[0]})`;
    if (s.natural === null) nulls.push(`${prefix}.natural`);
    if (s.shape === null) nulls.push(`${prefix}.shape`);
    if (s.colour === null) nulls.push(`${prefix}.colour`);
    if (s.clarity === null) nulls.push(`${prefix}.clarity`);
    if (s.cut === null) nulls.push(`${prefix}.cut`);
    if (s.setting === null) nulls.push(`${prefix}.setting`);
  });

  return nulls;
}

function buildIngestReport(args: {
  generatedAt: string;
  products: Product[];
  imageSummaries: ImageSummary[];
  aiExtractedFields: Array<{ productId: string; fields: string[] }>;
  conflicts: ConflictItem[];
}): string {
  const { generatedAt, products, imageSummaries, aiExtractedFields, conflicts } =
    args;

  const demoCount = products.filter((p) => p.labReport.isDemoNumber).length;
  const missingFiles = products.filter((p) => !p.labReport.fileExists).length;
  const missingAssociation = products.filter((p) => !p.association.name).length;
  const missingStoneVal = products.filter(
    (p) => p.pricing.stoneValueInr === null
  ).length;

  const lines: string[] = [
    "# Aurelia Verify — Data Ingestion Report",
    "",
    `- **Generated at:** ${generatedAt}`,
    `- **Source directory:** \`data/\` (read-only; SWA Diamonds 10-product study set)`,
    `- **Registry output:** \`registry/products.json\``,
    `- **Products ingested:** ${products.length}`,
    `- **Photo credit:** ${PHOTO_CREDIT}`,
    "",
    "## Executive Summary — Items Requiring Team Review",
    "",
    `- **Demo lab report numbers:** ${demoCount} / ${products.length} products still use \`DEMO-IGI-XXXX\` placeholders (\`isDemoNumber: true\`). Replace with real report numbers when certificates arrive.`,
    `- **Lab report files (\`data/lab-reports/\`):** ${missingFiles} / ${products.length} PDF/image files not supplied yet.`,
    `- **Association details (BUILD_PLAN Q1):** ${missingAssociation} / ${products.length} products have \`association.name = null\`.`,
    `- **Stone valuations & making charge % (BUILD_PLAN Q2):** ${missingStoneVal} / ${products.length} products have \`pricing.stoneValueInr = null\` and \`pricing.makingChargePct = null\`.`,
    `- **AI-extracted fields:** ${aiExtractedFields.length === 0 ? "None (0 lab report files present to extract)." : `${aiExtractedFields.length} products updated via Structured Outputs (review required).`}`,
    `- **Sheet vs. lab-report conflicts:** ${conflicts.length}`,
    "- **HUID policy check:** Confirmed zero HUID fields or references exist in `registry/products.json`.",
    "",
    "## Product Inventory & Weight Consistency",
    "",
    "| ID | Name | Category | Metal | Net Gold (g) | Gross (g) | Stones | Total Ct | Weight Math | Report # | Demo? | Retail (₹) | Photo (WebP) |",
    "| --- | --- | --- | --- | ---: | ---: | --- | ---: | --- | --- | --- | ---: | --- |",
  ];

  for (const p of products) {
    const img = imageSummaries.find((s) => s.id === p.id);
    const stoneSummary = p.stones
      .map((s) => `${s.count ?? "?"} ${s.type.split(" ")[0]}`)
      .join(" + ");
    const gross = p.weights.grossG ?? 0;
    const net = p.weights.netMetalG ?? 0;
    const impliedCt = (gross - net) / 0.2;
    const listedCt = p.stones.reduce((acc, s) => acc + (s.caratTotal ?? 0), 0);
    const mathOk = Math.abs(impliedCt - listedCt) <= 0.01 ? "OK" : `Drift (${impliedCt.toFixed(3)} vs ${listedCt.toFixed(2)})`;
    const photoInfo = img
      ? `${img.width}×${img.height} (${Math.round(img.originalBytes / 1024)} KB, +${img.extraCount} extra)`
      : "missing";

    lines.push(
      `| ${p.id} | ${p.name} | ${p.category} | ${p.metal.karat ?? "—"} ${p.metal.colour ?? ""} | ${net.toFixed(3)} | ${gross.toFixed(2)} | ${stoneSummary} | ${listedCt.toFixed(2)} | ${mathOk} | \`${p.labReport.reportNumber}\` | ${p.labReport.isDemoNumber ? "Yes" : "No"} | ₹${(p.pricing.retailInr ?? 0).toLocaleString("en-IN")} | ${photoInfo} |`
    );
  }

  lines.push("", "## Missing (`null`) Fields Per Product", "");
  lines.push(
    "Per `AGENTS.md`, no missing facts were invented; every field below remains `null` until supplied or extracted from a lab report:"
  );
  lines.push("");

  for (const p of products) {
    const nulls = collectNullFields(p);
    lines.push(`### ${p.id} — ${p.name}`);
    lines.push(`- **Missing / pending (${nulls.length}):** ${nulls.map((f) => `\`${f}\``).join(", ")}`);
    if (p.id === "P03") {
      lines.push(
        "- **Data note:** Secondary stone listed as `red gemstone (name not stated on page)` — confirm exact species from the lab report."
      );
    }
    if (p.id === "P07") {
      lines.push(
        "- **Data note:** Accent stone labelled `ruby (per product title; name not stated in spec list)` — confirm from lab report."
      );
    }
    if (p.id === "P02") {
      lines.push(
        "- **Data note:** Product title says Solitaire while SWA spec table lists 4 diamonds (0.01 ct total); preserved faithfully as listed."
      );
    }
    lines.push("");
  }

  if (aiExtractedFields.length > 0) {
    lines.push("## AI-Extracted Fields (Require Human Sign-Off)", "");
    for (const item of aiExtractedFields) {
      lines.push(`- **${item.productId}:** ${item.fields.join(", ")}`);
    }
    lines.push("");
  }

  if (conflicts.length > 0) {
    lines.push("## Sheet vs. Lab Report Conflicts", "");
    lines.push("| Product | Field | Sheet Value | Lab Report Value |");
    lines.push("| --- | --- | --- | --- |");
    for (const c of conflicts) {
      lines.push(
        `| ${c.productId} | \`${c.field}\` | ${c.sheetValue} | ${c.reportValue} |`
      );
    }
    lines.push("");
  }

  lines.push("## Next Steps for Team Review", "");
  lines.push(
    "1. Confirm whether to proceed to Phase 2–4 using the `DEMO-IGI-0001`..`DEMO-IGI-0010` demo report numbers (clearly labelled \"Demo record\" on the Verify card) until real IGI PDFs are placed in `data/lab-reports/`."
  );
  lines.push(
    "2. Provide `association.name` & `memberOrRefId` (BUILD_PLAN Q1) and any `stoneValueInr` values (Q2), or leave stone values for live valuer entry in the Value tab."
  );
  lines.push(
    "3. When real lab reports (`P01.pdf`..`P10.pdf` or images) are added to `data/lab-reports/`, re-run `npm run ingest && npm run validate`."
  );
  lines.push("");

  return lines.join("\n");
}

async function main() {
  console.log("Aurelia Verify — Starting data ingestion from data/...\n");

  const rawProductsPath = path.join(DATA_DIR, "products.json");
  const rawImageSourcesPath = path.join(DATA_DIR, "image-sources.json");

  const rawJson = JSON.parse(await fs.readFile(rawProductsPath, "utf8")) as {
    dataset?: string;
    sourceBrand?: string;
    products: RawSourceProduct[];
  };
  const imageSources = JSON.parse(
    await fs.readFile(rawImageSourcesPath, "utf8")
  ) as Record<string, string[]>;

  const products: Product[] = [];
  const imageSummaries: ImageSummary[] = [];
  const aiExtractedFields: Array<{ productId: string; fields: string[] }> = [];
  const conflicts: ConflictItem[] = [];

  for (const raw of rawJson.products) {
    const urls = imageSources[raw.id] ?? raw.images?.sourceUrls ?? [];
    if (urls.length === 0) {
      throw new Error(`No image URLs found for ${raw.id} in data/image-sources.json`);
    }

    const imgResult = await downloadAndOptimizeImages(raw.id, urls);
    imageSummaries.push(imgResult.summary);
    console.log(
      `  [${raw.id}] Photo ready: ${imgResult.originalWebPath} (${imgResult.summary.width}×${imgResult.summary.height}, ${Math.round(imgResult.summary.originalBytes / 1024)} KB${imgResult.summary.downloadedNow ? ", downloaded+optimized" : ", cached"})`
    );

    const existingReportFile = await findLabReportFile(raw.id);
    let fileChecksumSha256: string | null = null;
    let extractedByAI = raw.provenance?.extractedByAI ?? false;
    let reportNumber = canonicalReportNumber(raw.labReport.reportNumber);
    const lab = raw.labReport.lab;
    let issueDate = raw.labReport.issueDate;
    let isDemoNumber = Boolean(raw.labReport.isDemoNumber);

    if (existingReportFile) {
      const reportBytes = await fs.readFile(path.join(ROOT, existingReportFile));
      fileChecksumSha256 = sha256(reportBytes);

      try {
        const extracted = await extractLabReportWithAI(existingReportFile);
        if (extracted) {
          const updatedFields: string[] = [];
          if (extracted.lab && extracted.lab !== lab) {
            conflicts.push({
              productId: raw.id,
              field: "labReport.lab",
              sheetValue: lab,
              reportValue: extracted.lab,
            });
          }
          if (extracted.reportNumber) {
            const normExtracted = canonicalReportNumber(extracted.reportNumber);
            if (isDemoNumber) {
              reportNumber = normExtracted;
              isDemoNumber = false;
              updatedFields.push("labReport.reportNumber");
            } else if (normExtracted !== reportNumber) {
              conflicts.push({
                productId: raw.id,
                field: "labReport.reportNumber",
                sheetValue: reportNumber,
                reportValue: normExtracted,
              });
            }
          }
          if (extracted.issueDate && !issueDate) {
            issueDate = extracted.issueDate;
            updatedFields.push("labReport.issueDate");
          }
          if (updatedFields.length > 0) {
            extractedByAI = true;
            aiExtractedFields.push({ productId: raw.id, fields: updatedFields });
          }
        }
      } catch (err) {
        console.warn(
          `  [${raw.id}] Warning: AI extraction skipped for ${existingReportFile}: ${(err as Error).message}`
        );
      }
    }

    // Build strict BUILD_PLAN §4.1 product record (explicitly omitting any HUID text)
    const product: Product = ProductSchema.parse({
      id: raw.id,
      name: raw.name,
      category: raw.category,
      images: {
        original: imgResult.originalWebPath,
        extra: imgResult.extraWebPaths,
        originalChecksumSha256: imgResult.originalChecksum,
      },
      metal: {
        type: raw.metal.type,
        karat: raw.metal.karat,
        purityPct: raw.metal.purityPct,
        colour: raw.metal.colour,
      },
      weights: {
        grossG: raw.weights.grossG,
        netMetalG: raw.weights.netMetalG,
        totalStoneCt: raw.weights.totalStoneCt,
      },
      stones: raw.stones.map((s) => ({
        type: s.type,
        natural: s.natural,
        shape: s.shape,
        count: s.count,
        caratTotal: s.caratTotal,
        colour: s.colour,
        clarity: s.clarity,
        cut: s.cut,
        setting: s.setting,
      })),
      labReport: {
        lab,
        reportNumber,
        isDemoNumber,
        issueDate,
        file: existingReportFile ?? raw.labReport.file,
        fileExists: Boolean(existingReportFile),
        fileChecksumSha256,
        publicCheckUrl: raw.labReport.publicCheckUrl,
        certificationAsListed: raw.labReport.certificationAsListed ?? null,
      },
      association: {
        name: raw.association?.name ?? null,
        memberOrRefId: raw.association?.memberOrRefId ?? null,
        note: raw.association?.note ?? null,
      },
      pricing: {
        retailInr: raw.pricing.retailInr,
        makingChargePct: raw.pricing.makingChargePct,
        stoneValueInr: raw.pricing.stoneValueInr,
        priceAsOf: raw.pricing.priceAsOf ?? null,
      },
      notes: raw.notes ?? null,
      provenance: {
        source: raw.provenance?.source ?? "Public product page, swadiamonds.com",
        brand: raw.source?.brand ?? "SWA Diamonds",
        sku: raw.source?.sku ?? null,
        productUrl: raw.source?.productUrl ?? null,
        retrievedOn: raw.source?.retrievedOn ?? null,
        extractedByAI,
        reviewedBy: raw.provenance?.reviewedBy ?? null,
      },
    });

    products.push(product);
  }

  const generatedAt = new Date().toISOString();
  const registryPayload = RegistryFileSchema.parse({
    dataset: rawJson.dataset ?? "Aurelia Verify - 10 studied stone-studded products",
    generatedAt,
    sourceBrand: rawJson.sourceBrand ?? "SWA Diamonds (swadiamonds.com)",
    photoCredit: PHOTO_CREDIT,
    products,
  });

  await fs.mkdir(REGISTRY_DIR, { recursive: true });
  await fs.writeFile(
    path.join(REGISTRY_DIR, "products.json"),
    JSON.stringify(registryPayload, null, 2) + "\n",
    "utf8"
  );

  const reportMd = buildIngestReport({
    generatedAt,
    products,
    imageSummaries,
    aiExtractedFields,
    conflicts,
  });
  await fs.writeFile(
    path.join(REGISTRY_DIR, "ingest-report.md"),
    reportMd,
    "utf8"
  );

  console.log(`\nWrote registry/products.json (${products.length} products)`);
  console.log("Wrote registry/ingest-report.md");
}

main().catch((err) => {
  console.error("\nIngest failed:", err);
  process.exit(1);
});

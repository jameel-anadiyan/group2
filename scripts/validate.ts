#!/usr/bin/env tsx
/**
 * Aurelia Verify — Registry Validator (BUILD_PLAN §4.3)
 *
 * Zod-validates registry/products.json and fails loudly on any violation:
 * - Must contain exactly 10 products (P01..P10)
 * - Unique IDs and unique normalized lab report numbers
 * - Every product has an optimized original.webp image present on disk
 * - Gross weight minus net metal weight matches listed stone carats (1 ct = 0.2 g)
 * - Zero HUID fields or copy anywhere in registry/products.json
 */

import fs from "node:fs";
import path from "node:path";
import { RegistryFileSchema } from "../src/lib/schema";
import { normalizeReportNumberForLookup } from "../src/lib/registry";

const ROOT = process.cwd();
const REGISTRY_PATH = path.join(ROOT, "registry", "products.json");

function main() {
  if (!fs.existsSync(REGISTRY_PATH)) {
    console.error(`ERROR: ${REGISTRY_PATH} not found. Run "npm run ingest" first.`);
    process.exit(1);
  }

  const rawText = fs.readFileSync(REGISTRY_PATH, "utf8");
  const errors: string[] = [];
  const warnings: string[] = [];

  // Hard rule: no HUID anywhere in the generated registry
  if (/\bhuid\b/i.test(rawText)) {
    errors.push('Found forbidden "HUID" reference in registry/products.json.');
  }

  const parsedResult = RegistryFileSchema.safeParse(JSON.parse(rawText));
  if (!parsedResult.success) {
    console.error("ERROR: Zod schema validation failed:");
    for (const issue of parsedResult.error.issues) {
      console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
    }
    process.exit(1);
  }

  const registry = parsedResult.data;

  if (registry.products.length !== 10) {
    errors.push(`Expected exactly 10 products, found ${registry.products.length}.`);
  }

  const seenIds = new Set<string>();
  const seenReports = new Set<string>();

  for (const p of registry.products) {
    const label = `${p.id} (${p.name})`;

    if (seenIds.has(p.id)) {
      errors.push(`${label}: duplicate product ID.`);
    }
    seenIds.add(p.id);

    const normReport = normalizeReportNumberForLookup(p.labReport.reportNumber);
    if (!normReport) {
      errors.push(`${label}: empty lab report number.`);
    } else if (seenReports.has(normReport)) {
      errors.push(`${label}: duplicate report number ${p.labReport.reportNumber}.`);
    }
    seenReports.add(normReport);

    // Check optimized original image exists under public/
    const relImg = p.images.original.replace(/^\//, "");
    const absImg = path.join(ROOT, "public", relImg);
    if (!fs.existsSync(absImg)) {
      errors.push(`${label}: original image missing at public/${relImg}.`);
    }

    // Check weight vs carat consistency
    if (p.weights.grossG !== null && p.weights.netMetalG !== null) {
      const stoneG = p.weights.grossG - p.weights.netMetalG;
      const impliedCt = stoneG / 0.2;
      const listedCt = p.stones.reduce((s, st) => s + (st.caratTotal ?? 0), 0);
      if (Math.abs(impliedCt - listedCt) > 0.01) {
        errors.push(
          `${label}: weight mismatch (implied ${impliedCt.toFixed(3)} ct vs listed ${listedCt.toFixed(2)} ct).`
        );
      }
    }

    // Expected team-review warnings (non-fatal)
    if (p.labReport.isDemoNumber) {
      warnings.push(`${label}: using DEMO report number (${p.labReport.reportNumber}).`);
    }
    if (!p.labReport.fileExists) {
      warnings.push(`${label}: lab report file not yet present at ${p.labReport.file}.`);
    }
    if (!p.association.name) {
      warnings.push(`${label}: association.name is null (BUILD_PLAN Q1).`);
    }
  }

  if (warnings.length > 0) {
    console.log(`Warnings (${warnings.length} items pending team review):`);
    for (const w of warnings.slice(0, 12)) {
      console.log(`  WARN  ${w}`);
    }
    if (warnings.length > 12) {
      console.log(`  ... and ${warnings.length - 12} more (see registry/ingest-report.md).`);
    }
  }

  if (errors.length > 0) {
    console.error(`\nValidation FAILED with ${errors.length} error(s):`);
    for (const e of errors) {
      console.error(`  ERROR ${e}`);
    }
    process.exit(1);
  }

  console.log(
    `\nVALID: ${registry.products.length} products passed Zod + integrity + image + no-HUID checks.`
  );
}

main();

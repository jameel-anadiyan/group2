import fs from "node:fs";
import path from "node:path";
import {
  RegistryFileSchema,
  type Product,
  type RegistryFile,
} from "@/lib/schema";

const REGISTRY_PATH = path.join(process.cwd(), "registry", "products.json");

let cachedRegistry: RegistryFile | null = null;

/**
 * Normalizes a laboratory report number for deterministic matching:
 * uppercase, removes spaces, hyphens, underscores, and dots.
 */
export function normalizeReportNumberForLookup(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[\s\-_.]+/g, "");
}

/**
 * Canonical display format stored in the registry: uppercase, no spaces.
 */
export function canonicalizeReportNumber(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}

export function loadRegistry(forceReload = false): RegistryFile {
  if (cachedRegistry && !forceReload) {
    return cachedRegistry;
  }

  if (!fs.existsSync(REGISTRY_PATH)) {
    throw new Error(
      `Registry file not found at ${REGISTRY_PATH}. Run "npm run ingest" first.`
    );
  }

  const raw = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));
  const parsed = RegistryFileSchema.parse(raw);
  cachedRegistry = parsed;
  return parsed;
}

export function getAllProducts(): Product[] {
  return loadRegistry().products;
}

export function getProductById(id: string): Product | null {
  const normalized = id.trim().toUpperCase();
  return (
    getAllProducts().find((p) => p.id.toUpperCase() === normalized) ?? null
  );
}

/**
 * Deterministic laboratory report verification lookup.
 * Never uses AI and never fabricates records.
 */
export function findProductByReportNumber(
  reportNumber: string
): Product | null {
  const target = normalizeReportNumberForLookup(reportNumber);
  if (!target) return null;

  return (
    getAllProducts().find(
      (p) =>
        normalizeReportNumberForLookup(p.labReport.reportNumber) === target
    ) ?? null
  );
}

export function searchProducts(query: string): Product[] {
  const q = query.trim().toLowerCase();
  if (!q) return getAllProducts();

  return getAllProducts().filter((p) => {
    const haystack = [
      p.id,
      p.name,
      p.category,
      p.metal.type,
      p.metal.karat ?? "",
      p.metal.colour ?? "",
      p.labReport.lab,
      p.labReport.reportNumber,
      p.notes ?? "",
      ...p.stones.flatMap((s) => [
        s.type,
        s.shape ?? "",
        s.colour ?? "",
        s.clarity ?? "",
        s.setting ?? "",
      ]),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });
}

import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  getAllProducts,
  getProductById,
  findProductByReportNumber,
  normalizeReportNumberForLookup,
  searchProducts,
} from "@/lib/registry";

describe("Phase 1: Registry & deterministic lab-report lookup", () => {
  it("loads exactly 10 validated products from registry/products.json", () => {
    const products = getAllProducts();
    expect(products).toHaveLength(10);
    expect(products.map((p) => p.id)).toEqual([
      "P01",
      "P02",
      "P03",
      "P04",
      "P05",
      "P06",
      "P07",
      "P08",
      "P09",
      "P10",
    ]);
  });

  it("never contains HUID fields or copy in registry/products.json", () => {
    const raw = fs.readFileSync(
      path.join(process.cwd(), "registry", "products.json"),
      "utf8"
    );
    expect(/\bhuid\b/i.test(raw)).toBe(false);
  });

  it("ensures every product has an optimized original.webp on disk", () => {
    for (const p of getAllProducts()) {
      const abs = path.join(
        process.cwd(),
        "public",
        p.images.original.replace(/^\//, "")
      );
      expect(fs.existsSync(abs), `Missing image for ${p.id}`).toBe(true);
    }
  });

  it("matches known lab report numbers case-insensitively and ignoring spaces/dashes", () => {
    expect(normalizeReportNumberForLookup(" demo-igi 0003 ")).toBe("DEMOIGI0003");
    const match = findProductByReportNumber("demo igi 0003");
    expect(match?.id).toBe("P03");
    expect(match?.name).toBe("Crimson Halo Diamond Earrings");
  });

  it("returns null for unknown lab report numbers (never fabricates records)", () => {
    expect(findProductByReportNumber("IGI-999999999")).toBeNull();
    expect(findProductByReportNumber("")).toBeNull();
  });

  it("looks up products by ID and searches across stones/categories", () => {
    expect(getProductById("p07")?.name).toBe("Zyra Ruby Accent Diamond Bangle");
    expect(getProductById("P99")).toBeNull();

    const bangles = searchProducts("bangle");
    expect(bangles.map((p) => p.id)).toEqual(["P07", "P08"]);

    const ruby = searchProducts("ruby");
    expect(ruby.map((p) => p.id)).toEqual(["P07"]);
  });
});

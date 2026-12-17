import { z } from "zod";

export const ProductCategorySchema = z.enum([
  "ring",
  "pendant",
  "necklace",
  "earrings",
  "bangle",
  "bracelet",
  "other",
]);

export const MetalTypeSchema = z.enum(["gold", "platinum", "silver"]);

export const MetalColourSchema = z.enum([
  "yellow",
  "white",
  "rose",
  "two-tone",
]);

export const StoneSchema = z.object({
  type: z.string().min(1),
  natural: z.boolean().nullable(),
  shape: z.string().nullable(),
  count: z.number().int().positive().nullable(),
  caratTotal: z.number().nonnegative().nullable(),
  colour: z.string().nullable(),
  clarity: z.string().nullable(),
  cut: z.string().nullable(),
  setting: z.string().nullable(),
});

export const LabReportSchema = z.object({
  lab: z.string().min(1),
  reportNumber: z
    .string()
    .min(1)
    .regex(/^[A-Z0-9-]+$/, "Report number must be normalized uppercase without spaces"),
  isDemoNumber: z.boolean(),
  issueDate: z.string().nullable(),
  file: z.string().nullable(),
  fileExists: z.boolean(),
  fileChecksumSha256: z.string().nullable(),
  publicCheckUrl: z.string().url().nullable(),
  certificationAsListed: z.string().nullable().optional(),
});

export const AssociationSchema = z.object({
  name: z.string().nullable(),
  memberOrRefId: z.string().nullable(),
  note: z.string().nullable(),
});

export const PricingSchema = z.object({
  retailInr: z.number().nonnegative().nullable(),
  makingChargePct: z.number().min(0).max(100).nullable(),
  stoneValueInr: z.number().nonnegative().nullable(),
  priceAsOf: z.string().nullable().optional(),
});

export const ProvenanceSchema = z.object({
  source: z.string().min(1),
  brand: z.string().nullable().optional(),
  sku: z.string().nullable().optional(),
  productUrl: z.string().url().nullable().optional(),
  retrievedOn: z.string().nullable().optional(),
  extractedByAI: z.boolean(),
  reviewedBy: z.string().nullable(),
});

export const ProductSchema = z.object({
  id: z.string().regex(/^P\d{2}$/, "Product ID must be P01..P10"),
  name: z.string().min(1),
  category: ProductCategorySchema,
  images: z.object({
    original: z.string().min(1),
    extra: z.array(z.string().min(1)).optional(),
    originalChecksumSha256: z.string().nullable().optional(),
  }),
  metal: z.object({
    type: MetalTypeSchema,
    karat: z.string().nullable(),
    purityPct: z.number().min(0).max(100).nullable(),
    colour: MetalColourSchema.nullable(),
  }),
  weights: z.object({
    grossG: z.number().positive().nullable(),
    netMetalG: z.number().positive().nullable(),
    totalStoneCt: z.number().nonnegative().nullable(),
  }),
  stones: z.array(StoneSchema).min(1),
  labReport: LabReportSchema,
  association: AssociationSchema,
  pricing: PricingSchema,
  notes: z.string().nullable(),
  provenance: ProvenanceSchema,
});

export const RegistryFileSchema = z.object({
  dataset: z.string().min(1),
  generatedAt: z.string().min(1),
  sourceBrand: z.string().min(1),
  photoCredit: z.string().min(1),
  products: z.array(ProductSchema),
});

export type Product = z.infer<typeof ProductSchema>;
export type Stone = z.infer<typeof StoneSchema>;
export type LabReport = z.infer<typeof LabReportSchema>;
export type RegistryFile = z.infer<typeof RegistryFileSchema>;

/**
 * Structured Output schema for AI extraction of real lab reports in data/lab-reports/.
 */
export const LabReportExtractionSchema = z.object({
  lab: z.string().nullable(),
  reportNumber: z.string().nullable(),
  issueDate: z.string().nullable(),
  stones: z.array(
    z.object({
      type: z.string(),
      natural: z.boolean().nullable(),
      shape: z.string().nullable(),
      count: z.number().int().positive().nullable(),
      caratTotal: z.number().nonnegative().nullable(),
      colour: z.string().nullable(),
      clarity: z.string().nullable(),
      cut: z.string().nullable(),
    })
  ),
  notes: z.string().nullable(),
});

export type LabReportExtraction = z.infer<typeof LabReportExtractionSchema>;

/**
 * Concept schema for Redesign Studio (BUILD_PLAN §7, Slide 2a).
 */
export const ConceptSchema = z.object({
  id: z.enum(["A", "B", "C"]),
  title: z.string().min(1),
  styleTag: z.string().min(1),
  summary: z.string().min(1),
  highlights: z.array(z.string().min(1)).min(3).max(3),
  stonePlan: z.string().min(1),
  metalPlan: z.string().min(1),
  estRedesignWeightG: z.number().positive(),
  metalReusePct: z.number().min(0).max(100),
  indicativeMakingChargePct: z.number().min(0).max(100),
  imagePrompt: z.string().min(1),
});

export const RedesignBriefResponseSchema = z.object({
  concepts: z.array(ConceptSchema).length(3),
});

/**
 * OpenAI Structured Outputs strict JSON Schema (explicit object/array shape,
 * additionalProperties: false on every object, no prefixItems).
 */
export const REDESIGN_BRIEF_OPENAI_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["concepts"],
  properties: {
    concepts: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "id",
          "title",
          "styleTag",
          "summary",
          "highlights",
          "stonePlan",
          "metalPlan",
          "estRedesignWeightG",
          "metalReusePct",
          "indicativeMakingChargePct",
          "imagePrompt",
        ],
        properties: {
          id: { type: "string", enum: ["A", "B", "C"] },
          title: { type: "string" },
          styleTag: { type: "string" },
          summary: { type: "string" },
          highlights: {
            type: "array",
            items: { type: "string" },
          },
          stonePlan: { type: "string" },
          metalPlan: { type: "string" },
          estRedesignWeightG: { type: "number" },
          metalReusePct: { type: "number" },
          indicativeMakingChargePct: { type: "number" },
          imagePrompt: { type: "string" },
        },
      },
    },
  },
} as const;

export type Concept = z.infer<typeof ConceptSchema>;

/**
 * Valuation policy and API schemas (BUILD_PLAN §7, Slide 2c).
 */
export const ValuationConfigSchema = z.object({
  currency: z.enum(["INR", "USD"]),
  usdPerInrRate: z.number().positive(),
  defaultRate24kInrPerG: z.number().positive(),
  metalDeductionPctCertified: z.number().min(0).max(100),
  metalDeductionPctUncertified: z.number().min(0).max(100),
  exchangeMetalCreditPct: z.number().min(0).max(100),
  cashRangeVariancePct: z.number().min(0).max(50),
  stoneRecoveryPct: z.object({
    naturalCertified: z.number().min(0).max(100),
    labGrown: z.number().min(0).max(100),
    uncertified: z.number().min(0).max(100),
  }),
  indicativeMakingChargePctRange: z.object({
    min: z.number().min(0).max(100),
    max: z.number().min(0).max(100),
    default: z.number().min(0).max(100),
  }),
  note: z.string().optional(),
});

export type ValuationConfig = z.infer<typeof ValuationConfigSchema>;

export const ValuationInputSchema = z.object({
  productId: z.string().min(1),
  rate24kInr: z.number().positive().max(100000),
  currency: z.enum(["INR", "USD"]).default("INR"),
  conditionAdjPct: z.number().min(-25).max(10).default(0),
  stoneValueOverrideInr: z.number().nonnegative().nullable().optional(),
});

export type ValuationInput = z.infer<typeof ValuationInputSchema>;

import type { Concept } from "@/lib/schema";

export interface BackupRedesignAsset {
  concept: Concept;
  imageUrl: string;
}

export const BACKUP_UPLOADED_PHOTO = {
  dataUrl: "/demo/backup/original.webp",
  fileName: "UPLOADED IMAGE.png",
};

export const BACKUP_REDESIGN_CONCEPTS: [
  BackupRedesignAsset,
  BackupRedesignAsset,
  BackupRedesignAsset,
] = [
  {
    imageUrl: "/demo/backup/concept-a.webp",
    concept: {
      id: "A",
      title: "The Linear Marquise",
      styleTag: "Modern Minimalist",
      summary:
        "East-west bezel-set marquise ruby centred on a sleek 18K yellow gold band with 3 flush-set diamonds on each shoulder.",
      highlights: [
        "Reuses the original marquise red stone in a protective full bezel",
        "All 6 round diamonds flush-set evenly (3 per side) for zero snagging",
        "Streamlined comfort-fit band ideal for daily office wear",
      ],
      stonePlan:
        "Reuses the original marquise red gemstone and all 6 round diamonds with zero stone loss.",
      metalPlan:
        "Reuses 94% of original 18K yellow gold reshaped into a clean low-profile band.",
      estRedesignWeightG: 1.85,
      metalReusePct: 94,
      indicativeMakingChargePct: 12,
      imagePrompt:
        "East-west bezel marquise ring with flush-set shoulder diamonds in 18K yellow gold.",
    },
  },
  {
    imageUrl: "/demo/backup/concept-b.webp",
    concept: {
      id: "B",
      title: "The Parallel Horizon",
      styleTag: "Modern Minimalist",
      summary:
        "Architectural split-shank 18K yellow gold band cradling a north-south marquise ruby framed by twin diamond shoulders.",
      highlights: [
        "Vertical marquise orientation elongates the silhouette",
        "Dual parallel gold rails create airy modern geometry",
        "Reuses all 6 diamonds in crisp recessed channel shoulders",
      ],
      stonePlan:
        "Reuses the original marquise red gemstone in a V-tip bezel with all 6 diamonds channel-set along the upper rail.",
      metalPlan:
        "Reuses 92% of original 18K yellow gold formed into a balanced split-shank structure.",
      estRedesignWeightG: 1.92,
      metalReusePct: 92,
      indicativeMakingChargePct: 14,
      imagePrompt:
        "Split-shank architectural 18K yellow gold ring with vertical marquise ruby and channel shoulder diamonds.",
    },
  },
  {
    imageUrl: "/demo/backup/concept-c.webp",
    concept: {
      id: "C",
      title: "The Sculpted Crescent",
      styleTag: "Modern Minimalist",
      summary:
        "Fluid asymmetrical bypass band pairing an angled marquise bezel with a sweeping 6-diamond pavé crescent.",
      highlights: [
        "Organic sweeping wave modernises the original bypass motif",
        "Graduated micro-pavé ribbon holds all 6 original diamonds",
        "Smooth low-profile silhouette built for effortless everyday wear",
      ],
      stonePlan:
        "Reuses the original marquise red gemstone and all 6 round diamonds arranged along one sweeping crest.",
      metalPlan:
        "Reuses 95% of original 18K yellow gold sculpted into a tapered asymmetrical wave.",
      estRedesignWeightG: 1.88,
      metalReusePct: 95,
      indicativeMakingChargePct: 13,
      imagePrompt:
        "Asymmetrical sculpted wave bypass ring in 18K yellow gold with angled marquise ruby and graduated pavé diamonds.",
    },
  },
];

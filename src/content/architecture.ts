export const SLIDE6_ARCHITECTURE = {
  kicker: "CUSTOMIZATION & TECHNICAL ARCHITECTURE",
  title: "How We Built Aurelia Jewel AI",
  subtitle:
    "Server-isolated OpenAI intelligence layered over a deterministic jewellery registry, unit-tested valuation engine, and offline-safe presentation deck.",
  customizations: [
    {
      title: "Curated 10-Product SWA Diamonds Registry",
      detail:
        "Zod-validated schema with read-only data/ ingestion, SHA-256 checksums, weight-vs-carat consistency checks, and lab-report-only verification.",
    },
    {
      title: "AI Lab-Report Extraction + Human Review",
      detail:
        "Structured Outputs pipeline extracts fields from uploaded report files, flags `extractedByAI: true`, and logs every null or conflict in `ingest-report.md`.",
    },
    {
      title: "Jewellery-Specific Stone-Locking Prompt",
      detail:
        "Custom `images.edit` template anchors to the original photo, locks stone count/type/metal, supports charcoal/ivory studio backdrops, and bans logos or floating stones.",
    },
    {
      title: "Deterministic Valuation Policy Engine",
      detail:
        "Pure unit-tested TypeScript functions read editable policy percentages from `registry/config/valuation.json`—AI explains math but never invents figures.",
    },
    {
      title: "Tool-Grounded Responses API Brain",
      detail:
        "6 live function tools (`get_product`, `search_products`, `verify_lab_report`, `compute_valuation`, `propose_redesigns`, `add_note`) stream grounded showroom answers.",
    },
    {
      title: "Zero-Latency Demo Mode & Guardrails",
      detail:
        "Pre-generated `public/demo/` concepts work with Wi-Fi off (`D` key); production routes enforce Zod validation, moderation, rate limits, and passcode gating.",
    },
  ],
  stackStrip: [
    "Next.js App Router",
    "TypeScript",
    "Tailwind CSS",
    "Zod",
    "OpenAI Responses & Images API",
    "Vitest",
    "Vercel",
    "Built with Google Antigravity",
  ],
} as const;

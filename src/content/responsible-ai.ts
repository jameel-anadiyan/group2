export interface RiskGuardrailRow {
  risk: string;
  guardrail: string;
}

export interface BusinessValueMetric {
  id: string;
  target: number;
  decimals: number;
  prefix: string;
  suffix: string;
  finalDisplay: string;
  caption: string;
}

export const SLIDE5_RESPONSIBLE_AI = {
  kicker: "TRUST & VALUE",
  title: "Responsible AI & Business Value",
  leftCard: {
    heading: "Responsible AI & Risk",
    rows: [
      {
        risk: "AI design misstates the stones",
        guardrail: 'Stones locked, every image labelled "AI concept"',
      },
      {
        risk: "Fake or wrong verification",
        guardrail: 'Registry match only, else "Not verified"',
      },
      {
        risk: "AI invents a price",
        guardrail: "Prices calculated in code, AI only explains",
      },
      {
        risk: "Customer data exposed",
        guardrail: "No personal data stored, consent first",
      },
    ] satisfies RiskGuardrailRow[],
  },
  rightCard: {
    heading: "Business Value",
    badge: "Projected · one showroom",
    metrics: [
      {
        id: "consultation",
        target: 10,
        decimals: 0,
        prefix: "",
        suffix: " min",
        finalDisplay: "10 min",
        caption: "consultation, down from 30–45 min",
      },
      {
        id: "conversion",
        target: 5,
        decimals: 0,
        prefix: "1 in ",
        suffix: "",
        finalDisplay: "1 in 5",
        caption: "cash buybacks become redesign orders",
      },
      {
        id: "revenue",
        target: 7.2,
        decimals: 1,
        prefix: "₹",
        suffix: " L / month",
        finalDisplay: "₹7.2 L / month",
        caption: "extra making-charge revenue",
      },
      {
        id: "clarity",
        target: 85,
        decimals: 0,
        prefix: "",
        suffix: "%",
        finalDisplay: "85%",
        caption: "customers understand their price",
      },
    ] satisfies BusinessValueMetric[],
  },
  footerLine: "Final price only after a valuer's physical check.",
  regulatoryReferences: [
    "IT (Intermediary Guidelines and Digital Media Ethics Code) Amendment Rules, 2026 — notified 10 Feb 2026, in force 20 Feb 2026; mandate prominent labelling of synthetically generated content.",
    "DPDP Rules, 2025 — notified Nov 2025; consent manager registration from 13 Nov 2026; core notice and consent duties from 13 May 2027.",
  ],
} as const;

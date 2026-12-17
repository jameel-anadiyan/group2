export interface PrincipleCard {
  title: string;
  built: string;
  evidenceTag: string;
}

export interface RiskRow {
  risk: string;
  likelihood: "Low" | "Medium" | "High";
  impact: "Low" | "Medium" | "High";
  mitigation: string;
  owner: string;
}

export const SLIDE5_RESPONSIBLE_AI = {
  kicker: "GOVERNANCE, PRIVACY & RISK",
  title: "Responsible AI & Risk Management",
  principles: [
    {
      title: "No fabricated verification",
      built:
        'Deterministic registry lookup only; unknown report numbers show "Not verified" with physical check steps.',
      evidenceTag: "Slide 2 · Verify Tab",
    },
    {
      title: "Numbers from code, words from AI",
      built:
        "Valuation math runs in unit-tested TypeScript (`valuation.ts`); the model only explains outputs.",
      evidenceTag: "Slide 2 · Value Tab",
    },
    {
      title: "Human in the loop",
      built:
        "Final quote requires a valuer's physical inspection and sign-off; redesigns are visual concepts only.",
      evidenceTag: "Slide 2 · Sign-off",
    },
    {
      title: "Transparency & labelling",
      built:
        'Every AI image shows "AI-generated design concept" in UI and downloads (aligned with India IT Rules 2026).',
      evidenceTag: "Slide 2 · Redesign",
    },
    {
      title: "Privacy by design",
      built:
        "No faces, no PII stored server-side, notes live in localStorage only; built for DPDP Act 2023 / Rules 2025.",
      evidenceTag: "Slide 2 · Notes",
    },
    {
      title: "Security & abuse control",
      built:
        "Server-only OpenAI key, passcode gate, IP rate limits, input moderation, and prompt-injection framing.",
      evidenceTag: "API Guardrails",
    },
  ] satisfies PrincipleCard[],
  riskRegister: [
    {
      risk: "AI image misrepresents stones or weight",
      likelihood: "Medium",
      impact: "High",
      mitigation:
        'Prompt locks stone count/metal; concept card states stone & weight plan; "concept only" label',
      owner: "Design lead",
    },
    {
      risk: "Customer treats AI concept as a price quote",
      likelihood: "Medium",
      impact: "Medium",
      mitigation: "Indicative making charge shown as a range; valuer sign-off step",
      owner: "Store manager",
    },
    {
      risk: "Wrong verification result",
      likelihood: "Low",
      impact: "High",
      mitigation: "Deterministic registry lookup; zero AI in the verdict; audit trail",
      owner: "Tech lead",
    },
    {
      risk: "Model hallucinates in chat",
      likelihood: "Medium",
      impact: "Medium",
      mitigation: "Tool-grounded answers; explicit refusal to guess; registry citations",
      owner: "Tech lead",
    },
    {
      risk: "Personal data leak",
      likelihood: "Low",
      impact: "High",
      mitigation: "No PII stored server-side; consent notice before photo upload; scrubbed logs",
      owner: "Compliance",
    },
    {
      risk: "Copying another brand's signature design",
      likelihood: "Low",
      impact: "Medium",
      mitigation: "Prompt excludes logos/brand marks; staff review before sharing",
      owner: "Design lead",
    },
    {
      risk: "Over-reliance on one AI vendor",
      likelihood: "Medium",
      impact: "Medium",
      mitigation: "All models configured via env vars; offline-safe Demo Mode",
      owner: "Tech lead",
    },
    {
      risk: "API cost or latency spikes during demo",
      likelihood: "Medium",
      impact: "Low",
      mitigation: "Pre-generated demo asset set; per-IP rate limits; passcode protection",
      owner: "Tech lead",
    },
  ] satisfies RiskRow[],
  aiBoundary: {
    aiDoes: [
      "Generates 3 buildable visual redesign concepts anchored to the original photo",
      "Drafts plain-English summaries of verified records and valuation formulas",
      "Answers showroom questions strictly by calling deterministic registry & valuation tools",
      "Screens free-text notes via moderation before prompts run",
    ],
    peopleDo: [
      "Physically test gold purity, weigh piece, and inspect laser inscriptions on stones",
      "Confirm stone market valuation and approve final buyback / exchange quotes",
      "Verify gemmological reports on the lab's portal before completing transactions",
      "Review AI design concepts for manufacturability before bench jeweller sign-off",
    ],
  },
  regulatoryFootnotes: [
    "IT (Intermediary Guidelines and Digital Media Ethics Code) Amendment Rules, 2026 — notified 10 Feb 2026, in force 20 Feb 2026; mandate prominent labelling of synthetically generated content.",
    "DPDP Rules, 2025 — notified Nov 2025; consent manager registration from 13 Nov 2026; core notice and consent duties from 13 May 2027.",
  ],
} as const;

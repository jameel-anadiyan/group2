export interface SlideNote {
  slideNumber: number;
  pace: string;
  headline: string;
  bullets: string[];
}

export const PRESENTER_NOTES: SlideNote[] = [
  {
    slideNumber: 1,
    pace: "45 seconds",
    headline: "Hook with the customer's first question",
    bullets: [
      "Introduce Group 2 (EMBA 2026) briefly—all 7 members are on screen.",
      "Pivot immediately to the showroom insight: when a customer brings old diamond jewellery in, their first question is 'What can I make from this?'—not 'What is the scrap melt weight?'",
      "Highlight the 3 proof points: 40–60% exchange share, gross-margin squeeze (13.9% → 11.9%), and fear of vague deductions.",
    ],
  },
  {
    slideNumber: 2,
    pace: "3 minutes (Hero)",
    headline: "Walk through Redesign → Verify → Value → Ask AI on P03",
    bullets: [
      "Select P03 (Crimson Halo Diamond Earrings) in the left rail.",
      "Redesign tab (default): pick 'Royal Heritage & Temple Fusion', click chip 'lighter for office wear', click Generate 3 Redesigns. Drag the before/after slider and point out the 'AI-generated design concept' label.",
      "Verify tab: click DEMO-IGI-0003 (green match + audit trail), then click 'Test Unknown Report' (red/amber 'Not verified'—never fabricates a record).",
      "Value tab: inspect the deterministic breakdown, then click 'Apply credit to Concept B' to show net payable.",
      "Ask AI tab: ask 'Why is exchange higher than cash?' and show the grounded tool calls.",
    ],
  },
  {
    slideNumber: 3,
    pace: "60 seconds",
    headline: "Play testimony clip and emphasize the honesty badge",
    bullets: [
      "Click play on the privacy-enhanced lazy-loaded YouTube card (or walk through the transcript quotes if presenting offline).",
      "Call attention to the explicit honesty label ('Dramatised testimony for illustration' unless recorded with a live pilot store)—this connects directly to Slide 5.",
    ],
  },
  {
    slideNumber: 4,
    pace: "45 seconds",
    headline: "Projected one-showroom pilot economics",
    bullets: [
      "State clearly that all figures are projected pilot targets, not claimed historical results.",
      "Highlight consultation time dropping from 30–45 min to ≤ 10 min (~6.9 h/day freed) and converting +1 in 5 cash buybacks into redesign orders (~₹7.2 lakh/month illustrative making-charge lift).",
      "Toggle 'Assumptions' if a judge asks about the underlying math (15 consultations/day, 30% buyback share, 20 g 22K average order, 12% making charge).",
    ],
  },
  {
    slideNumber: 5,
    pace: "45 seconds",
    headline: "Tie every guardrail directly to business trust and value",
    bullets: [
      "Left card — Responsible AI & Risk: stones locked & every image labelled 'AI concept'; deterministic registry verification only (unknown numbers show 'Not verified'); valuation math runs in unit-tested code while AI only explains; zero personal data stored server-side and consent first.",
      "Right card — Projected one-showroom business value: 10 min consultation (down from 30–45 min), 1 in 5 cash buybacks converted to redesign orders, ₹7.2 L / month extra making-charge revenue, 85% price clarity. Always emphasize final price requires a valuer's physical check.",
      "Regulatory references: IT (Intermediary Guidelines and Digital Media Ethics Code) Amendment Rules, 2026 (notified 10 Feb 2026, in force 20 Feb 2026 — prominent labelling of synthetically generated content); DPDP Rules, 2025 (notified Nov 2025; consent manager registration from 13 Nov 2026; core notice and consent duties from 13 May 2027).",
    ],
  },
  {
    slideNumber: 6,
    pace: "30 seconds",
    headline: "Close on architecture & customization depth",
    bullets: [
      "Trace the SVG architecture: Next.js App Router API routes keep OpenAI keys server-side with Zod validation, moderation, rate limits, and passcode gating.",
      "Emphasize our customizations: 10-product SWA Diamonds registry, stone-locking image prompt template, pure deterministic valuation engine, Responses API function tools, and offline-safe Demo Mode.",
    ],
  },
];

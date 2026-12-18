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
    headline: "Projected 6-month Bengaluru store pilot economics",
    bullets: [
      "State clearly that all figures are projected 6-month pilot targets for the Bengaluru store, not claimed historical results.",
      "Highlight consultation time dropping from 37.5 min to 10 min by Month 6 (6.9 h/day freed) and converting 1 in 5 cash buybacks into ~106 extra redesign orders (~₹32.8 lakh extra making-charge revenue over 6 months).",
      "Click 'View 5 profiles' to illustrate target segments and toggle 'Assumptions' for the 40%→100% staff adoption ramp.",
    ],
  },
  {
    slideNumber: 5,
    pace: "45 seconds",
    headline: "Tie every guardrail directly to business trust and value",
    bullets: [
      "Left card — Responsible AI & Risk: stones locked & every image labelled 'AI concept'; deterministic registry verification only (unknown numbers show 'Not verified'); valuation math runs in unit-tested code while AI only explains; zero personal data stored server-side and consent first.",
      "Right card — Projected Bengaluru store 6-month business value: 10 min consultation by Month 6 (down from 37.5 min), 1 in 5 cash buybacks switched to redesign, ~106 extra redesign orders over 6 months, ~₹32.8 L extra making-charge revenue over 6 months (₹7.2 L/mo by M6). Always emphasize final price requires a valuer's physical check.",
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

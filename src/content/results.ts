export interface ResultKpi {
  id: string;
  label: string;
  before: string;
  after: string;
  highlight?: boolean;
}

export const SLIDE4_RESULTS = {
  kicker: "PROJECTED PILOT TARGETS",
  title: "Projected impact for one showroom (pilot targets)",
  badge: "Projected · Illustrative Model",
  kpis: [
    {
      id: "consultation-time",
      label: "Consultation time (verify + value + redesign)",
      before: "30–45 min",
      after: "≤ 10 min incl. physical checks",
      highlight: true,
    },
    {
      id: "staff-time",
      label: "Staff time freed",
      before: "Baseline",
      after: "~6.9 h/day (~0.86 FTE)",
    },
    {
      id: "buyback-conversion",
      label: "Cash buybacks converted to redesign orders",
      before: "Baseline",
      after: "+1 in 5 enquiries",
      highlight: true,
    },
    {
      id: "extra-orders",
      label: "Extra redesign orders",
      before: "—",
      after: "~23 / month",
    },
    {
      id: "revenue-lift",
      label: "Extra making-charge revenue",
      before: "—",
      after: "~₹7.2 lakh / month (illustrative)",
      highlight: true,
    },
    {
      id: "price-clarity",
      label: '"I understood how my price was calculated"',
      before: "Baseline survey",
      after: "≥ 85% agree",
    },
  ] satisfies ResultKpi[],
  chartConsultation: [
    { stage: "Before (Manual)", minutes: 38 },
    { stage: "After (Projected)", minutes: 10 },
  ],
  chartConversion: [
    { stage: "Before (Baseline)", ratePct: 18 },
    { stage: "After (Projected)", ratePct: 38 },
  ],
  assumptions: [
    { parameter: "Daily exchange / redesign consultations", value: "15 consultations / day" },
    { parameter: "Baseline cash buyback enquiry share", value: "30% of consultations" },
    { parameter: "Average redesign order weight", value: "20 g (22K equivalent reference)" },
    { parameter: "Indicative making charge applied", value: "12% making charge" },
    { parameter: "Operating days per month", value: "26 showroom days" },
    { parameter: "Conversion uplift target", value: "+1 in 5 cash buybacks converted" },
  ],
  measurementPlan: {
    title: "How we will measure it",
    summary:
      "3-month controlled showroom pilot: 4-week pre-go-live baseline on consultation duration, cash-vs-redesign ratio, and post-visit customer price-clarity survey, compared against Weeks 5–12 with Aurelia Jewel AI enabled.",
  },
} as const;

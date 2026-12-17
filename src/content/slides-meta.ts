export interface SlideMeta {
  number: number;
  id: string;
  kicker: string;
  title: string;
  shortTitle: string;
  duration: string;
}

export const SLIDES_META: SlideMeta[] = [
  {
    number: 1,
    id: "team-problem",
    kicker: "GROUP 2 · TEAM & PROBLEM",
    title: "Aurelia Verify",
    shortTitle: "Team & Problem",
    duration: "45 s",
  },
  {
    number: 2,
    id: "live-prototype",
    kicker: "LIVE PROTOTYPE · 10 STUDIED PIECES",
    title: "Redesign, Verify & Value Studio",
    shortTitle: "Live Prototype",
    duration: "3 min",
  },
  {
    number: 3,
    id: "testimony",
    kicker: "IMPLEMENTATION PERSPECTIVE",
    title: "Showroom Testimony",
    shortTitle: "Testimony",
    duration: "60 s",
  },
  {
    number: 4,
    id: "results",
    kicker: "PROJECTED IMPACT · ONE SHOWROOM",
    title: "Expected Results",
    shortTitle: "Projected Impact",
    duration: "45 s",
  },
  {
    number: 5,
    id: "responsible-ai",
    kicker: "GOVERNANCE & TRUST",
    title: "Responsible AI & Risk Management",
    shortTitle: "Responsible AI",
    duration: "45 s",
  },
  {
    number: 6,
    id: "architecture",
    kicker: "TECHNICAL CUSTOMIZATION",
    title: "How We Built Aurelia Verify",
    shortTitle: "Architecture",
    duration: "30 s",
  },
];

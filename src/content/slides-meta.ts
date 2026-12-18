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
    title: "Aurelia Jewel AI",
    shortTitle: "Team & Problem",
    duration: "45 s",
  },
  {
    number: 2,
    id: "live-prototype",
    kicker: "AURELIA JEWEL AI · DEVELOPED BY AIB GROUP 2",
    title: "Redesign, Verify & Value Studio",
    shortTitle: "Live Prototype",
    duration: "3 min",
  },
  {
    number: 3,
    id: "testimony",
    kicker: "TESTIMONIAL VIDEO",
    title: "SWA Diamonds Testimonial Video",
    shortTitle: "Testimonial Video",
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
    title: "How We Built Aurelia Jewel AI",
    shortTitle: "Architecture",
    duration: "30 s",
  },
];

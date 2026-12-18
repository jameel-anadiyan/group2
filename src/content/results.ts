export interface ResultKpi {
  id: string;
  label: string;
  value: string;
  sublabel: string;
  highlight?: boolean;
}

export interface TargetProfile {
  id: number;
  gender: "Female" | "Male";
  age: string;
  location: string;
  intent: "Redesign" | "New design";
  example: string;
}

export interface PilotMonthRow {
  month: string;
  monthLabel: string;
  staffAdoptionPct: number;
  consultationMin: number;
  buybackSwitchPct: number;
  extraOrders: number;
  extraRevenueLakh: number;
}

export const SLIDE4_RESULTS = {
  kicker: "PROJECTED PILOT TARGETS · BENGALURU STORE",
  title: "Projected impact for Bengaluru store (pilot targets)",
  badge: "Projected · Illustrative Model",
  kpis: [
    {
      id: "consultation-time",
      label: "Consultation time",
      value: "10 min by Month 6",
      sublabel: "from 37.5 min",
      highlight: true,
    },
    {
      id: "staff-time",
      label: "Staff time freed",
      value: "6.9 h/day by Month 6",
      sublabel: "~0.86 FTE capacity",
    },
    {
      id: "buyback-conversion",
      label: "Cash buybacks switched to redesign",
      value: "1 in 5 by Month 6",
      sublabel: "20% switch rate",
      highlight: true,
    },
    {
      id: "extra-orders",
      label: "Extra redesign orders",
      value: "~106 over 6 months",
      sublabel: "23 / month by M6",
    },
    {
      id: "revenue-lift",
      label: "Extra making-charge revenue",
      value: "~₹32.8 lakh over 6 months",
      sublabel: "₹7.2 L / month by M6",
      highlight: true,
    },
  ] satisfies ResultKpi[],
  targetSegment: {
    label: "TARGET SEGMENT · ILLUSTRATIVE",
    headline: "Women 25–55 with inherited or old jewellery",
    subline:
      "Kerala, South Indian cities and UAE (NRI) · Redesign first, new design second",
    buttonLabel: "View 5 profiles",
    profiles: [
      {
        id: 1,
        gender: "Female",
        age: "28–35",
        location: "Kochi, Kerala",
        intent: "Redesign",
        example: "Mother's floral earrings → daily-wear pendant (P04)",
      },
      {
        id: 2,
        gender: "Female",
        age: "45–55",
        location: "Thrissur, Kerala",
        intent: "Redesign",
        example: "Heavy old bangle → lighter modular set (P08)",
      },
      {
        id: 3,
        gender: "Male",
        age: "30–40",
        location: "Dubai, UAE (NRI)",
        intent: "New design",
        example: "Anniversary pendant for his wife (P05)",
      },
      {
        id: 4,
        gender: "Female",
        age: "24–30",
        location: "Bengaluru, Karnataka",
        intent: "New design",
        example: "Custom engagement ring (P01)",
      },
      {
        id: 5,
        gender: "Female",
        age: "35–45",
        location: "Coimbatore, Tamil Nadu",
        intent: "Redesign",
        example: "Outdated necklace → contemporary petal design (P10)",
      },
    ] satisfies TargetProfile[],
    variableDefinitions: [
      {
        term: "Gender",
        definition: "the buyer at the counter (female / male)",
      },
      {
        term: "Age",
        definition: "age band of the buyer",
      },
      {
        term: "Location",
        definition: "city and state or country of the store visited",
      },
      {
        term: "Intent",
        definition:
          "Redesign = remake a piece the customer already owns; New design = a custom piece from scratch, paid partly with exchange credit",
      },
    ],
  },
  pilotRamp: [
    {
      month: "M0",
      monthLabel: "M0 (baseline)",
      staffAdoptionPct: 0,
      consultationMin: 37.5,
      buybackSwitchPct: 0,
      extraOrders: 0,
      extraRevenueLakh: 0,
    },
    {
      month: "M1",
      monthLabel: "M1",
      staffAdoptionPct: 40,
      consultationMin: 26.5,
      buybackSwitchPct: 8,
      extraOrders: 9,
      extraRevenueLakh: 2.9,
    },
    {
      month: "M2",
      monthLabel: "M2",
      staffAdoptionPct: 60,
      consultationMin: 21.0,
      buybackSwitchPct: 12,
      extraOrders: 14,
      extraRevenueLakh: 4.3,
    },
    {
      month: "M3",
      monthLabel: "M3",
      staffAdoptionPct: 75,
      consultationMin: 16.9,
      buybackSwitchPct: 15,
      extraOrders: 18,
      extraRevenueLakh: 5.4,
    },
    {
      month: "M4",
      monthLabel: "M4",
      staffAdoptionPct: 85,
      consultationMin: 14.1,
      buybackSwitchPct: 17,
      extraOrders: 20,
      extraRevenueLakh: 6.1,
    },
    {
      month: "M5",
      monthLabel: "M5",
      staffAdoptionPct: 95,
      consultationMin: 11.4,
      buybackSwitchPct: 19,
      extraOrders: 22,
      extraRevenueLakh: 6.8,
    },
    {
      month: "M6",
      monthLabel: "M6",
      staffAdoptionPct: 100,
      consultationMin: 10.0,
      buybackSwitchPct: 20,
      extraOrders: 23,
      extraRevenueLakh: 7.2,
    },
  ] satisfies PilotMonthRow[],
  chartsSubtitle:
    "Projected ramp-up · staff adoption 40% → 100% over 6 months",
  assumptions: [
    {
      parameter: "Staff adoption ramp (Months 1–6)",
      value:
        "Staff adoption ramps 40%, 60%, 75%, 85%, 95%, 100% over Months 1–6; time saved, conversions and revenue scale with adoption.",
    },
    {
      parameter: "Daily exchange / redesign consultations",
      value: "15 consultations / day",
    },
    {
      parameter: "Baseline cash buyback enquiry share",
      value: "30% of consultations",
    },
    {
      parameter: "Average redesign order weight",
      value: "20 g (22K equivalent reference)",
    },
    {
      parameter: "Indicative making charge applied",
      value: "12% making charge",
    },
    {
      parameter: "Operating days per month",
      value: "26 showroom days",
    },
  ],
  measurementPlan: {
    title: "How we will measure it",
    summary:
      "6-month Bengaluru store pilot. A 4-week baseline before go-live, then monthly tracking of consultation time, cash-vs-redesign ratio and redesign revenue.",
  },
} as const;

export interface TeamMember {
  initials: string;
  name: string;
  rollNumber: string;
}

export interface ProofChip {
  id: string;
  stat: string;
  detail: string;
  sourceLabel: string;
  sourceUrl: string;
}

export const SLIDE1_CONTENT = {
  kicker: "GROUP 2 · TEAM MEMBERS",
  title: "Aurelia Jewel AI",
  representedLine: "Represented on Behalf of SWA Diamonds",
  subtitle:
    "AI-Powered Jewellery Redesign, Lab-Report Verification & Resale Valuation",
  footerLeft: "EMBA 2026 · Enterprise Jewellery AI Prototype",
  footerRight: "7 Members",
  problemKicker: "THE RETAILER PROBLEM",
  problemQuote:
    "Jewellery retailers have no fast, visual way to show customers what their old jewellery could become. So most old-gold enquiries end as low-margin cash buybacks instead of high-value redesign orders. Behind this sits a second gap: no consistent, explainable way to verify and value the existing piece. That slows service and weakens the trust every redesign sale depends on.",
  teamMembers: [
    { initials: "AN", name: "Akash Kumar Nayak", rollNumber: "emba26004" },
    { initials: "AK", name: "Ayushi Khatod", rollNumber: "emba26010" },
    { initials: "GA", name: "Gnanasingh Arputhadas D", rollNumber: "emba26021" },
    { initials: "MJ", name: "Mohamed Jameel Anadiyan", rollNumber: "emba26034" },
    { initials: "RR", name: "Ravi Rathour", rollNumber: "emba26048" },
    { initials: "SK", name: "Sandeep Kumar", rollNumber: "emba26052" },
    { initials: "VR", name: "Varun Raj", rollNumber: "emba26067" },
  ] satisfies TeamMember[],
  proofChips: [
    {
      id: "exchange-share",
      stat: "40–60% of sales",
      detail:
        "Old-gold exchange share at many Indian retailers during the 2026 festive season (World Gold Council)",
      sourceLabel: "Business Today",
      sourceUrl:
        "https://www.businesstoday.in/personal-finance/story/old-gold-accounts-for-up-to-60-of-jewellery-sales-should-you-exchange-or-sell-your-jewellery-568841-2026-11-21",
    },
    {
      id: "margin-squeeze",
      stat: "13.9% → 11.9%",
      detail:
        "Exchange-heavy quarters compress retailer gross margin (e.g., Kalyan Jewellers reported margin shift)",
      sourceLabel: "Upstox",
      sourceUrl:
        "https://upstox.com/news/upstox-originals/latest-updates/jewellers-are-selling-more-even-though-indians-are-buying-less-jewellery/article-201132/",
    },
    {
      id: "deduction-fear",
      stat: "Trust barrier",
      detail:
        "Customer fear of vague deductions and opaque valuation remains a major barrier to jewellery exchange",
      sourceLabel: "Free Press Journal",
      sourceUrl:
        "https://www.freepressjournal.in/latest-news/how-does-the-old-gold-exchange-work-in-india-a-complete-guide",
    },
  ] satisfies ProofChip[],
} as const;

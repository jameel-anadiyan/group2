# Aurelia Verify — Data Ingestion Report

- **Generated at:** 2026-12-16T13:58:13.156Z
- **Source directory:** `data/` (read-only; SWA Diamonds 10-product study set)
- **Registry output:** `registry/products.json`
- **Products ingested:** 10
- **Photo credit:** Product photography © SWA Diamonds, used with permission

## Executive Summary — Items Requiring Team Review

- **Demo lab report numbers:** 10 / 10 products still use `DEMO-IGI-XXXX` placeholders (`isDemoNumber: true`). Replace with real report numbers when certificates arrive.
- **Lab report files (`data/lab-reports/`):** 10 / 10 PDF/image files not supplied yet.
- **Association details (BUILD_PLAN Q1):** 10 / 10 products have `association.name = null`.
- **Stone valuations & making charge % (BUILD_PLAN Q2):** 10 / 10 products have `pricing.stoneValueInr = null` and `pricing.makingChargePct = null`.
- **AI-extracted fields:** None (0 lab report files present to extract).
- **Sheet vs. lab-report conflicts:** 0
- **HUID policy check:** Confirmed zero HUID fields or references exist in `registry/products.json`.

## Product Inventory & Weight Consistency

| ID | Name | Category | Metal | Net Gold (g) | Gross (g) | Stones | Total Ct | Weight Math | Report # | Demo? | Retail (₹) | Photo (WebP) |
| --- | --- | --- | --- | ---: | ---: | --- | ---: | --- | --- | --- | ---: | --- |
| P01 | Halo Frame Diamond Ring | ring | 18K yellow | 0.436 | 0.44 | 10 diamond | 0.02 | OK | `DEMO-IGI-0001` | Yes | ₹11,600 | 1000×1000 (21 KB, +2 extra) |
| P02 | Lumiere Solitaire Diamond Ring | ring | 18K yellow | 0.498 | 0.50 | 4 diamond | 0.01 | OK | `DEMO-IGI-0002` | Yes | ₹13,900 | 1000×1000 (18 KB, +2 extra) |
| P03 | Crimson Halo Diamond Earrings | earrings | 18K yellow | 1.610 | 1.69 | 20 diamond + 2 red | 0.40 | OK | `DEMO-IGI-0003` | Yes | ₹44,200 | 1000×1000 (61 KB, +2 extra) |
| P04 | Florelle Bloom Diamond Earrings | earrings | 18K yellow | 1.368 | 1.40 | 42 diamond | 0.16 | OK | `DEMO-IGI-0004` | Yes | ₹43,600 | 1000×1000 (71 KB, +2 extra) |
| P05 | Celestial Lotus Diamond Pendant | pendant | 18K yellow | 0.948 | 0.97 | 22 diamond | 0.11 | OK | `DEMO-IGI-0005` | Yes | ₹33,700 | 1000×1000 (39 KB, +2 extra) |
| P06 | Nested Hexagon Two-Tone Diamond Pendant | pendant | 18K two-tone | 0.650 | 0.67 | 26 diamond | 0.10 | OK | `DEMO-IGI-0006` | Yes | ₹24,700 | 1000×1000 (36 KB, +2 extra) |
| P07 | Zyra Ruby Accent Diamond Bangle | bangle | 18K yellow | 2.488 | 2.55 | 40 diamond + 1 ruby | 0.31 | OK | `DEMO-IGI-0007` | Yes | ₹67,500 | 1000×1000 (21 KB, +2 extra) |
| P08 | Orlina Halo Diamond Bangle | bangle | 18K yellow | 2.374 | 2.39 | 21 diamond | 0.08 | OK | `DEMO-IGI-0008` | Yes | ₹54,000 | 1000×1000 (18 KB, +2 extra) |
| P09 | Mirelle Halo Diamond Bracelet | bracelet | 18K yellow | 2.320 | 2.34 | 24 diamond | 0.10 | OK | `DEMO-IGI-0009` | Yes | ₹58,200 | 1000×1000 (38 KB, +2 extra) |
| P10 | Seraphine Petal Diamond Necklace | necklace | 18K yellow | 3.722 | 3.75 | 28 diamond | 0.14 | OK | `DEMO-IGI-0010` | Yes | ₹90,700 | 1000×1000 (35 KB, +2 extra) |

## Missing (`null`) Fields Per Product

Per `AGENTS.md`, no missing facts were invented; every field below remains `null` until supplied or extracted from a lab report:

### P01 — Halo Frame Diamond Ring
- **Missing / pending (9):** `labReport.issueDate`, `labReport.publicCheckUrl`, `labReport.file (missing PDF/image)`, `association.name`, `association.memberOrRefId`, `pricing.makingChargePct`, `pricing.stoneValueInr`, `stones[0](diamond).shape`, `stones[0](diamond).cut`

### P02 — Lumiere Solitaire Diamond Ring
- **Missing / pending (10):** `labReport.issueDate`, `labReport.publicCheckUrl`, `labReport.file (missing PDF/image)`, `association.name`, `association.memberOrRefId`, `pricing.makingChargePct`, `pricing.stoneValueInr`, `stones[0](diamond).shape`, `stones[0](diamond).cut`, `stones[0](diamond).setting`
- **Data note:** Product title says Solitaire while SWA spec table lists 4 diamonds (0.01 ct total); preserved faithfully as listed.

### P03 — Crimson Halo Diamond Earrings
- **Missing / pending (13):** `labReport.issueDate`, `labReport.publicCheckUrl`, `labReport.file (missing PDF/image)`, `association.name`, `association.memberOrRefId`, `pricing.makingChargePct`, `pricing.stoneValueInr`, `stones[0](diamond).shape`, `stones[0](diamond).cut`, `stones[1](red).natural`, `stones[1](red).clarity`, `stones[1](red).cut`, `stones[1](red).setting`
- **Data note:** Secondary stone listed as `red gemstone (name not stated on page)` — confirm exact species from the lab report.

### P04 — Florelle Bloom Diamond Earrings
- **Missing / pending (10):** `labReport.issueDate`, `labReport.publicCheckUrl`, `labReport.file (missing PDF/image)`, `association.name`, `association.memberOrRefId`, `pricing.makingChargePct`, `pricing.stoneValueInr`, `stones[0](diamond).shape`, `stones[0](diamond).cut`, `stones[0](diamond).setting`

### P05 — Celestial Lotus Diamond Pendant
- **Missing / pending (10):** `labReport.issueDate`, `labReport.publicCheckUrl`, `labReport.file (missing PDF/image)`, `association.name`, `association.memberOrRefId`, `pricing.makingChargePct`, `pricing.stoneValueInr`, `stones[0](diamond).shape`, `stones[0](diamond).cut`, `stones[0](diamond).setting`

### P06 — Nested Hexagon Two-Tone Diamond Pendant
- **Missing / pending (10):** `labReport.issueDate`, `labReport.publicCheckUrl`, `labReport.file (missing PDF/image)`, `association.name`, `association.memberOrRefId`, `pricing.makingChargePct`, `pricing.stoneValueInr`, `stones[0](diamond).shape`, `stones[0](diamond).cut`, `stones[0](diamond).setting`

### P07 — Zyra Ruby Accent Diamond Bangle
- **Missing / pending (16):** `labReport.issueDate`, `labReport.publicCheckUrl`, `labReport.file (missing PDF/image)`, `association.name`, `association.memberOrRefId`, `pricing.makingChargePct`, `pricing.stoneValueInr`, `stones[0](diamond).shape`, `stones[0](diamond).cut`, `stones[0](diamond).setting`, `stones[1](ruby).natural`, `stones[1](ruby).shape`, `stones[1](ruby).colour`, `stones[1](ruby).clarity`, `stones[1](ruby).cut`, `stones[1](ruby).setting`
- **Data note:** Accent stone labelled `ruby (per product title; name not stated in spec list)` — confirm from lab report.

### P08 — Orlina Halo Diamond Bangle
- **Missing / pending (9):** `labReport.issueDate`, `labReport.publicCheckUrl`, `labReport.file (missing PDF/image)`, `association.name`, `association.memberOrRefId`, `pricing.makingChargePct`, `pricing.stoneValueInr`, `stones[0](diamond).shape`, `stones[0](diamond).cut`

### P09 — Mirelle Halo Diamond Bracelet
- **Missing / pending (9):** `labReport.issueDate`, `labReport.publicCheckUrl`, `labReport.file (missing PDF/image)`, `association.name`, `association.memberOrRefId`, `pricing.makingChargePct`, `pricing.stoneValueInr`, `stones[0](diamond).shape`, `stones[0](diamond).cut`

### P10 — Seraphine Petal Diamond Necklace
- **Missing / pending (10):** `labReport.issueDate`, `labReport.publicCheckUrl`, `labReport.file (missing PDF/image)`, `association.name`, `association.memberOrRefId`, `pricing.makingChargePct`, `pricing.stoneValueInr`, `stones[0](diamond).shape`, `stones[0](diamond).cut`, `stones[0](diamond).setting`

## Next Steps for Team Review

1. Confirm whether to proceed to Phase 2–4 using the `DEMO-IGI-0001`..`DEMO-IGI-0010` demo report numbers (clearly labelled "Demo record" on the Verify card) until real IGI PDFs are placed in `data/lab-reports/`.
2. Provide `association.name` & `memberOrRefId` (BUILD_PLAN Q1) and any `stoneValueInr` values (Q2), or leave stone values for live valuer entry in the Value tab.
3. When real lab reports (`P01.pdf`..`P10.pdf` or images) are added to `data/lab-reports/`, re-run `npm run ingest && npm run validate`.

# data/ — 10 studied products (SWA Diamonds)

Ten natural-diamond-studded pieces in 18K gold, taken from the public product pages of **SWA Diamonds**
(swadiamonds.com) on **16 Dec 2026**. One or two per category so the redesign studio has varied pieces to work with.

| ID | Product | Category | SKU | Net gold (g) | Diamonds | Other stone | Retail (₹) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P01 | Halo Frame Diamond Ring | Ring | SW25019 | 0.436 | 10 · 0.02 ct | — | 11,600 |
| P02 | Lumiere Solitaire Diamond Ring | Ring | 28759 | 0.498 | 4 · 0.01 ct | — | 13,900 |
| P03 | Crimson Halo Diamond Earrings | Earrings | 28556ER | 1.610 | 20 · 0.09 ct | 2 red (pear) · 0.31 ct | 44,200 |
| P04 | Florelle Bloom Diamond Earrings | Earrings | SW29437 | 1.368 | 42 · 0.16 ct | — | 43,600 |
| P05 | Celestial Lotus Diamond Pendant | Pendant | 27505 | 0.948 | 22 · 0.11 ct | — | 33,700 |
| P06 | Nested Hexagon Two-Tone Diamond Pendant | Pendant | 27696 | 0.650 | 26 · 0.10 ct | — | 24,700 |
| P07 | Zyra Ruby Accent Diamond Bangle | Bangle | SW25245 | 2.488 | 40 · 0.15 ct | 1 ruby · 0.16 ct | 67,500 |
| P08 | Orlina Halo Diamond Bangle | Bangle | SW25240 | 2.374 | 21 · 0.08 ct | — | 54,000 |
| P09 | Mirelle Halo Diamond Bracelet | Bracelet | SW25413 | 2.320 | 24 · 0.10 ct | — | 58,200 |
| P10 | Seraphine Petal Diamond Necklace | Necklace | SW29459 | 3.722 | 28 · 0.14 ct | — | 90,700 |

All diamonds are listed as **VVS clarity, E–F colour**. Every product page lists *BIS Hallmark (gold), IGI Certification
(diamonds), GIA Certification (solitaire)*. Gross weight minus gold weight matches the listed carats for all 10 pieces
(1 ct = 0.2 g), so the weights are internally consistent.

## Files

| File | What it is |
| --- | --- |
| `products.json` | The 10 products in the BUILD_PLAN §4.1 schema, plus `source` (SKU, URL, date) for each |
| `products.csv` | Same data, one row per product, for Excel or Google Sheets |
| `image-sources.json` | 3 photo URLs per product on SWA's site (first one = the "original" for redesigns) |
| `lab-reports/` | Put each product's lab report here as `P01.pdf` … `P10.pdf` |

Helper scripts (copy to the repo's `scripts/` folder):

| Script | What it does |
| --- | --- |
| `node scripts/check-data.mjs` | Checks 10 products, unique report numbers, required fields, weight-vs-carat match; lists what is still missing |
| `node scripts/fetch-product-images.mjs --i-have-permission` | Downloads the photos (2048 px) to `public/products/<id>/original.jpg`, `extra-1.jpg`, `extra-2.jpg` |

## What the team must fill in before the demo

1. **Lab report numbers.** The product pages say the diamonds are IGI-certified but do not publish report numbers.
   Every `reportNumber` is a placeholder (`DEMO-IGI-0001` … `DEMO-IGI-0010`) with `isDemoNumber: true`.
   Replace them with the numbers from the lab reports you hold, add the PDFs to `lab-reports/`, and set
   `isDemoNumber` to `false`. Until then, the Verify card must show "Demo record".
2. **Association** (`association.name`, `memberOrRefId`) — BUILD_PLAN open question Q1.
3. **Stone values** (`pricing.stoneValueInr`) and **making charge %** — not published on the pages.
4. **Image permission.** The photos are SWA Diamonds' copyright. Get permission (for example through your association)
   before downloading them and before sending them to the OpenAI image model for redesigns, and show the credit
   *"Product photography © SWA Diamonds, used with permission"* on Slide 2.

## Notes on the data

- No HUID is stored, by design.
- P03's red stones: the spec list leaves the stone name blank; the description says "pear-shaped red centrepiece",
  so the type is recorded as *red gemstone (name not stated)*. Confirm from the lab report.
- P07's accent stone is recorded as ruby from the product title; the spec list leaves the name blank.
- P02 is called "Solitaire" but its page lists 4 diamonds totalling 0.01 ct.
- `shape` and `cut` are `null` where the pages don't state them; the ingest step must not guess them.
- Prices are the listed retail prices on 16 Dec 2026 and will change with the gold rate.
- Several pieces show "Out of stock" on the site (see `source.availabilityOnPage`); this doesn't affect the demo.

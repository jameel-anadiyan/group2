# Aurelia Verify — Build Plan (for Google Antigravity)

**Group 2 · EMBA 2026** · Plan date: 16 Dec 2026

This file is the single source of truth for building the Aurelia Verify presentation web app in Antigravity.
The agent should read `AGENTS.md` (rules) and this file (what to build, in what order) before writing code.

---

## 0. What we are building (one paragraph)

A **web app that is itself the presentation**. Each "page" is a full-screen slide you move through with the arrow keys.
Slide 2 is the **live prototype**: pick one of our 10 studied, stone-studded products, generate **3 photorealistic
redesigns from the product's own photo** (the priority feature), verify its **laboratory report** (no HUID),
see a transparent **resale / exchange valuation**, and ask the **AI assistant (OpenAI API = the "brain")** anything
about the piece. The other slides cover the team and problem, a YouTube testimony video, expected results, responsible AI,
and how we built it.

### Priority order (from the team)
1. **Redesign** — the hero feature. It must look stunning.
2. **Verification** — by laboratory report number, against our own registry of 10 products.
3. Valuation, assistant, notes — supporting features.

### Data reality (from the team)
- We only have data for **studied products that are stone-studded** (e.g. diamond rings, pendants, earrings).
- These products have **laboratory reports** (e.g. IGI / GIA / SGL style reports). They **do not have HUID**.
- We have an **association** that backs the data (see open question Q1 at the end).
- The team will place **10 products** in the repo's `data/` folder.

---

## 1. Evaluation rubric → where each mark is earned

| Criterion (marks) | Where the app earns it |
| --- | --- |
| Problem definition and business value (5) | Slide 1 problem statement; Slide 4 expected results with KPIs and ₹ impact |
| Customization and technical implementation (7) | Slide 2 live prototype (redesign from original photo, lab-report registry, deterministic valuation, tool-using assistant); Slide 6 architecture and customization |
| Responsible AI and risk management (4) | Slide 5 principles, risk register, guardrails visible in the prototype (AI labels, "not verified" states, human sign-off) |
| Presentation and documentation (4) | The app *is* the deck: polished design, keyboard navigation, presenter notes, README, this plan |

---

## 2. Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js (latest stable, App Router) + TypeScript | Server routes keep the OpenAI key secret; one deploy |
| Styling | Tailwind CSS + CSS variables for design tokens | Fast, consistent luxury theme |
| Motion | Framer Motion | Slide transitions, image reveals |
| Validation | Zod | One schema for product data, API inputs and AI outputs |
| AI "brain" | OpenAI **Responses API** via the official `openai` Node SDK | Function calling + structured outputs |
| Images | OpenAI **Images Edit** endpoint (`images.edit`) | Redesign starts from the original product photo |
| Charts | Recharts (or hand-drawn SVG) | Slide 4 results |
| Hosting | Vercel | Env vars, HTTPS, quick redeploys |

### Models (all set in `.env`, never hard-coded)

| Purpose | Env var | Default | Notes |
| --- | --- | --- | --- |
| Brain: chat, design briefs, explanations, lab-report extraction | `OPENAI_MODEL_BRAIN` | `gpt-6.2-sol` | OpenAI's balanced model for everyday work and agents |
| Heavy reasoning (optional) | `OPENAI_MODEL_HEAVY` | `gpt-6.3-astra` | Current flagship; use only if Sol is not good enough |
| Redesign images (final) | `OPENAI_IMAGE_MODEL` | `gpt-image-2.6-sunburst` | Detail tier, more precise edits |
| Redesign images (fast drafts) | `OPENAI_IMAGE_MODEL_FAST` | `gpt-image-2.6-flare` | Speed tier for iteration |
| Moderation of free text | `OPENAI_MODEL_MODERATION` | `omni-moderation-latest` | Screens staff/customer notes before they reach prompts |

> **Important API notes (checked 16 Dec 2026):**
> - Do **not** send `input_fidelity` to the 2.6 image models — OpenAI's prompting guide says to omit it on edits.
> - Older models are being retired (older GPT-5 / o3 snapshots were removed on 11 Dec 2026; `gpt-image-1` is shut down).
>   The original prototype guide mentions `gpt-4o-mini`: **do not use it** — read the model from env.
> - Image edit sizes: `1024x1024`, `1536x1024`, `1024x1536` or `auto`. Quality: `low` → `max`. Formats: `png`, `jpeg`, `webp`.
> - Up to 16 reference images can be sent to one edit call.

---

## 3. Repository layout

```
aurelia-verify/
├─ AGENTS.md                    # always-on rules for Antigravity (provided)
├─ BUILD_PLAN.md                # this file
├─ README.md                    # how to run, demo script, credits
├─ .env.example
├─ data/                        # TEAM PROVIDES — 10 products (read-only for the agent)
│  └─ (raw files as supplied: photos, lab report PDFs/images, sheets)
├─ registry/
│  ├─ products.json             # GENERATED: normalised, validated registry of the 10 products
│  ├─ ingest-report.md          # GENERATED: what was found, what is missing, what needs human review
│  └─ config/
│     ├─ valuation.json         # deduction %, stone recovery %, default 24K rate (team-editable)
│     └─ design-directions.json # redesign style presets
├─ public/
│  ├─ products/<id>/original.webp   # optimised copies of product photos
│  ├─ demo/<id>/<direction>/{a,b,c}.webp  # PRE-GENERATED redesigns for offline-safe demo
│  └─ team/                     # optional member photos
├─ scripts/
│  ├─ ingest.ts                 # data/ → registry/products.json (+ AI extraction from lab reports)
│  ├─ validate.ts               # zod-validate registry, fail loudly
│  └─ pregenerate.ts            # builds the demo redesign set
├─ src/
│  ├─ app/
│  │  ├─ page.tsx               # the deck
│  │  ├─ api/verify/route.ts
│  │  ├─ api/valuation/route.ts
│  │  ├─ api/redesign/brief/route.ts
│  │  ├─ api/redesign/image/route.ts
│  │  └─ api/chat/route.ts
│  ├─ slides/                   # one component per slide
│  ├─ components/               # deck shell, cards, compare slider, badges
│  ├─ lib/
│  │  ├─ openai.ts              # single client, models from env
│  │  ├─ schema.ts              # zod: Product, LabReport, Concept, Valuation
│  │  ├─ registry.ts            # load + query products.json
│  │  ├─ valuation.ts           # pure functions, unit-tested
│  │  ├─ prompts/               # system prompts and image prompt templates
│  │  └─ guardrails.ts          # moderation, rate limit, passcode
│  └─ content/                  # slide copy, team list, sources (edit without touching code)
└─ tests/                       # valuation + verification unit tests
```

---

## 4. Data: the 10 studied products

### 4.1 Target schema (`registry/products.json`)

The agent must **map whatever the team puts in `data/`** into this shape. It must not invent values: a missing field stays
`null` and is listed in `registry/ingest-report.md`.

```ts
type Product = {
  id: string;                    // "P01" … "P10"
  name: string;                  // "Solitaire Halo Ring"
  category: "ring" | "pendant" | "necklace" | "earrings" | "bangle" | "bracelet" | "other";
  images: { original: string; extra?: string[] };   // paths under public/products/<id>/
  metal: {
    type: "gold" | "platinum" | "silver";
    karat: string | null;        // "18K", "14K", "PT950"
    purityPct: number | null;    // 75, 58.5, 95
    colour: "yellow" | "white" | "rose" | "two-tone" | null;
  };
  weights: {
    grossG: number | null;
    netMetalG: number | null;
    totalStoneCt: number | null;
  };
  stones: Array<{
    type: string;                // "diamond", "ruby", "emerald", "sapphire"
    natural: boolean | null;     // false = lab-grown
    shape: string | null;        // "round brilliant", "oval", "pear"
    count: number | null;
    caratTotal: number | null;
    colour: string | null;       // "G", "vivid green"
    clarity: string | null;      // "VS1"
    cut: string | null;
    setting: string | null;      // "prong", "pavé", "bezel"
  }>;
  labReport: {
    lab: string;                 // "IGI", "GIA", "SGL", …
    reportNumber: string;        // normalised: uppercase, no spaces
    issueDate: string | null;    // ISO date
    file: string | null;         // path to the PDF/image in data/
    publicCheckUrl: string | null; // the lab's own report-check page, if the team has it
  };
  association: {                 // see open question Q1
    name: string | null;
    memberOrRefId: string | null;
    note: string | null;
  };
  pricing: {
    retailInr: number | null;
    makingChargePct: number | null;
    stoneValueInr: number | null; // if the team has a stone valuation
  };
  notes: string | null;
  provenance: { source: string; extractedByAI: boolean; reviewedBy: string | null };
};
```

### 4.2 Ingestion (`scripts/ingest.ts`) — a strong "customization" point

1. Scan `data/`. Accept JSON, CSV/XLSX, images (JPG/PNG/WEBP/HEIC) and lab-report PDFs/images.
2. Map tabular data to the schema directly.
3. For lab reports, call the brain model with **Structured Outputs** (the zod schema converted to JSON Schema) to extract
   lab, report number, stone details and date. Mark these fields `extractedByAI: true`.
4. Optimise product photos to `public/products/<id>/original.webp` (max 2048 px, keep aspect ratio).
5. Write `registry/products.json` and `registry/ingest-report.md`. The report lists every product, every `null` field,
   every AI-extracted field, and any conflict between the sheet and the lab report.
6. **Stop and ask the team to review `ingest-report.md`** before building on the data.

### 4.3 Acceptance
- `npm run validate` passes with exactly 10 products.
- Every product has one original photo and one lab report number.
- No value appears in `products.json` that is not in `data/` (AI-extracted values must trace to a report file).

---

## 5. Design system ("very good design")

Match the team screenshot already made for the members modal: deep teal-black, champagne gold, serif display type.

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#0A1214` | Page background |
| `--surface` | `#0F1C1F` | Slide panels |
| `--card` | `#0D181B` | Cards |
| `--border` | `#1F3438` | 1 px card borders |
| `--gold` | `#C9A46A` | Labels, accents, active states |
| `--gold-soft` | `#2A2518` | Initials chips, badges |
| `--text` | `#ECE7DC` | Primary text |
| `--muted` | `#8EA2A5` | Secondary text |
| `--ok` / `--warn` / `--bad` | `#5FB38A` / `#D9A54A` / `#D46A5E` | Verified / review / not verified |

- **Type:** Cormorant Garamond (titles, 600), Inter (body), JetBrains Mono (roll numbers, report numbers, figures).
- **Labels:** small caps, letter-spacing 0.25em, gold — e.g. `GROUP 2 · TEAM MEMBERS`.
- **Layout:** 16:9 slide frame, 64 px outer padding, 24 px card radius, 12-column grid.
- **Motion:** 300 ms fade/slide between slides; redesign images reveal with a soft blur-to-sharp.
- **Product imagery:** always on a neutral dark or ivory backdrop; never stretched; `object-contain`.
- Respect `prefers-reduced-motion`. Contrast ≥ 4.5:1 for body text.

---

## 6. The deck shell

- One route (`/`) renders slides from `src/slides/`. URL hash keeps position (`/#2`) so a refresh stays on the same slide.
- **Keys:** `→`/`Space` next, `←` back, `F` fullscreen, `N` presenter notes, `G` slide grid, `D` toggle demo mode.
- Top-left: Aurelia Verify wordmark. Bottom: slide dots + progress bar + "2 / 6".
- Presenter notes per slide live in `src/content/notes.ts` (shown in a drawer or second window).
- Works at 1920×1080 (projector) and 1440×900 (laptop). Mobile shows a stacked, scrollable version.

---

## 7. Slides — content and behaviour

### Slide 1 — Team, group and problem statement

**Layout:** left 55% team grid, right 45% problem statement. Title block on top.

- Label: `GROUP 2 · TEAM MEMBERS`
- Title: **Aurelia Verify**
- Subtitle (redesign first): *AI-Powered Jewellery Redesign, Lab-Report Verification & Resale Valuation*
- Team cards (initials chip, name, roll number in mono):

| Initials | Name | Roll no. |
| --- | --- | --- |
| AN | Akash Kumar Nayak | emba26004 |
| AK | Ayushi Khatod | emba26010 |
| GA | Gnanasingh Arputhadas D | emba26021 |
| MJ | Mohamed Jameel Anadiyan | emba26034 |
| RR | Ravi Rathour | emba26048 |
| SK | Sandeep Kumar | emba26052 |
| VR | Varun Raj | emba26067 |

- Footer strip: `EMBA 2026 · Enterprise Jewellery AI Prototype` · `7 Members`
- **Problem statement** (quote block):
  > Jewellery retailers have no fast, visual way to show customers what their old jewellery could become. So most
  > old-gold enquiries end as low-margin cash buybacks instead of high-value redesign orders. Behind this sits a second
  > gap: no consistent, explainable way to verify and value the existing piece. That slows service and weakens the
  > trust every redesign sale depends on.
- Three proof chips under the quote (each links to its source in a tooltip):
  - Old-gold exchange = **40–60% of sales** at many Indian retailers, 2026 festive season (World Gold Council via
    [Business Today](https://www.businesstoday.in/personal-finance/story/old-gold-accounts-for-up-to-60-of-jewellery-sales-should-you-exchange-or-sell-your-jewellery-568841-2026-11-21))
  - Exchange-heavy quarters squeeze margin: Kalyan's gross margin **13.9% → 11.9%**
    ([Upstox](https://upstox.com/news/upstox-originals/latest-updates/jewellers-are-selling-more-even-though-indians-are-buying-less-jewellery/article-201132/))
  - Fear of **vague deductions** is a major barrier to exchange
    ([Free Press Journal](https://www.freepressjournal.in/latest-news/how-does-the-old-gold-exchange-work-in-india-a-complete-guide))

### Slide 2 — Live prototype (the hero)

**Layout:** left rail = 10 product cards (photo, name, lab chip). Centre = active product. Tabs across the top in this order:
**Redesign · Verify · Value · Ask AI · Notes.** Redesign opens by default.

#### 2a. Redesign studio (priority 1)
1. Active product shows its **original photo** with metal, stone summary and lab chip.
2. Staff chooses a **design direction** (presets from `design-directions.json`):
   *Modern Minimalist Daily Wear · Royal Heritage & Temple Fusion · Contemporary Bridal Couture ·
   Convert to Lighter Modular Set · Balanced Luxury Collection*.
3. Staff adds **custom notes** (with quick chips: "lighter for office wear", "add rose-gold accents", "reuse all stones",
   "convert ring to pendant").
4. **Generate 3 redesigns** → two steps:
   - **Brief (brain):** `POST /api/redesign/brief` returns 3 concepts as structured JSON (schema below). It reads the
     product's real stones, metal and weights so concepts stay buildable.
   - **Images:** `POST /api/redesign/image` runs **three parallel `images.edit` calls**, each with the original photo as
     the reference image and that concept's prompt.
5. Show **Original + Concept A/B/C**. Each concept card: image, title, style tag, 2-line summary, 3 craft highlights,
   estimated redesigned weight, **stone reuse** (e.g. "reuses all 14 diamonds"), **metal reuse %**, indicative making charge.
6. **Before/after slider** (drag to compare original vs concept), full-screen lightbox, **Download HD** (with label).
7. **Every generated image shows a visible "AI-generated design concept" badge**, and downloads carry a small corner label.
8. **Demo mode** (`D` key or `DEMO_MODE=true`): loads pre-generated images from `public/demo/` instantly; a small
   "Live" toggle calls the API. The presentation must never depend on API latency.

Concept schema (structured output):

```ts
type Concept = {
  id: "A" | "B" | "C";
  title: string;                 // "Celestial Halo Pendant"
  styleTag: string;              // "Modern Minimalist"
  summary: string;               // ≤ 30 words
  highlights: [string, string, string];
  stonePlan: string;             // how every original stone is reused; never adds unlisted stones unless notes ask
  metalPlan: string;             // colour/karat kept or changed per notes
  estRedesignWeightG: number;    // must be ≤ original net metal weight unless notes ask for added gold
  metalReusePct: number;         // 0–100
  indicativeMakingChargePct: number; // from config range, not invented
  imagePrompt: string;           // filled from the template below
};
```

**Image prompt template** (`src/lib/prompts/redesign-image.ts`) — this is what makes the images look premium:

```
Use the reference photo as the source piece. Redesign it into: {title} — {summary}.

KEEP EXACTLY: the same gemstones — {stoneCount} {stoneShape} {stoneType}{s}, same colour, same cut, same approximate
size — and the same metal: {metalColour} {karat}.
CHANGE ONLY: {metalPlan}. {stonePlan}. {designChanges}.

PHOTOGRAPHY: luxury jewellery catalogue product shot. Single piece, centred, three-quarter angle, macro lens,
shallow depth of field, soft studio lighting with gentle rim light, {backdrop} seamless backdrop, soft contact shadow.
Crisp prong and pavé detail, realistic polished-metal reflections, natural diamond fire and scintillation.

REALISM: a bench jeweller could make it. Every stone is held by a visible setting. No floating stones, no melted metal,
wearable proportions, correct scale.

EXCLUDE: hands, models, mannequins, text, logos, brand marks, watermarks, props, extra jewellery pieces.
```

- `{backdrop}`: "deep charcoal" for slides (matches the theme) or "warm ivory" for print — a toggle in the UI.
- Call settings: `size: "1024x1024"`, `quality: "high"` (use `"xhigh"` only for the pre-generated hero set),
  `output_format: "webp"`, `n: 1` per concept. **Do not pass `input_fidelity`.**
- If the edit drifts (wrong stone count), regenerate that one concept with the prompt prefixed:
  "Correction: the piece must show exactly {stoneCount} stones."
- Return images as base64 to the browser; cache in memory for the session. (Vercel's filesystem is read-only;
  the demo set is pre-built at build time by `scripts/pregenerate.ts`.)

#### 2b. Verify (priority 2) — laboratory report, no HUID
- Input: report number (sidebar chips show the 10 known numbers for the demo).
- `POST /api/verify` normalises the number (uppercase, strip spaces/dashes) and looks it up in the registry.
  **This is deterministic code. No AI decides whether something is verified.**
- **Match** → green "Matched in Aurelia registry" card: lab, report number, issue date, stones, metal, weights,
  association reference, link to open the report file, and the lab's public check link if available.
  The brain then writes a 2–3 sentence plain-English summary of the record.
- **No match** → amber/red "Not found in our registry — not verified" card with next steps: check the report on the
  lab's own website, inspect the laser inscription, send for gemmological testing.
  **Never generate a fake record** (the earlier prototype did this; it is removed on purpose — see Slide 5).
- Show an "audit trail" list: lookup time, matched fields, file checksum of the report on record.

#### 2c. Value
- `POST /api/valuation` — **pure TypeScript function, unit-tested; the AI never produces the numbers.**
- Inputs: product, 24K rate (editable on screen, default from config), currency INR/USD.
- Formula (all percentages live in `registry/config/valuation.json`, team-editable):
  - Metal value = net metal g × purity × 24K rate per g
  - Stone value = product's `stoneValueInr` if supplied, else "needs valuer input" (do not estimate silently)
  - Stone recovery = stone value × recovery % (separate defaults for natural-certified, lab-grown, uncertified —
    **placeholders the team must confirm with its lab/association partner**)
  - Deductions = refining/handling 2.5% on metal for lab-certified pieces (from our app guide) + condition adjustment
  - **Cash buyback** = metal value − deductions + stone recovery (shown with a ± range)
  - **Exchange / redesign credit** = up to 100% of metal value + stone recovery, applied to a redesign concept
- Show a line-by-line breakdown table and a "Why is exchange higher than cash?" explainer from the brain.
- Big CTA: **"Apply this credit to Concept A/B/C"** → shows the customer's net payable for the redesign.

#### 2d. Ask AI (the brain)
- Chat panel, streaming, using the **Responses API with function tools**:

| Tool | What it does |
| --- | --- |
| `get_product(id)` | Returns the registry record |
| `search_products(query)` | Finds products by name, stone, lab, category |
| `verify_lab_report(reportNumber)` | Calls the same deterministic verifier |
| `compute_valuation(productId, rate24k, overrides)` | Calls the same valuation function |
| `propose_redesigns(productId, direction, notes)` | Calls the brief generator (images stay a separate button) |
| `add_note(productId, category, text)` | Saves a note |

- System prompt rules: answer only from tools and registry; say "not in our registry" rather than guess; never invent
  report numbers, prices, or certification; INR first; short, customer-friendly explanations; label estimates.
- Context sent each turn: active product id, current valuation, last 5 notes.

#### 2e. Notes
- Notes on product, concept or valuation; categories *General · Verification · Valuation · Redesign*.
- Stored in `localStorage` for the prototype (state this on Slide 5). Export notes as a PDF/Markdown "consultation dossier".

### Slide 3 — Implementation testimony (YouTube)

- Privacy-enhanced embed: `https://www.youtube-nocookie.com/embed/{NEXT_PUBLIC_YOUTUBE_ID}?rel=0&modestbranding=1&cc_load_policy=1`
- Lazy-load (show a poster image with a play button until clicked) so the deck stays fast.
- Beside the video: speaker name and role, store/location, date filmed, and 2–3 short quote cards (from the transcript).
- **Honesty label (required):** if the video is a pilot with a real store, say "Pilot testimony — recorded {date}".
  If it is a role-play or scripted demo, say **"Dramatised testimony for illustration."** Presenting a staged video as a
  real customer would undermine the Responsible AI slide.
- Fallback: if offline, show the poster + transcript excerpt.

### Slide 4 — Expected results after implementation

- Headline: *"Projected impact for one showroom (pilot targets)"* — always labelled **projected**.
- KPI tiles (from our problem-statement document's illustrative model; the team can edit `src/content/results.ts`):

| KPI | Before | After (target) |
| --- | --- | --- |
| Consultation time (verify + value + redesign) | 30–45 min | ≤ 10 min incl. physical checks |
| Staff time freed | — | ~6.9 h/day (~0.86 FTE) |
| Cash buybacks converted to redesign orders | baseline | +1 in 5 |
| Extra redesign orders | — | ~23 / month |
| Extra making-charge revenue | — | ~₹7.2 lakh / month (illustrative) |
| "I understood how my price was calculated" | baseline survey | ≥ 85% agree |

- One chart: before/after bar pair for consultation time and conversion. One line: "Assumptions" toggle that opens the
  assumptions table (15 consultations/day, 30% cash buyback share, 20 g 22K average order, 12% making charge).
- Close with "How we will measure it": 3-month pilot, baseline taken before go-live.

### Slide 5 — Responsible AI and risk management

Top: **six principles as cards**, each tied to something visible in Slide 2.

| Principle | What we built |
| --- | --- |
| No fabricated verification | Registry match only; unknown numbers show "Not verified" (old "any number works" behaviour removed) |
| Numbers from code, words from AI | Valuation is a tested function; the model only explains it |
| Human in the loop | Final price only after the valuer's physical check; redesigns are concepts, not quotes; valuer signs off |
| Transparency and labelling | Every AI image carries an "AI-generated design concept" label, in line with the labelling approach of India's 2026 IT Rules amendment on synthetically generated information |
| Privacy by design | Customer photos used only with consent, no faces, no personal data stored server-side; designed for the DPDP Act 2023 and DPDP Rules 2025 consent and notice duties |
| Security and abuse control | API key server-side only, passcode gate, rate limits, moderation on free-text notes, notes treated as data (prompt-injection guard) |

Middle: **risk register** (table on the slide):

| Risk | Likelihood | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- |
| AI image misrepresents stones or weight | Medium | High | Prompt locks stone count/metal; concept card states stone and weight plan; "concept only" label | Design lead |
| Customer treats AI concept as a price quote | Medium | Medium | Indicative making charge as a range; valuer sign-off step | Store manager |
| Wrong verification result | Low | High | Deterministic registry lookup; no AI in the verdict; audit trail | Tech lead |
| Model hallucinates in chat | Medium | Medium | Tool-grounded answers; refusal to guess; citations to the registry record | Tech lead |
| Personal data leak | Low | High | No PII stored; consent notice before photo upload; logs scrubbed | Compliance |
| Copying another brand's signature design | Low | Medium | Prompt excludes logos/brand marks; staff review before sharing | Design lead |
| Over-reliance on one AI vendor | Medium | Medium | Models set by env; demo mode works offline | Tech lead |
| API cost or latency spikes during demo | Medium | Low | Pre-generated demo set; rate limit; passcode | Tech lead |

Bottom: **"What the AI does / what people do"** two-column strip, and a model disclosure line:
*Brain: `gpt-6.2-sol` · Images: `gpt-image-2.6-sunburst` · Moderation: `omni-moderation-latest` (all via the OpenAI API).*

Regulatory references for the slide footnote:
- IT (Intermediary Guidelines and Digital Media Ethics Code) Amendment Rules, 2026 — notified 10 Feb 2026, in force
  20 Feb 2026; require prominent labelling of synthetically generated content.
- DPDP Rules, 2025 — notified Nov 2025; consent manager registration from 13 Nov 2026; core notice and consent duties
  from 13 May 2027.

### Slide 6 — How we built it (recommended: this is where the 7-mark criterion is won)

- **Architecture diagram** (SVG): Browser deck → Next.js API routes → (Registry JSON | Valuation engine | OpenAI Responses
  API with tools | OpenAI Images Edit) → back to the deck. Show where guardrails sit.
- **Customization list:** our own 10-product registry; AI extraction of lab reports with human review; jewellery-specific
  image prompt template that locks stones and metal; deterministic valuation with team-set policy; tool-calling assistant
  grounded in the registry; demo mode.
- **Stack strip:** Next.js · TypeScript · Tailwind · Zod · OpenAI API · Vercel · built with Google Antigravity.
- Optional Slide 7: *Thank you / Q&A* with the team strip and the live app URL as a QR code.

---

## 8. API contracts

| Route | Input | Output | AI used? |
| --- | --- | --- | --- |
| `POST /api/verify` | `{ reportNumber }` | `{ status: "matched" \| "not_found", product?, auditTrail, summary? }` | Summary text only |
| `POST /api/valuation` | `{ productId, rate24kInr, currency, conditionAdjPct? }` | Breakdown, cash value, exchange credit, range | No (explainer is separate) |
| `POST /api/redesign/brief` | `{ productId, direction, notes }` | `{ concepts: Concept[3] }` | Brain + structured output |
| `POST /api/redesign/image` | `{ productId, concept }` | `{ imageBase64, model, promptHash, label: "AI-generated design concept" }` | Images edit |
| `POST /api/chat` | `{ messages, activeProductId }` | Streamed text + tool events | Brain + tools |

All routes: zod-validate input, moderate free text, rate-limit by IP, require the presentation passcode cookie in production.

---

## 9. Environment variables (`.env.example`)

```
OPENAI_API_KEY=
OPENAI_MODEL_BRAIN=gpt-6.2-sol
OPENAI_MODEL_HEAVY=gpt-6.3-astra
OPENAI_IMAGE_MODEL=gpt-image-2.6-sunburst
OPENAI_IMAGE_MODEL_FAST=gpt-image-2.6-flare
OPENAI_MODEL_MODERATION=omni-moderation-latest
NEXT_PUBLIC_YOUTUBE_ID=
DEMO_MODE=true
DEMO_PASSCODE=
DEFAULT_RATE_24K_INR_PER_G=
```

---

## 10. Build phases (give Antigravity one phase per task)

Each phase ends with the agent showing a walkthrough (screenshots or a short browser recording) and the acceptance checks passing.

| Phase | Build | Acceptance checks |
| --- | --- | --- |
| 0. Setup | Next.js + TS + Tailwind + fonts + tokens, `.env.example`, `lib/openai.ts`, lint/format, README skeleton | `npm run dev` shows a blank themed deck; no key in client bundle |
| 1. Data | `scripts/ingest.ts`, `validate.ts`, `registry/products.json`, `ingest-report.md` | 10 valid products; every gap listed; **team reviews the report before Phase 3** |
| 2. Deck shell + Slide 1 | Slide engine, keys, hash routing, notes drawer, Slide 1 exactly as specified | Arrow keys work; team grid matches the table; looks right at 1920×1080 and 1440×900 |
| 3. Verify + Value | `/api/verify`, `valuation.ts` + tests, Verify and Value tabs | Unit tests pass; unknown number shows "Not verified"; breakdown sums correctly |
| 4. Redesign studio | Brief route, image route, concept cards, compare slider, lightbox, labels, demo mode, `pregenerate.ts` | 3 concepts per product; stone count visibly preserved on spot-checks of ≥ 5 products; demo mode loads < 1 s |
| 5. Brain | `/api/chat` with tools, streaming UI, notes tab | Asking "verify IGI-XXXX" calls the tool; asking for an unknown product says "not in our registry" |
| 6. Story slides | Slides 3–6 (video embed, results, Responsible AI, architecture) | Video lazy-loads; all "projected" labels present; risk register visible |
| 7. Guardrails + polish | Moderation, rate limit, passcode, error states, reduced motion, Lighthouse ≥ 90 | Browser-agent run-through of the full demo script with no errors |
| 8. Deploy + rehearse | Vercel deploy, env vars, final pre-generated set, README demo script | Live URL works on a projector; offline demo still works with Wi-Fi off |

---

## 11. Demo script (5–7 minutes)

1. **Slide 1 (45 s):** team, then the problem — "the customer's first question is *what can I make from it?*".
2. **Slide 2 (3 min):** pick product P03 → Redesign → "Royal Heritage" + note "lighter for daily wear" → show 3 concepts,
   drag the before/after slider → Verify its lab report (green) → type a wrong number (red, "not verified") → Value →
   "Apply credit to Concept B" → ask the AI "Why is exchange higher than cash?".
3. **Slide 3 (60 s):** testimony clip.
4. **Slide 4 (45 s):** projected results.
5. **Slide 5 (45 s):** responsible AI — point back to the labels and the "not verified" state they just saw.
6. **Slide 6 (30 s):** architecture and customization.

---

## 12. Open questions for the team

- **Q1. "Association":** is it a partnership with a gem lab, a jewellers' association, or the store we studied? What ID
  or reference should appear on the Verify card?
- **Q2.** Do we have stone valuations per product (`stoneValueInr`), or should the valuer enter them live?
- **Q3.** Who appears in the testimony video, and is it a real pilot or dramatised? (Sets the honesty label.)
- **Q4.** Final recovery and deduction percentages for `valuation.json`.
- **Q5.** Should Slide 1 be split into two slides (team / problem) for readability on a projector?

---

## 13. Sources used in this plan

- OpenAI models overview — https://developers.openai.com/api/docs/models.md
- OpenAI image prompting guide (2.6 models, omit `input_fidelity`) — https://developers.openai.com/api/docs/guides/image-prompting
- OpenAI Images Edit reference — https://developers.openai.com/api/reference/resources/images/methods/edit
- OpenAI deprecations — https://developers.openai.com/api/docs/deprecations.md
- Antigravity rules (AGENTS.md, `.agents/rules/`) — https://antigravity.google/docs/rules.md
- IT Rules amendment on synthetic content (Business Today) — https://www.businesstoday.in/technology/story/govt-tightens-rules-on-ai-generated-content-mandates-labels-and-faster-takedowns-515505-2026-02-10
- DPDP Rules phased timeline (Mondaq) — https://www.mondaq.com/india/privacy-protection/1759134/
- Market facts on Slide 1 — Business Today, Upstox, Free Press Journal (links in Slide 1 section)

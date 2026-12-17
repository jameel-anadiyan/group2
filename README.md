# Aurelia Verify

**Group 2 · EMBA 2026** — *AI-Powered Jewellery Redesign, Lab-Report Verification & Resale Valuation*

Aurelia Verify is a Next.js App Router web application that **is itself the interactive 16:9 presentation**. Slide 2 is a live enterprise jewellery AI prototype built over 10 studied stone-studded pieces from SWA Diamonds.

---

## Quick Start

```bash
npm install
cp .env.example .env.local
# Add OPENAI_API_KEY in .env.local (or keep DEMO_MODE=true for offline-safe presenting)
npm run ingest
npm run validate
npm run pregenerate
npm run dev
```

Open `http://localhost:3000`.

### Presentation Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `→` / `Space` | Next slide |
| `←` | Previous slide |
| `F` | Toggle Fullscreen |
| `N` | Toggle Presenter Notes drawer |
| `G` | Open Slide Grid jump overlay |
| `D` | Toggle Demo Mode (instant offline) / Live API |
| `Esc` | Close open drawers / modals |

URL hashes (`/#1` … `/#6`) preserve slide position across refreshes.

---

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production Next.js bundle |
| `npm run start` | Serve production build locally |
| `npm run lint` | Run ESLint checks |
| `npm run test` | Run Vitest unit & API integration tests |
| `npm run ingest` | Ingest read-only `data/` → `registry/products.json` + `registry/ingest-report.md` + optimized `.webp` photos |
| `npm run validate` | Zod-validate `registry/products.json` (10 products, image integrity, weight-vs-carat math, zero HUID) |
| `npm run pregenerate` | Build offline-safe `public/demo/` concepts (`--live` calls OpenAI `images.edit` via `OPENAI_IMAGE_MODEL`) |

---

## 5–7 Minute Demo Script (`BUILD_PLAN.md` §11)

1. **Slide 1 (45 s):** Introduce Group 2, then frame the showroom insight — *"the customer's first question is: what can I make from it?"* Point to the 3 cited proof chips (40–60% old-gold share, margin squeeze 13.9% → 11.9%, fear of vague deductions).
2. **Slide 2 (3 min — Live Prototype):**
   - **Redesign (default tab):** Select **P03 (Crimson Halo Diamond Earrings)** → choose **Royal Heritage** → click chip `lighter for office wear` → click **Generate 3 Redesigns**. Show the 3 stone-locked concepts, open the **Before/After slider**, point out the **"AI-generated design concept"** label, and test **Download HD** (label baked into downloaded PNG).
   - **Verify:** Click `P03: DEMO-IGI-0003` (green match + honest "Demo record" pill + SHA-256 audit trail), then click **Test Unknown** (`IGI-999999999`) to show the honest red **"Not found in our registry — not verified"** state.
   - **Value:** Inspect the transparent deterministic breakdown, optionally enter a live valuer stone value, click **"Why is exchange higher?"**, and view **Apply Credit to Concept B** net payable.
   - **Ask AI:** Click `"Why is exchange higher than cash?"` and `"Tell me about P99"` to show live tool-call traces (`compute_valuation`, `get_product`) and strict refusal to guess for unlisted items.
   - **Notes:** Save a consultation note (stored strictly in `localStorage`) and click **Export Dossier (.md)**.
3. **Slide 3 (60 s):** Play the lazy-loaded privacy-enhanced testimony clip (or offline transcript view) and highlight the honest `"Dramatised testimony for illustration"` badge.
4. **Slide 4 (45 s):** Walk through the **Projected** one-showroom pilot targets, Recharts before/after bars, and toggle **Assumptions**.
5. **Slide 5 (45 s):** Connect all 6 Responsible AI principles and the 8-row Risk Register directly back to the live guardrails demonstrated on Slide 2, citing India's IT Rules 2026 amendment and DPDP Rules 2025.
6. **Slide 6 (30 s):** Trace the SVG architecture diagram, server-only guardrails layer, and stack strip.

---

## Deploying to Vercel

1. Push the repository to GitHub (confirm `.env.local` and `GPT KEY.docx` remain gitignored).
2. Import the project in Vercel and set environment variables from `.env.example`:
   - `OPENAI_API_KEY` (server-only secret)
   - `OPENAI_MODEL_BRAIN`, `OPENAI_MODEL_HEAVY`, `OPENAI_IMAGE_MODEL`, `OPENAI_IMAGE_MODEL_FAST`, `OPENAI_MODEL_MODERATION`
   - `DEMO_MODE=true` (recommended default for instant presentations; press `D` + unlock passcode to demo Live API)
   - `DEMO_PASSCODE=<your-team-passcode>` (protects live OpenAI routes in production)
   - `NEXT_PUBLIC_YOUTUBE_ID=<optional-youtube-id>`
   - `DEFAULT_RATE_24K_INR_PER_G=8950`
3. Deploy and verify `https://<your-app>.vercel.app/#1` on a 1920×1080 projector and offline via `DEMO_MODE=true`.

---

## Credits

- **Team (Group 2 · EMBA 2026):** Akash Kumar Nayak (`emba26004`), Ayushi Khatod (`emba26010`), Gnanasingh Arputhadas D (`emba26021`), Mohamed Jameel Anadiyan (`emba26034`), Ravi Rathour (`emba26048`), Sandeep Kumar (`emba26052`), Varun Raj (`emba26067`).
- **Photography:** Product photography © SWA Diamonds, used with permission.

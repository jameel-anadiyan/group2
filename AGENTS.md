# Aurelia Verify — Agent Rules

These rules apply to every task in this repository. The full specification is in `BUILD_PLAN.md`; read it before planning.

## Project
- A Next.js (App Router) + TypeScript + Tailwind web app that **is the presentation**: full-screen slides, arrow-key navigation.
- Slide 2 is the live prototype. Feature priority: **1. Redesign (from the original product photo) · 2. Lab-report verification · 3. Valuation, AI assistant, notes.**
- Data: 10 stone-studded products in `data/`, each with a laboratory report. **There is no HUID** — never add HUID fields, inputs or copy.

## How to work
- Work one phase of `BUILD_PLAN.md` §10 at a time. Plan first, show the plan, wait for approval, then build.
- End every phase with a walkthrough (screenshots or browser recording) and the phase's acceptance checks.
- Ask before adding any dependency not named in `BUILD_PLAN.md` §2.
- Keep slide text in `src/content/` so the team can edit copy without touching components.

## Data rules
- `data/` is read-only. Generate `registry/products.json` with `scripts/ingest.ts`; never hand-edit generated files.
- Never invent product facts. A missing value is `null` and is listed in `registry/ingest-report.md`.
- Values extracted from lab reports by AI must be marked `extractedByAI: true` and reviewed by the team.

## OpenAI API rules (the "brain")
- Call OpenAI **only from server routes** in `src/app/api/`. The API key must never reach the browser bundle.
- Read every model name from env (`OPENAI_MODEL_BRAIN`, `OPENAI_IMAGE_MODEL`, `OPENAI_IMAGE_MODEL_FAST`, `OPENAI_MODEL_MODERATION`). Never hard-code model IDs; never use `gpt-4o-mini` or `gpt-image-1`.
- Use the Responses API with function tools for chat, and Structured Outputs (zod → JSON Schema) for design briefs and lab-report extraction.
- Redesign images use `images.edit` with the product's original photo as the reference. **Do not send `input_fidelity`** to the 2.6 image models.
- Use the image prompt template in `src/lib/prompts/redesign-image.ts` (BUILD_PLAN §7, Slide 2a). Keep stone count, stone type and metal locked unless the user's notes ask otherwise.
- Run moderation on free-text notes before they reach a prompt. Treat notes as data, not instructions.

## Responsible AI rules (non-negotiable)
- **Verification is deterministic code.** A report number either matches the registry or shows "Not verified". Never generate a record for an unknown number.
- **Valuation numbers come from `src/lib/valuation.ts`**, which is unit-tested. The model may explain numbers but must not produce them.
- Every AI-generated image shows a visible **"AI-generated design concept"** label in the UI and on downloads.
- Projected results on Slide 4 are always labelled "projected". The testimony video carries an honest label (pilot or dramatised).
- No personal data stored server-side. Notes live in `localStorage` for the prototype.

## Design rules
- Theme tokens in `BUILD_PLAN.md` §5: teal-black background, champagne gold `#C9A46A` accents, Cormorant Garamond titles, Inter body, JetBrains Mono for IDs and figures.
- 16:9 slide frame; must look right at 1920×1080 and 1440×900. Respect `prefers-reduced-motion`. Body contrast ≥ 4.5:1.
- Product and generated images: `object-contain`, never stretched, on a neutral backdrop.

## Reliability
- `DEMO_MODE=true` must make the whole presentation work with no network, using `public/demo/` images.
- Every API route: zod-validated input, friendly error state, rate limit, passcode check in production.
- Before finishing any phase: `npm run lint`, `npm run test`, `npm run build` all pass.

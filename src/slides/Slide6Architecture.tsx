"use client";

import { Layers, CheckCircle2 } from "lucide-react";
import { SLIDE6_ARCHITECTURE } from "@/content/architecture";

export function Slide6Architecture() {
  return (
    <div className="flex h-full flex-col justify-between gap-3.5 min-h-0 overflow-y-auto lg:overflow-hidden">
      {/* Header */}
      <div className="border-b border-[var(--border)] pb-3 shrink-0">
        <p className="label-kicker">{SLIDE6_ARCHITECTURE.kicker}</p>
        <h2 className="font-display text-3xl lg:text-[2.6rem] leading-tight text-[var(--text)] mt-0.5">
          {SLIDE6_ARCHITECTURE.title}
        </h2>
        <p className="text-xs md:text-sm text-[var(--muted)] mt-1">
          {SLIDE6_ARCHITECTURE.subtitle}
        </p>
      </div>

      {/* SVG Architecture Diagram */}
      <div className="rounded-2xl border border-[var(--gold)]/35 bg-[var(--card)] p-3 md:p-4 shrink-0">
        <svg
          viewBox="0 0 1120 235"
          role="img"
          aria-label="Aurelia Jewel AI System Architecture Diagram"
          className="w-full h-auto max-h-[215px]"
        >
          <defs>
            <marker
              id="arrowGold"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#C9A46A" />
            </marker>
            <marker
              id="arrowOk"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#5FB38A" />
            </marker>
          </defs>

          {/* Column 1: Browser Deck */}
          <rect
            x="16"
            y="36"
            width="215"
            height="162"
            rx="18"
            fill="#0F1C1F"
            stroke="#C9A46A"
            strokeWidth="1.6"
          />
          <text x="34" y="64" fill="#C9A46A" fontSize="11" letterSpacing="2" fontWeight="600">
            BROWSER DECK
          </text>
          <text x="34" y="92" fill="#ECE7DC" fontSize="15" fontWeight="600">
            16:9 Interactive Slides
          </text>
          <text x="34" y="116" fill="#8EA2A5" fontSize="11.5">
            • Redesign · Verify · Value
          </text>
          <text x="34" y="135" fill="#8EA2A5" fontSize="11.5">
            • Ask AI + localStorage Notes
          </text>
          <text x="34" y="154" fill="#8EA2A5" fontSize="11.5">
            • Demo Mode (public/demo/)
          </text>
          <text x="34" y="182" fill="#5FB38A" fontSize="10.5" fontFamily="monospace">
            Zero API keys in bundle
          </text>

          {/* Arrows Deck <-> API */}
          <line
            x1="231"
            y1="100"
            x2="314"
            y2="100"
            stroke="#C9A46A"
            strokeWidth="1.8"
            markerEnd="url(#arrowGold)"
          />
          <line
            x1="314"
            y1="136"
            x2="231"
            y2="136"
            stroke="#5FB38A"
            strokeWidth="1.6"
            strokeDasharray="4 4"
            markerEnd="url(#arrowOk)"
          />
          <text x="272" y="90" textAnchor="middle" fill="#8EA2A5" fontSize="10">
            HTTPS JSON / SSE
          </text>

          {/* Column 2: Next.js Server API + Guardrails */}
          <rect
            x="320"
            y="18"
            width="285"
            height="198"
            rx="18"
            fill="#0F1C1F"
            stroke="#1F3438"
            strokeWidth="1.6"
          />
          <text x="340" y="45" fill="#C9A46A" fontSize="11" letterSpacing="2" fontWeight="600">
            NEXT.JS SERVER ROUTES
          </text>
          <text x="340" y="69" fill="#ECE7DC" fontSize="13.5" fontFamily="monospace">
            /api/verify · /api/valuation
          </text>
          <text x="340" y="89" fill="#ECE7DC" fontSize="13.5" fontFamily="monospace">
            /api/redesign/* · /api/chat
          </text>

          {/* Guardrails inner box */}
          <rect
            x="338"
            y="106"
            width="249"
            height="94"
            rx="12"
            fill="#1B1810"
            stroke="#C9A46A"
            strokeOpacity="0.65"
            strokeDasharray="4 3"
          />
          <text x="352" y="128" fill="#C9A46A" fontSize="10.5" fontWeight="600" letterSpacing="1.5">
            GUARDRAILS LAYER
          </text>
          <text x="352" y="148" fill="#ECE7DC" fontSize="11.5">
            ✓ Zod input &amp; output schemas
          </text>
          <text x="352" y="167" fill="#ECE7DC" fontSize="11.5">
            ✓ Moderation + Injection wrap
          </text>
          <text x="352" y="186" fill="#ECE7DC" fontSize="11.5">
            ✓ IP Rate Limit + Passcode gate
          </text>

          {/* Fan-out Arrows to 4 Backends */}
          <line x1="605" y1="54" x2="692" y2="34" stroke="#5FB38A" strokeWidth="1.6" markerEnd="url(#arrowOk)" />
          <line x1="605" y1="95" x2="692" y2="90" stroke="#5FB38A" strokeWidth="1.6" markerEnd="url(#arrowOk)" />
          <line x1="605" y1="142" x2="692" y2="146" stroke="#C9A46A" strokeWidth="1.6" markerEnd="url(#arrowGold)" />
          <line x1="605" y1="184" x2="692" y2="202" stroke="#C9A46A" strokeWidth="1.6" markerEnd="url(#arrowGold)" />

          {/* Backend 1: Deterministic Registry */}
          <rect x="698" y="10" width="404" height="46" rx="12" fill="#0D1F1B" stroke="#5FB38A" strokeOpacity="0.6" />
          <text x="716" y="30" fill="#5FB38A" fontSize="11.5" fontWeight="600">
            1. Curated Registry JSON (Deterministic)
          </text>
          <text x="716" y="47" fill="#8EA2A5" fontSize="10.5">
            10 SWA products · SHA-256 checksums · exact lab-report lookup
          </text>

          {/* Backend 2: Valuation Engine */}
          <rect x="698" y="66" width="404" height="46" rx="12" fill="#0D1F1B" stroke="#5FB38A" strokeOpacity="0.6" />
          <text x="716" y="86" fill="#5FB38A" fontSize="11.5" fontWeight="600">
            2. Pure Valuation Engine (Unit-Tested TS)
          </text>
          <text x="716" y="103" fill="#8EA2A5" fontSize="10.5">
            valuation.ts + registry/config/valuation.json · zero AI math
          </text>

          {/* Backend 3: OpenAI Responses API */}
          <rect x="698" y="122" width="404" height="46" rx="12" fill="#171612" stroke="#C9A46A" strokeOpacity="0.65" />
          <text x="716" y="142" fill="#C9A46A" fontSize="11.5" fontWeight="600">
            3. OpenAI Responses API (Brain + 6 Tools)
          </text>
          <text x="716" y="159" fill="#8EA2A5" fontSize="10.5">
            Structured Outputs briefs · lab extraction · tool-grounded chat
          </text>

          {/* Backend 4: OpenAI Images Edit */}
          <rect x="698" y="178" width="404" height="46" rx="12" fill="#171612" stroke="#C9A46A" strokeOpacity="0.65" />
          <text x="716" y="198" fill="#C9A46A" fontSize="11.5" fontWeight="600">
            4. OpenAI Images Edit (Photo-Anchored Redesign)
          </text>
          <text x="716" y="215" fill="#8EA2A5" fontSize="10.5">
            3 parallel edits from original photo · stone-locking template · AI label
          </text>
        </svg>
      </div>

      {/* Customizations Grid */}
      <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 min-h-0">
        {SLIDE6_ARCHITECTURE.customizations.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 flex flex-col justify-between"
          >
            <p className="text-xs font-semibold text-[var(--text)] flex items-start gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--gold)]" />
              <span>{item.title}</span>
            </p>
            <p className="mt-1.5 text-[11px] text-[var(--muted)] leading-snug">
              {item.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Stack strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 shrink-0">
        <span className="label-kicker text-[10px] flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5" /> STACK
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {SLIDE6_ARCHITECTURE.stackStrip.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 font-code text-[10px] text-[var(--text)]/90"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { ExternalLink, Sparkles, ShieldCheck, Scale } from "lucide-react";
import { SLIDE1_CONTENT } from "@/content/slide1";

export function Slide1TeamProblem() {
  const [hoveredChip, setHoveredChip] = useState<string | null>(null);

  return (
    <div className="flex h-full flex-col justify-between gap-4 lg:gap-5">
      {/* Header block */}
      <div className="flex flex-col gap-1.5 border-b border-[var(--border)]/80 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="label-kicker">{SLIDE1_CONTENT.kicker}</p>
          <div className="hidden sm:flex items-center gap-2 text-[11px] text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/30 bg-[var(--gold-soft)] px-2.5 py-0.5 text-[var(--gold)]">
              <Sparkles className="h-3 w-3" /> 1. Redesign
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 py-0.5">
              <ShieldCheck className="h-3 w-3 text-[var(--ok)]" /> 2. Lab Verify
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 py-0.5">
              <Scale className="h-3 w-3 text-[var(--gold)]" /> 3. Valuation &amp; AI
            </span>
          </div>
        </div>
        <h1 className="font-display text-4xl md:text-5xl lg:text-[3.35rem] leading-[1.03] tracking-tight text-[var(--text)]">
          {SLIDE1_CONTENT.title}
        </h1>
        <p className="text-sm md:text-base text-[var(--muted)]">
          {SLIDE1_CONTENT.subtitle}
        </p>
      </div>

      {/* Main 55% / 45% two-column grid */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 min-h-0 items-stretch">
        {/* Left 55% (7 of 12 cols) — Team Grid */}
        <section
          aria-label="Team Members"
          className="lg:col-span-7 flex flex-col justify-between rounded-[20px] border border-[var(--border)] bg-[var(--card)]/75 p-4 md:p-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SLIDE1_CONTENT.teamMembers.map((member) => (
              <div
                key={member.rollNumber}
                className="group flex items-center gap-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 px-4 py-3 transition-colors hover:border-[var(--gold)]/45"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--gold)]/35 bg-[var(--gold-soft)] font-display text-base text-[var(--gold)] tracking-wide">
                  {member.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--text)]">
                    {member.name}
                  </p>
                  <p className="font-code text-xs text-[var(--muted)] mt-0.5">
                    {member.rollNumber}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Team footer strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)]/80 pt-3 text-xs">
            <span className="text-[var(--muted)]">{SLIDE1_CONTENT.footerLeft}</span>
            <span className="rounded-full border border-[var(--gold)]/30 bg-[var(--gold-soft)] px-3 py-0.5 font-code text-[11px] text-[var(--gold)]">
              {SLIDE1_CONTENT.footerRight}
            </span>
          </div>
        </section>

        {/* Right 45% (5 of 12 cols) — Problem Statement & Proof Chips */}
        <section
          aria-label="Problem Statement"
          className="lg:col-span-5 flex flex-col justify-between gap-4"
        >
          <div className="relative flex-1 rounded-[20px] border border-[var(--gold)]/30 bg-gradient-to-br from-[var(--card)] to-[#122226] p-5 md:p-6 flex flex-col justify-center">
            <p className="label-kicker mb-3">{SLIDE1_CONTENT.problemKicker}</p>
            <blockquote className="relative border-l-2 border-[var(--gold)] pl-4 font-display text-lg md:text-xl lg:text-[1.32rem] leading-snug text-[var(--text)]">
              “{SLIDE1_CONTENT.problemQuote}”
            </blockquote>
          </div>

          {/* Three proof chips with source tooltips */}
          <div className="grid grid-cols-1 gap-2.5">
            {SLIDE1_CONTENT.proofChips.map((chip) => {
              const isHovered = hoveredChip === chip.id;
              return (
                <div
                  key={chip.id}
                  className="relative rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 transition-colors hover:border-[var(--gold)]/45"
                  onMouseEnter={() => setHoveredChip(chip.id)}
                  onMouseLeave={() => setHoveredChip(null)}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="font-code text-xs font-semibold text-[var(--gold)]">
                        {chip.stat}
                      </span>
                      <p className="text-xs text-[var(--text)]/90 leading-snug mt-0.5">
                        {chip.detail}
                      </p>
                    </div>
                    <a
                      href={chip.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Open source: ${chip.sourceLabel}`}
                      className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] text-[var(--muted)] hover:border-[var(--gold)]/50 hover:text-[var(--gold)] transition-colors"
                    >
                      {chip.sourceLabel}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  {isHovered && (
                    <div
                      role="tooltip"
                      className="pointer-events-none absolute -top-8 right-3 z-20 rounded-lg border border-[var(--gold)]/40 bg-[#071012] px-2.5 py-1 text-[11px] text-[var(--text)] shadow-xl"
                    >
                      Source: {chip.sourceLabel} (verified market evidence)
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

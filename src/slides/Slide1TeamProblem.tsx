"use client";

import { Sparkles, ShieldCheck, Scale } from "lucide-react";
import { SLIDE1_CONTENT } from "@/content/slide1";

export function Slide1TeamProblem() {
  return (
    <div className="flex min-h-full flex-col justify-between gap-3.5 lg:gap-4">
      {/* Header block */}
      <div className="flex flex-col gap-1 border-b border-[var(--border)]/80 pb-3 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="label-kicker">{SLIDE1_CONTENT.kicker}</p>
          <div className="hidden sm:flex items-center gap-2 text-[11px] text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/30 bg-[var(--gold-soft)] px-2.5 py-0.5 text-[var(--gold)]">
              <Sparkles className="h-3 w-3" /> 1. Redesign
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 py-0.5">
              <ShieldCheck className="h-3 w-3 text-[var(--ok)]" /> 2. Lab Verify
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 py-0.5">
              <Scale className="h-3 w-3 text-[var(--gold)]" /> 3. Valuation
            </span>
          </div>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] xl:text-[3.35rem] leading-[1.04] tracking-tight text-[var(--text)]">
          {SLIDE1_CONTENT.title}
        </h1>
        <p className="text-xs sm:text-sm font-medium tracking-wide text-[var(--gold)]">
          {SLIDE1_CONTENT.representedLine}
        </p>
        <p className="text-xs sm:text-sm md:text-base text-[var(--muted)]">
          {SLIDE1_CONTENT.subtitle}
        </p>
      </div>

      {/* Main responsive two-column grid */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
        {/* Left 55% (7 of 12 cols) — Team Grid */}
        <section
          aria-label="Team Members"
          className="lg:col-span-7 flex flex-col justify-between rounded-[20px] border border-[var(--border)] bg-[var(--card)]/75 p-3.5 sm:p-4 lg:p-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 lg:gap-3">
            {SLIDE1_CONTENT.teamMembers.map((member) => (
              <div
                key={member.rollNumber}
                className="group flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 px-3.5 py-2.5 transition-colors hover:border-[var(--gold)]/45"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--gold)]/35 bg-[var(--gold-soft)] font-display text-sm text-[var(--gold)] tracking-wide">
                  {member.initials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs sm:text-sm font-medium text-[var(--text)]">
                    {member.name}
                  </p>
                  <p className="font-code text-[11px] text-[var(--muted)] mt-0.5">
                    {member.rollNumber}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Team footer strip */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)]/80 pt-2.5 text-xs">
            <span className="text-[var(--muted)]">{SLIDE1_CONTENT.footerLeft}</span>
            <span className="rounded-full border border-[var(--gold)]/30 bg-[var(--gold-soft)] px-3 py-0.5 font-code text-[11px] text-[var(--gold)]">
              {SLIDE1_CONTENT.footerRight}
            </span>
          </div>
        </section>

        {/* Right 45% (5 of 12 cols) — Problem Statement */}
        <section
          aria-label="Problem Statement"
          className="lg:col-span-5 flex flex-col"
        >
          <div className="relative flex-1 rounded-[20px] border border-[var(--gold)]/30 bg-gradient-to-br from-[var(--card)] to-[#122226] p-5 sm:p-6 xl:p-7 flex flex-col justify-center">
            <p className="label-kicker mb-3">{SLIDE1_CONTENT.problemKicker}</p>
            <blockquote className="relative border-l-2 border-[var(--gold)] pl-4 font-display text-lg sm:text-xl lg:text-[1.28rem] xl:text-[1.48rem] leading-snug xl:leading-relaxed text-[var(--text)]">
              “{SLIDE1_CONTENT.problemQuote}”
            </blockquote>
          </div>
        </section>
      </div>
    </div>
  );
}

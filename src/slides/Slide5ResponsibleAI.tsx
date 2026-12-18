"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Shield, TrendingUp } from "lucide-react";
import {
  SLIDE5_RESPONSIBLE_AI,
  type BusinessValueMetric,
} from "@/content/responsible-ai";

function AnimatedMetricValue({ metric }: { metric: BusinessValueMetric }) {
  const prefersReducedMotion = useReducedMotion();
  const startVal = metric.id === "conversion" ? 1 : 0;
  const [value, setValue] = useState<number>(
    prefersReducedMotion ? metric.target : startVal
  );

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    let rafId = 0;
    const durationMs = 850;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      // Cubic ease-out for a smooth luxury settle
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(startVal + (metric.target - startVal) * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setValue(metric.target);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [metric.target, prefersReducedMotion, startVal]);

  const displayed = prefersReducedMotion
    ? metric.finalDisplay
    : `${metric.prefix}${
        metric.decimals > 0
          ? value.toFixed(metric.decimals)
          : Math.round(value)
      }${metric.suffix}`;

  return (
    <span className="font-code text-2xl sm:text-[1.75rem] xl:text-[2.2rem] font-semibold tracking-tight text-[var(--gold)] leading-none tabular-nums whitespace-nowrap">
      {displayed}
    </span>
  );
}

export function Slide5ResponsibleAI() {
  return (
    <div className="flex min-h-full flex-col justify-between gap-5 xl:gap-7 py-1">
      {/* Header */}
      <div className="space-y-1.5 shrink-0">
        <p className="label-kicker">{SLIDE5_RESPONSIBLE_AI.kicker}</p>
        <h2 className="font-display text-4xl sm:text-5xl xl:text-[3.5rem] leading-[1.04] tracking-tight text-[var(--text)]">
          {SLIDE5_RESPONSIBLE_AI.title}
        </h2>
      </div>

      {/* Two equal side-by-side cards with generous breathing room */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-2 gap-6 xl:gap-8 items-stretch">
        {/* LEFT CARD: Responsible AI & Risk */}
        <section
          aria-label={SLIDE5_RESPONSIBLE_AI.leftCard.heading}
          className="flex flex-col justify-between rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 xl:p-10"
        >
          <div className="flex items-center gap-3 border-b border-[var(--border)]/80 pb-4 mb-6">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--gold)]/35 bg-[var(--gold-soft)] text-[var(--gold)]">
              <Shield className="h-5 w-5" />
            </span>
            <h3 className="font-display text-2xl sm:text-3xl xl:text-[2rem] text-[var(--text)] leading-none">
              {SLIDE5_RESPONSIBLE_AI.leftCard.heading}
            </h3>
          </div>

          <div className="flex flex-1 flex-col justify-between gap-5 xl:gap-6">
            {SLIDE5_RESPONSIBLE_AI.leftCard.rows.map((row) => (
              <div
                key={row.risk}
                className="border-l-2 border-[var(--gold)]/45 pl-4 space-y-1"
              >
                <p className="text-sm sm:text-[15px] text-[var(--muted)] leading-snug">
                  {row.risk}
                </p>
                <p className="text-lg sm:text-xl xl:text-[1.35rem] font-semibold text-[var(--text)] leading-snug">
                  {row.guardrail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* RIGHT CARD: Business Value (2x2 Big Mono Gold Numbers) */}
        <section
          aria-label={SLIDE5_RESPONSIBLE_AI.rightCard.heading}
          className="flex flex-col justify-between rounded-[24px] border border-[var(--gold)]/35 bg-gradient-to-br from-[var(--card)] to-[#112124] p-6 sm:p-8 xl:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)]/80 pb-4 mb-6">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--gold)]/35 bg-[var(--gold-soft)] text-[var(--gold)]">
                <TrendingUp className="h-5 w-5" />
              </span>
              <h3 className="font-display text-2xl sm:text-3xl xl:text-[2rem] text-[var(--text)] leading-none">
                {SLIDE5_RESPONSIBLE_AI.rightCard.heading}
              </h3>
            </div>
            <span className="rounded-full border border-[var(--gold)]/40 bg-[var(--gold-soft)] px-3 py-1 font-code text-xs text-[var(--gold)]">
              {SLIDE5_RESPONSIBLE_AI.rightCard.badge}
            </span>
          </div>

          <div className="grid flex-1 grid-cols-1 sm:grid-cols-2 gap-5 xl:gap-6 content-center">
            {SLIDE5_RESPONSIBLE_AI.rightCard.metrics.map((metric) => (
              <div
                key={metric.id}
                className="flex flex-col justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)]/80 p-5 xl:p-6 gap-2.5"
              >
                <AnimatedMetricValue metric={metric} />
                <p className="text-sm sm:text-base xl:text-[17px] text-[var(--muted)] leading-snug">
                  {metric.caption}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Centred Footer Line */}
      <p className="text-center text-sm sm:text-base text-[var(--muted)] shrink-0 pt-1">
        {SLIDE5_RESPONSIBLE_AI.footerLine}
      </p>
    </div>
  );
}

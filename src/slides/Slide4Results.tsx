"use client";

import { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { TrendingUp, Sliders, ClipboardCheck, ChevronDown, ChevronUp } from "lucide-react";
import { SLIDE4_RESULTS } from "@/content/results";

export function Slide4Results() {
  const [showAssumptions, setShowAssumptions] = useState(false);

  return (
    <div className="flex h-full flex-col justify-between gap-3.5 min-h-0 overflow-y-auto lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)] pb-3 shrink-0">
        <div>
          <p className="label-kicker">{SLIDE4_RESULTS.kicker}</p>
          <h2 className="font-display text-3xl lg:text-[2.6rem] leading-tight text-[var(--text)] mt-0.5">
            {SLIDE4_RESULTS.title}
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/50 bg-[var(--gold-soft)] px-3.5 py-1 font-code text-[11px] font-medium text-[var(--gold)]">
            <TrendingUp className="h-3.5 w-3.5" /> {SLIDE4_RESULTS.badge}
          </span>
          <button
            type="button"
            onClick={() => setShowAssumptions((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-xs text-[var(--text)] hover:border-[var(--gold)]/50 transition-colors"
          >
            <Sliders className="h-3.5 w-3.5 text-[var(--gold)]" />
            Assumptions
            {showAssumptions ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* KPI Tiles (6 tiles) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 shrink-0">
        {SLIDE4_RESULTS.kpis.map((kpi) => (
          <div
            key={kpi.id}
            className={`rounded-2xl border p-3.5 flex flex-col justify-between ${
              kpi.highlight
                ? "border-[var(--gold)]/45 bg-gradient-to-br from-[var(--gold-soft)]/55 to-[var(--card)]"
                : "border-[var(--border)] bg-[var(--card)]"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs text-[var(--muted)] leading-snug">
                {kpi.label}
              </p>
              <span className="shrink-0 rounded bg-[var(--surface)] px-1.5 py-0.5 font-code text-[9px] uppercase text-[var(--gold)]">
                Projected
              </span>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="font-code text-base lg:text-lg font-semibold text-[var(--text)]">
                {kpi.after}
              </span>
              <span className="font-code text-[11px] text-[var(--muted)]">
                Before: {kpi.before}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts OR Assumptions Table */}
      {showAssumptions ? (
        <div className="flex-1 min-h-0 rounded-2xl border border-[var(--gold)]/35 bg-[var(--card)] p-4 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <p className="label-kicker text-[10px]">
              MODEL ASSUMPTIONS (ILLUSTRATIVE SINGLE-SHOWROOM PILOT)
            </p>
            <button
              type="button"
              onClick={() => setShowAssumptions(false)}
              className="text-xs text-[var(--gold)] hover:underline"
            >
              Show Charts
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {SLIDE4_RESULTS.assumptions.map((row) => (
              <div
                key={row.parameter}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3"
              >
                <p className="text-[11px] text-[var(--muted)]">{row.parameter}</p>
                <p className="mt-1 font-code text-sm font-semibold text-[var(--gold)]">
                  {row.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid flex-1 grid-cols-1 md:grid-cols-2 gap-3 min-h-[160px]">
          {/* Chart 1: Consultation Time */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3.5 flex flex-col">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-medium text-[var(--text)]">
                Consultation Time (minutes)
              </p>
              <span className="font-code text-[10px] text-[var(--ok)]">
                Projected −74%
              </span>
            </div>
            <div className="flex-1 min-h-[120px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[...SLIDE4_RESULTS.chartConsultation]}
                  margin={{ top: 8, right: 16, left: -18, bottom: 0 }}
                >
                  <XAxis
                    dataKey="stage"
                    tick={{ fill: "#8EA2A5", fontSize: 11 }}
                    axisLine={{ stroke: "#1F3438" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#8EA2A5", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0A1214",
                      border: "1px solid #C9A46A",
                      borderRadius: "12px",
                      fontSize: "12px",
                      color: "#ECE7DC",
                    }}
                  />
                  <Bar dataKey="minutes" radius={[8, 8, 0, 0]} barSize={54}>
                    <Cell fill="#334B50" />
                    <Cell fill="#C9A46A" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Redesign Conversion Share */}
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3.5 flex flex-col">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-medium text-[var(--text)]">
                Enquiry → Redesign Conversion (%)
              </p>
              <span className="font-code text-[10px] text-[var(--gold)]">
                Projected +1 in 5 buybacks
              </span>
            </div>
            <div className="flex-1 min-h-[120px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[...SLIDE4_RESULTS.chartConversion]}
                  margin={{ top: 8, right: 16, left: -18, bottom: 0 }}
                >
                  <XAxis
                    dataKey="stage"
                    tick={{ fill: "#8EA2A5", fontSize: 11 }}
                    axisLine={{ stroke: "#1F3438" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#8EA2A5", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0A1214",
                      border: "1px solid #C9A46A",
                      borderRadius: "12px",
                      fontSize: "12px",
                      color: "#ECE7DC",
                    }}
                  />
                  <Bar dataKey="ratePct" radius={[8, 8, 0, 0]} barSize={54}>
                    <Cell fill="#334B50" />
                    <Cell fill="#5FB38A" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Measurement footer */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
        <div className="flex items-start sm:items-center gap-2.5">
          <ClipboardCheck className="h-4 w-4 shrink-0 text-[var(--gold)] mt-0.5 sm:mt-0" />
          <p className="text-xs text-[var(--text)]/90 leading-snug">
            <strong className="text-[var(--gold)]">
              {SLIDE4_RESULTS.measurementPlan.title}:
            </strong>{" "}
            {SLIDE4_RESULTS.measurementPlan.summary}
          </p>
        </div>
      </div>
    </div>
  );
}

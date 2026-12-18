"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  CartesianGrid,
} from "recharts";
import {
  TrendingUp,
  Sliders,
  ClipboardCheck,
  ChevronDown,
  ChevronUp,
  Users,
  X,
} from "lucide-react";
import { SLIDE4_RESULTS } from "@/content/results";

export function Slide4Results() {
  const [showAssumptions, setShowAssumptions] = useState(false);
  const [profilesOpen, setProfilesOpen] = useState(false);

  const pilotMonthsM1toM6 = SLIDE4_RESULTS.pilotRamp.slice(1);

  useEffect(() => {
    if (!profilesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setProfilesOpen(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [profilesOpen]);

  return (
    <div className="flex min-h-full flex-col justify-between gap-3">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)] pb-2.5 shrink-0">
        <div>
          <p className="label-kicker">{SLIDE4_RESULTS.kicker}</p>
          <h2 className="font-display text-3xl lg:text-[2.45rem] leading-tight text-[var(--text)] mt-0.5">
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

      {/* 5 KPI Cards + Target Segment Card = 6 Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 shrink-0">
        {SLIDE4_RESULTS.kpis.map((kpi) => (
          <div
            key={kpi.id}
            className={`rounded-2xl border p-3 flex flex-col justify-between ${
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
            <div className="mt-2 flex items-baseline justify-between gap-2 flex-wrap">
              <span className="font-code text-sm lg:text-[15px] font-semibold text-[var(--text)]">
                {kpi.value}
              </span>
              <span className="font-code text-[11px] text-[var(--muted)]">
                {kpi.sublabel}
              </span>
            </div>
          </div>
        ))}

        {/* 6th Card: TARGET SEGMENT · ILLUSTRATIVE */}
        <div className="rounded-2xl border border-[var(--gold)]/50 bg-gradient-to-br from-[#191c18] to-[var(--card)] p-3 flex flex-col justify-between gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="label-kicker text-[9px] flex items-center gap-1">
              <Users className="h-3 w-3" /> {SLIDE4_RESULTS.targetSegment.label}
            </span>
            <button
              type="button"
              onClick={() => setProfilesOpen(true)}
              className="shrink-0 rounded-full border border-[var(--gold)]/50 bg-[var(--gold-soft)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--gold)] hover:bg-[var(--gold)] hover:text-[#0a1214] transition-colors"
            >
              {SLIDE4_RESULTS.targetSegment.buttonLabel}
            </button>
          </div>
          <div>
            <p className="text-xs lg:text-[13px] font-semibold text-[var(--text)] leading-snug">
              {SLIDE4_RESULTS.targetSegment.headline}
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--muted)] leading-snug">
              {SLIDE4_RESULTS.targetSegment.subline}
            </p>
          </div>
        </div>
      </div>

      {/* 6-Month Charts OR Assumptions Table */}
      {showAssumptions ? (
        <div className="flex-1 min-h-[175px] rounded-2xl border border-[var(--gold)]/35 bg-[var(--card)] p-4 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <p className="label-kicker text-[10px]">
              MODEL ASSUMPTIONS (ILLUSTRATIVE 6-MONTH BENGALURU STORE PILOT)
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
            {SLIDE4_RESULTS.assumptions.map((row, idx) => (
              <div
                key={row.parameter}
                className={`rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 ${
                  idx === 0 ? "sm:col-span-2 lg:col-span-3 border-[var(--gold)]/35" : ""
                }`}
              >
                <p className="text-[11px] text-[var(--muted)]">{row.parameter}</p>
                <p className="mt-1 font-code text-xs sm:text-sm font-semibold text-[var(--gold)] leading-snug">
                  {row.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-1.5 min-h-[185px]">
          <div className="grid flex-1 grid-cols-1 md:grid-cols-2 gap-3 min-h-[160px]">
            {/* Left Chart: Consultation time (M0–M6) with dashed target line at 10 min */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 flex flex-col">
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs font-medium text-[var(--text)]">
                  Consultation time (minutes)
                </p>
                <span className="font-code text-[10px] text-[var(--ok)]">
                  Target: 10 min (M6)
                </span>
              </div>
              <div className="flex-1 min-h-[130px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={[...SLIDE4_RESULTS.pilotRamp]}
                    margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="#1F3438"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: "#8EA2A5", fontSize: 11 }}
                      axisLine={{ stroke: "#1F3438" }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 40]}
                      tick={{ fill: "#8EA2A5", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      labelFormatter={(_label, payload) => {
                        const row = payload?.[0]?.payload as
                          | { monthLabel?: string; staffAdoptionPct?: number }
                          | undefined;
                        return row
                          ? `${row.monthLabel} · Adoption ${row.staffAdoptionPct}%`
                          : "";
                      }}
                      formatter={(val) => [`${val} min`, "Consultation time"]}
                      contentStyle={{
                        backgroundColor: "#0A1214",
                        border: "1px solid #C9A46A",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "#ECE7DC",
                      }}
                    />
                    <ReferenceLine
                      y={10}
                      stroke="#5FB38A"
                      strokeDasharray="5 4"
                      strokeWidth={1.5}
                      label={{
                        value: "10 min target",
                        position: "insideTopRight",
                        fill: "#5FB38A",
                        fontSize: 10,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="consultationMin"
                      stroke="#C9A46A"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#C9A46A", stroke: "#0A1214", strokeWidth: 1.5 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right Chart: Bars "Extra redesign orders / month" (left) + Gold line "Extra revenue, ₹ lakh" (right), M1–M6 */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 flex flex-col">
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="text-xs font-medium text-[var(--text)]">
                  Extra redesign orders / month &amp; revenue (₹ lakh)
                </p>
                <div className="flex items-center gap-2.5 font-code text-[10px]">
                  <span className="inline-flex items-center gap-1 text-[#5FB38A]">
                    <span className="h-2 w-2 rounded-sm bg-[#5FB38A]" /> Orders
                  </span>
                  <span className="inline-flex items-center gap-1 text-[var(--gold)]">
                    <span className="h-0.5 w-3 bg-[var(--gold)]" /> ₹ lakh
                  </span>
                </div>
              </div>
              <div className="flex-1 min-h-[130px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={[...pilotMonthsM1toM6]}
                    margin={{ top: 10, right: 6, left: -18, bottom: 0 }}
                  >
                    <CartesianGrid
                      stroke="#1F3438"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: "#8EA2A5", fontSize: 11 }}
                      axisLine={{ stroke: "#1F3438" }}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="left"
                      domain={[0, 28]}
                      tick={{ fill: "#8EA2A5", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      domain={[0, 8]}
                      tick={{ fill: "#C9A46A", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      labelFormatter={(_label, payload) => {
                        const row = payload?.[0]?.payload as
                          | { monthLabel?: string; staffAdoptionPct?: number }
                          | undefined;
                        return row
                          ? `${row.monthLabel} · Adoption ${row.staffAdoptionPct}%`
                          : "";
                      }}
                      formatter={(val, name) =>
                        name === "extraOrders"
                          ? [`${val} orders`, "Extra redesign orders / month"]
                          : [`₹${val} lakh`, "Extra revenue, ₹ lakh"]
                      }
                      contentStyle={{
                        backgroundColor: "#0A1214",
                        border: "1px solid #C9A46A",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "#ECE7DC",
                      }}
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="extraOrders"
                      fill="#5FB38A"
                      fillOpacity={0.82}
                      radius={[6, 6, 0, 0]}
                      barSize={26}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="extraRevenueLakh"
                      stroke="#C9A46A"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#C9A46A", stroke: "#0A1214", strokeWidth: 1.5 }}
                      activeDot={{ r: 6 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Subtitle under both charts */}
          <p className="text-center font-code text-[11px] text-[var(--muted)]">
            {SLIDE4_RESULTS.chartsSubtitle}
          </p>
        </div>
      )}

      {/* Measurement footer */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] px-4 py-2 flex items-start sm:items-center gap-2.5 shrink-0">
        <ClipboardCheck className="h-4 w-4 shrink-0 text-[var(--gold)] mt-0.5 sm:mt-0" />
        <p className="text-xs text-[var(--text)]/90 leading-snug">
          <strong className="text-[var(--gold)]">
            {SLIDE4_RESULTS.measurementPlan.title}:
          </strong>{" "}
          {SLIDE4_RESULTS.measurementPlan.summary}
        </p>
      </div>

      {/* 5 Target Profiles Overlay Modal */}
      {profilesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Target Segment Profiles"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setProfilesOpen(false)}
        >
          <div
            className="w-full max-w-4xl rounded-3xl border border-[var(--gold)]/40 bg-[var(--surface)] p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border)] pb-3">
              <div>
                <p className="label-kicker text-[10px]">
                  {SLIDE4_RESULTS.targetSegment.label}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl text-[var(--text)] mt-0.5">
                  {SLIDE4_RESULTS.targetSegment.headline}
                </h3>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  {SLIDE4_RESULTS.targetSegment.subline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProfilesOpen(false)}
                aria-label="Close target profiles"
                className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--muted)] hover:text-[var(--text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--card)]">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[var(--surface)] border-b border-[var(--border)] text-[10px] uppercase tracking-wider text-[var(--gold)]">
                  <tr>
                    <th className="px-3 py-2.5 w-10">#</th>
                    <th className="px-3 py-2.5">Gender</th>
                    <th className="px-3 py-2.5">Age</th>
                    <th className="px-3 py-2.5">Location</th>
                    <th className="px-3 py-2.5">Intent</th>
                    <th className="px-3 py-2.5">Example</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/60">
                  {SLIDE4_RESULTS.targetSegment.profiles.map((p) => (
                    <tr key={p.id} className="hover:bg-[var(--surface)]/50">
                      <td className="px-3 py-2.5 font-code text-[var(--gold)]">
                        {p.id}
                      </td>
                      <td className="px-3 py-2.5 text-[var(--text)]">{p.gender}</td>
                      <td className="px-3 py-2.5 font-code text-[var(--text)]">
                        {p.age}
                      </td>
                      <td className="px-3 py-2.5 text-[var(--text)]">
                        {p.location}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`inline-block rounded-full border px-2.5 py-0.5 font-code text-[10px] ${
                            p.intent === "Redesign"
                              ? "border-[var(--gold)]/45 bg-[var(--gold-soft)] text-[var(--gold)]"
                              : "border-[var(--ok)]/45 bg-[var(--ok)]/10 text-[var(--ok)]"
                          }`}
                        >
                          {p.intent}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-[var(--text)]/90">
                        {p.example}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Variable definitions */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)]/70 p-3.5 space-y-1 text-[11px] text-[var(--muted)] leading-relaxed">
              {SLIDE4_RESULTS.targetSegment.variableDefinitions.map((v) => (
                <p key={v.term}>
                  <strong className="text-[var(--text)]">{v.term}:</strong>{" "}
                  {v.definition}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

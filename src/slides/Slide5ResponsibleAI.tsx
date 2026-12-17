"use client";

import { ShieldCheck, Cpu, Users } from "lucide-react";
import { SLIDE5_RESPONSIBLE_AI } from "@/content/responsible-ai";

interface Slide5ResponsibleAIProps {
  modelDisclosure: {
    brain: string;
    image: string;
    moderation: string;
  };
}

function badgeClass(level: "Low" | "Medium" | "High") {
  if (level === "High")
    return "border-[var(--bad)]/40 bg-[var(--bad)]/12 text-[var(--bad)]";
  if (level === "Medium")
    return "border-[var(--warn)]/40 bg-[var(--warn)]/12 text-[var(--warn)]";
  return "border-[var(--ok)]/40 bg-[var(--ok)]/12 text-[var(--ok)]";
}

export function Slide5ResponsibleAI({
  modelDisclosure,
}: Slide5ResponsibleAIProps) {
  return (
    <div className="flex h-full flex-col justify-between gap-2.5 min-h-0 overflow-y-auto lg:overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--border)] pb-2 shrink-0">
        <div>
          <p className="label-kicker">{SLIDE5_RESPONSIBLE_AI.kicker}</p>
          <h2 className="font-display text-3xl lg:text-4xl leading-none text-[var(--text)] mt-0.5">
            {SLIDE5_RESPONSIBLE_AI.title}
          </h2>
        </div>
        <p className="font-code text-[10px] text-[var(--muted)]">
          Brain: <span className="text-[var(--gold)]">{modelDisclosure.brain}</span>{" "}
          · Images:{" "}
          <span className="text-[var(--gold)]">{modelDisclosure.image}</span> ·
          Moderation:{" "}
          <span className="text-[var(--gold)]">{modelDisclosure.moderation}</span>{" "}
          (OpenAI API)
        </p>
      </div>

      {/* Top: 6 Principles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 shrink-0">
        {SLIDE5_RESPONSIBLE_AI.principles.map((p) => (
          <div
            key={p.title}
            className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[var(--text)] flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[var(--ok)]" />
                {p.title}
              </p>
              <span className="shrink-0 rounded bg-[var(--gold-soft)] px-1.5 py-0.5 font-code text-[9px] text-[var(--gold)]">
                {p.evidenceTag}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[var(--muted)] leading-snug">
              {p.built}
            </p>
          </div>
        ))}
      </div>

      {/* Middle: Risk Register Table */}
      <div className="flex-1 min-h-[150px] overflow-auto rounded-xl border border-[var(--border)] bg-[var(--card)]">
        <table className="w-full text-left border-collapse text-[11px]">
          <thead className="sticky top-0 bg-[var(--surface)] border-b border-[var(--border)] text-[10px] uppercase tracking-wider text-[var(--gold)]">
            <tr>
              <th className="px-3 py-1.5">Risk</th>
              <th className="px-2 py-1.5 w-20">Likelihood</th>
              <th className="px-2 py-1.5 w-20">Impact</th>
              <th className="px-3 py-1.5">Mitigation Built</th>
              <th className="px-3 py-1.5 w-28">Owner</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]/50">
            {SLIDE5_RESPONSIBLE_AI.riskRegister.map((r) => (
              <tr key={r.risk} className="hover:bg-[var(--surface)]/50">
                <td className="px-3 py-1.5 font-medium text-[var(--text)]">
                  {r.risk}
                </td>
                <td className="px-2 py-1.5">
                  <span
                    className={`inline-block rounded-full border px-2 py-0.2 font-code text-[10px] ${badgeClass(r.likelihood)}`}
                  >
                    {r.likelihood}
                  </span>
                </td>
                <td className="px-2 py-1.5">
                  <span
                    className={`inline-block rounded-full border px-2 py-0.2 font-code text-[10px] ${badgeClass(r.impact)}`}
                  >
                    {r.impact}
                  </span>
                </td>
                <td className="px-3 py-1.5 text-[var(--muted)] leading-snug">
                  {r.mitigation}
                </td>
                <td className="px-3 py-1.5 font-code text-[10px] text-[var(--text)]/90">
                  {r.owner}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bottom: What AI Does / What People Do + Regulatory Footnote */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 shrink-0">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2">
          <p className="label-kicker text-[9px] flex items-center gap-1.5 mb-1">
            <Cpu className="h-3 w-3" /> WHAT THE AI DOES
          </p>
          <p className="text-[11px] text-[var(--muted)] leading-snug">
            {SLIDE5_RESPONSIBLE_AI.aiBoundary.aiDoes.join(" · ")}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--gold)]/35 bg-[var(--card)] px-3 py-2">
          <p className="label-kicker text-[9px] flex items-center gap-1.5 mb-1">
            <Users className="h-3 w-3" /> WHAT PEOPLE DO (MANDATORY SIGN-OFF)
          </p>
          <p className="text-[11px] text-[var(--text)]/90 leading-snug">
            {SLIDE5_RESPONSIBLE_AI.aiBoundary.peopleDo.join(" · ")}
          </p>
        </div>
      </div>

      <p className="text-[10px] text-[var(--muted)]/85 leading-snug shrink-0">
        {SLIDE5_RESPONSIBLE_AI.regulatoryFootnotes.join(" | ")}
      </p>
    </div>
  );
}

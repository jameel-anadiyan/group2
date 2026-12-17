"use client";

import { useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  ExternalLink,
  FileCheck2,
  Clock,
  Fingerprint,
} from "lucide-react";
import type { Product } from "@/lib/schema";

interface AuditTrail {
  lookupTime: string;
  normalizedQuery: string;
  matchedFields: string[];
  reportFileChecksumSha256: string | null;
  imageChecksumSha256: string | null;
  registrySizeChecked: number;
}

interface VerifyResponse {
  status: "matched" | "not_found";
  normalizedInput: string;
  isDemoRecord?: boolean;
  product?: Product;
  summary?: string;
  nextSteps?: string[];
  auditTrail: AuditTrail;
}

interface VerifyTabProps {
  activeProduct: Product | null;
  demoMode: boolean;
  onProductVerified: (product: Product) => void;
}

export function VerifyTab({
  activeProduct,
  demoMode,
  onProductVerified,
}: VerifyTabProps) {
  const [query, setQuery] = useState(
    activeProduct ? activeProduct.labReport.reportNumber : ""
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runVerify(reportNumber: string) {
    const trimmed = reportNumber.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportNumber: trimmed, demoMode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Verification lookup failed.");
      } else {
        setResult(data as VerifyResponse);
        if (data.status === "matched" && data.product) {
          onProductVerified(data.product as Product);
        }
      }
    } catch {
      setError("Network error running verification lookup.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-full flex-col gap-3 min-h-0 overflow-y-auto pr-1">
      {/* Code-only Search Bar (no pre-shown demo data) */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-2">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") void runVerify(query);
              }}
              placeholder="Type a gemmological laboratory report number to verify..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 py-2 font-code text-xs text-[var(--text)] focus:border-[var(--gold)] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => void runVerify(query)}
            disabled={loading || !query.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--gold)] px-4 py-2 text-xs font-semibold text-[#0a1214] hover:brightness-105 disabled:opacity-45"
          >
            <ShieldCheck className="h-4 w-4" />
            {loading ? "Checking..." : "Verify Report"}
          </button>
        </div>
        <p className="text-[11px] text-[var(--muted)]">
          Deterministic registry check — no records are shown until a valid
          report code is typed. Unknown codes always return{" "}
          <span className="text-[var(--bad)] font-medium">Not verified</span>.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-[var(--bad)]/45 bg-[var(--bad)]/10 px-4 py-2.5 text-xs text-[var(--bad)]">
          {error}
        </div>
      )}

      {/* Result Area */}
      {!result ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)]/40 p-6 text-center">
          <ShieldCheck className="h-8 w-8 text-[var(--ok)]/80 mb-2" />
          <p className="font-display text-2xl text-[var(--text)]">
            Enter a Laboratory Report Code to Verify
          </p>
          <p className="mt-1 max-w-md text-xs text-[var(--muted)]">
            Type any laboratory report number above and press Enter. Verification
            is strictly deterministic against the registry with full SHA-256
            audit logging.
          </p>
        </div>
      ) : result.status === "matched" && result.product ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
          {/* Matched main card */}
          <div className="lg:col-span-8 rounded-2xl border border-[var(--ok)]/45 bg-gradient-to-br from-[#0e221d] to-[var(--card)] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--ok)]/15 text-[var(--ok)]">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[var(--ok)]">
                    Matched in Aurelia registry
                  </p>
                  <p className="font-code text-[11px] text-[var(--muted)]">
                    {result.product.labReport.lab} ·{" "}
                    {result.product.labReport.reportNumber}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {result.isDemoRecord && (
                  <span className="rounded-full border border-[var(--warn)]/45 bg-[var(--warn)]/15 px-2.5 py-0.5 font-code text-[10px] font-medium text-[var(--warn)]">
                    Demo record (placeholder #)
                  </span>
                )}
                {result.product.labReport.publicCheckUrl && (
                  <a
                    href={result.product.labReport.publicCheckUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] text-[var(--gold)] hover:border-[var(--gold)]"
                  >
                    Lab Check Portal <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            {result.summary && (
              <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/75 p-3 text-xs text-[var(--text)]/95 leading-relaxed">
                {result.summary}
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  Metal
                </p>
                <p className="mt-0.5 text-xs font-medium text-[var(--text)]">
                  {result.product.metal.karat} {result.product.metal.colour}{" "}
                  {result.product.metal.type}
                </p>
                <p className="font-code text-[10px] text-[var(--muted)]">
                  Purity {result.product.metal.purityPct ?? "—"}%
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  Weights
                </p>
                <p className="mt-0.5 font-code text-xs text-[var(--text)]">
                  {result.product.weights.netMetalG ?? "—"} g net
                </p>
                <p className="font-code text-[10px] text-[var(--muted)]">
                  {result.product.weights.grossG ?? "—"} g gross ·{" "}
                  {result.product.weights.totalStoneCt ?? "—"} ct
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  Issue Date
                </p>
                <p className="mt-0.5 font-code text-xs text-[var(--text)]">
                  {result.product.labReport.issueDate ?? "Pending PDF"}
                </p>
                <p className="text-[10px] text-[var(--muted)]">
                  File:{" "}
                  {result.product.labReport.fileExists
                    ? "On record"
                    : "Not uploaded yet"}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                  Association Ref
                </p>
                <p className="mt-0.5 text-xs text-[var(--text)]">
                  {result.product.association.name ?? "Pending partner ID"}
                </p>
                <p className="font-code text-[10px] text-[var(--muted)]">
                  {result.product.association.memberOrRefId ?? "Q1 open"}
                </p>
              </div>
            </div>

            {/* Stones table */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-[var(--gold)] mb-1.5">
                Certified Stone Breakdown
              </p>
              <div className="space-y-1">
                {result.product.stones.map((s, idx) => (
                  <div
                    key={idx}
                    className="flex flex-wrap items-center justify-between gap-2 text-xs border-b last:border-b-0 border-[var(--border)]/60 pb-1 last:pb-0"
                  >
                    <span className="font-medium text-[var(--text)] capitalize">
                      {s.type}
                    </span>
                    <span className="font-code text-[11px] text-[var(--muted)]">
                      Qty: {s.count ?? "—"} · {s.caratTotal ?? "—"} ct ·{" "}
                      {s.clarity ?? "—"} / {s.colour ?? "—"} ·{" "}
                      {s.natural === true
                        ? "Natural"
                        : s.natural === false
                          ? "Lab-grown"
                          : "Origin unstated"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Audit Trail panel */}
          <div className="lg:col-span-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
            <p className="label-kicker text-[10px] flex items-center gap-1.5">
              <FileCheck2 className="h-3.5 w-3.5" /> VERIFICATION AUDIT TRAIL
            </p>
            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl bg-[var(--surface)] p-2.5">
                <p className="text-[10px] text-[var(--muted)] flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Lookup Timestamp (UTC)
                </p>
                <p className="font-code text-[11px] text-[var(--text)] mt-0.5 break-all">
                  {result.auditTrail.lookupTime}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--surface)] p-2.5">
                <p className="text-[10px] text-[var(--muted)]">
                  Normalized Query
                </p>
                <p className="font-code text-[11px] text-[var(--gold)] mt-0.5">
                  {result.auditTrail.normalizedQuery}
                </p>
              </div>
              <div className="rounded-xl bg-[var(--surface)] p-2.5">
                <p className="text-[10px] text-[var(--muted)]">Matched Fields</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  {result.auditTrail.matchedFields.map((f) => (
                    <span
                      key={f}
                      className="rounded bg-[var(--card)] px-1.5 py-0.5 font-code text-[10px] text-[var(--ok)]"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-[var(--surface)] p-2.5">
                <p className="text-[10px] text-[var(--muted)] flex items-center gap-1">
                  <Fingerprint className="h-3 w-3" /> SHA-256 Record Checksum
                </p>
                <p className="font-code text-[10px] text-[var(--muted)] mt-0.5 break-all">
                  {result.auditTrail.reportFileChecksumSha256 ??
                    (result.auditTrail.imageChecksumSha256
                      ? `Photo SHA-256: ${result.auditTrail.imageChecksumSha256.slice(0, 28)}…`
                      : "Pending report PDF upload")}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Not Found — Honest Unverified State */
        <div className="rounded-2xl border border-[var(--bad)]/50 bg-gradient-to-br from-[#271314] to-[var(--card)] p-5 space-y-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--bad)]/15 text-[var(--bad)]">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-2xl text-[var(--bad)]">
                Not found in our registry — not verified
              </h3>
              <p className="mt-1 text-xs text-[var(--text)]/85">
                Report number{" "}
                <span className="font-code text-[var(--gold)]">
                  {result.normalizedInput}
                </span>{" "}
                did not match any of the {result.auditTrail.registrySizeChecked}{" "}
                records in Aurelia Jewel AI. Per our Responsible AI policy, no
                record is invented or inferred.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 space-y-2">
            <p className="label-kicker text-[10px]">REQUIRED NEXT STEPS</p>
            <ul className="space-y-1.5 text-xs text-[var(--text)]/90">
              {(result.nextSteps ?? []).map((step, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-code text-[var(--warn)]">0{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="font-code text-[10px] text-[var(--muted)]">
            Audit timestamp: {result.auditTrail.lookupTime} · Checked{" "}
            {result.auditTrail.registrySizeChecked} registry records · Verdict:
            deterministic code (no AI used)
          </p>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  Download,
  Printer,
  Shield,
  FileText,
} from "lucide-react";
import type { Product } from "@/lib/schema";

export type NoteCategory = "General" | "Verification" | "Valuation" | "Redesign";

export interface ConsultationNote {
  id: string;
  productId: string;
  category: NoteCategory;
  text: string;
  createdAt: string;
}

const CATEGORIES: NoteCategory[] = [
  "General",
  "Verification",
  "Valuation",
  "Redesign",
];

interface NotesTabProps {
  product: Product;
  notes: ConsultationNote[];
  onAddNote: (category: NoteCategory, text: string) => void;
  onDeleteNote: (id: string) => void;
}

export function NotesTab({
  product,
  notes,
  onAddNote,
  onDeleteNote,
}: NotesTabProps) {
  const [category, setCategory] = useState<NoteCategory>("Redesign");
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<NoteCategory | "All">("All");

  const filtered = notes.filter(
    (n) =>
      n.productId === product.id &&
      (filter === "All" || n.category === filter)
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    onAddNote(category, text.trim());
    setText("");
  }

  function exportMarkdownDossier() {
    const productNotes = notes.filter((n) => n.productId === product.id);
    const mdLines = [
      `# Aurelia Verify — Consultation Dossier`,
      "",
      `- **Product:** ${product.id} — ${product.name} (${product.category})`,
      `- **Metal:** ${product.metal.karat} ${product.metal.colour} ${product.metal.type} (${product.weights.netMetalG} g net)`,
      `- **Lab Report:** ${product.labReport.lab} \`${product.labReport.reportNumber}\`${product.labReport.isDemoNumber ? " (Demo record)" : ""}`,
      `- **Exported:** ${new Date().toISOString()}`,
      "",
      "## Consultation Notes",
      "",
      ...(productNotes.length === 0
        ? ["_No consultation notes recorded yet._"]
        : productNotes.map(
            (n) =>
              `- **[${n.category}]** (${new Date(n.createdAt).toLocaleString()}): ${n.text}`
          )),
      "",
      "---",
      "_Notice: Notes are stored locally in browser localStorage only (no personal data stored server-side). Redesigns are AI-generated concepts; final quotes require physical valuer sign-off._",
    ];

    const blob = new Blob([mdLines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aurelia-dossier-${product.id}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex h-full flex-col gap-3 min-h-0">
      {/* Add note form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-2.5 shrink-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] transition-colors ${
                  category === cat
                    ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)]"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportMarkdownDossier}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--gold)]/45 bg-[var(--gold-soft)] px-2.5 py-1 text-[11px] text-[var(--gold)] hover:brightness-110"
            >
              <Download className="h-3.5 w-3.5" /> Export Dossier (.md)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] text-[var(--muted)] hover:text-[var(--text)]"
            >
              <Printer className="h-3.5 w-3.5" /> Print / PDF
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Add a ${category.toLowerCase()} note for ${product.id} (${product.name})...`}
            className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text)] focus:border-[var(--gold)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--gold)] px-4 py-2 text-xs font-semibold text-[#0a1214] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" /> Save Note
          </button>
        </div>
      </form>

      {/* Filter + Notes list */}
      <div className="flex-1 min-h-0 flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2.5 mb-2.5">
          <div className="flex items-center gap-1.5">
            {(["All", ...CATEGORIES] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-md px-2 py-0.5 text-[11px] ${
                  filter === f
                    ? "bg-[var(--gold-soft)] text-[var(--gold)] font-medium"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] text-[var(--muted)]">
            <Shield className="h-3 w-3 text-[var(--ok)]" /> Stored locally in browser
            localStorage (zero server PII)
          </span>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2">
          {filtered.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-8 text-[var(--muted)]">
              <FileText className="h-6 w-6 opacity-60 mb-2" />
              <p className="text-xs">
                No notes yet for {product.id}. Add staff remarks above or ask
                the AI assistant to save one.
              </p>
            </div>
          ) : (
            filtered.map((n) => (
              <div
                key={n.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[10px] font-medium text-[var(--gold)]">
                      {n.category}
                    </span>
                    <span className="font-code text-[10px] text-[var(--muted)]">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text)] leading-relaxed">
                    {n.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteNote(n.id)}
                  aria-label="Delete note"
                  className="shrink-0 rounded-lg p-1 text-[var(--muted)] hover:text-[var(--bad)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

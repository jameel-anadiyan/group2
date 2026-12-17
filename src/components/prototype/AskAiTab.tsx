"use client";

import { useRef, useState } from "react";
import { Send, Bot, Wrench, CheckCircle2, AlertCircle } from "lucide-react";
import type { Product } from "@/lib/schema";
import type { ConsultationNote } from "@/components/prototype/NotesTab";

interface ToolTrace {
  name: string;
  summary?: string;
}

interface ChatItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  tools?: ToolTrace[];
}

interface AskAiTabProps {
  product: Product;
  demoMode: boolean;
  rate24kInr: number;
  currency: "INR" | "USD";
  recentNotes: ConsultationNote[];
  onNoteAddedByAi: (note: {
    productId: string;
    category: ConsultationNote["category"];
    text: string;
  }) => void;
}

const SUGGESTED_PROMPTS = [
  "Why is exchange higher than cash?",
  "Verify DEMO-IGI-0003",
  "Verify IGI-999999",
  "Which pieces have a ruby?",
  "Tell me about P99",
];

export function AskAiTab({
  product,
  demoMode,
  rate24kInr,
  currency,
  recentNotes,
  onNoteAddedByAi,
}: AskAiTabProps) {
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Hello! I am the Aurelia Verify showroom assistant grounded in our 10-product registry and deterministic valuation tools. Currently focused on **${product.id} — ${product.name}**. Ask me to verify a report number, explain exchange vs. cash valuation, search the catalogue, or save a consultation note.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const idCounterRef = useRef(0);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    setInput("");
    setError(null);
    idCounterRef.current += 1;
    const userMsg: ChatItem = {
      id: `u-${idCounterRef.current}`,
      role: "user",
      content: trimmed,
    };
    idCounterRef.current += 1;
    const assistantId = `a-${idCounterRef.current}`;
    const nextHistory = [...messages, userMsg];
    setMessages([
      ...nextHistory,
      { id: assistantId, role: "assistant", content: "", tools: [] },
    ]);
    setStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => m.id !== "welcome")
            .map((m) => ({ role: m.role, content: m.content })),
          activeProductId: product.id,
          rate24kInr,
          currency,
          recentNotes: recentNotes.slice(0, 5).map((n) => ({
            category: n.category,
            text: n.text,
          })),
          demoMode,
        }),
      });

      if (!res.ok || !res.body) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error ?? "Assistant request failed.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";

        for (const chunk of parts) {
          const line = chunk.trim();
          if (!line.startsWith("data:")) continue;
          const jsonStr = line.replace(/^data:\s*/, "");
          try {
            const ev = JSON.parse(jsonStr) as {
              type: string;
              name?: string;
              summary?: string;
              text?: string;
              error?: string;
              note?: {
                productId: string;
                category: ConsultationNote["category"];
                text: string;
              };
            };

            if (ev.type === "tool_call" && ev.name) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        tools: [...(m.tools ?? []), { name: ev.name! }],
                      }
                    : m
                )
              );
            } else if (ev.type === "tool_result" && ev.name) {
              setMessages((prev) =>
                prev.map((m) => {
                  if (m.id !== assistantId) return m;
                  const updated = [...(m.tools ?? [])];
                  for (let i = updated.length - 1; i >= 0; i--) {
                    if (updated[i].name === ev.name && !updated[i].summary) {
                      updated[i] = { ...updated[i], summary: ev.summary };
                      break;
                    }
                  }
                  return { ...m, tools: updated };
                })
              );
            } else if (ev.type === "note_added" && ev.note) {
              onNoteAddedByAi(ev.note);
            } else if (ev.type === "delta" && ev.text) {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: m.content + ev.text }
                    : m
                )
              );
            } else if (ev.type === "error" && ev.error) {
              setError(ev.error);
            }
          } catch {
            // Ignore malformed SSE chunk
          }
        }
        endRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    } catch (err) {
      setError((err as Error).message);
      setMessages((prev) => prev.filter((m) => m.id !== assistantId));
    } finally {
      setStreaming(false);
    }
  }

  return (
    <div className="flex h-full flex-col gap-3 min-h-0">
      {/* Quick prompt chips */}
      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
        <span className="text-[10px] uppercase tracking-wider text-[var(--muted)] mr-1">
          Try asking:
        </span>
        {SUGGESTED_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={streaming}
            onClick={() => void sendMessage(q)}
            className="rounded-full border border-[var(--border)] bg-[var(--card)] px-3 py-1 text-[11px] text-[var(--text)]/90 hover:border-[var(--gold)]/55 hover:text-[var(--gold)] transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat transcript */}
      <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col gap-1.5 ${
              m.role === "user" ? "items-end" : "items-start"
            }`}
          >
            {/* Tool call trace pills */}
            {m.tools && m.tools.length > 0 && (
              <div className="flex flex-wrap gap-1.5 max-w-[85%]">
                {m.tools.map((t, idx) => (
                  <span
                    key={`${t.name}-${idx}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--gold)]/35 bg-[var(--gold-soft)]/70 px-2.5 py-0.5 font-code text-[10px] text-[var(--gold)]"
                  >
                    {t.summary ? (
                      <CheckCircle2 className="h-3 w-3 text-[var(--ok)]" />
                    ) : (
                      <Wrench className="h-3 w-3 animate-pulse" />
                    )}
                    <span>{t.name}</span>
                    {t.summary && (
                      <span className="text-[var(--text)]/80 font-sans">
                        · {t.summary}
                      </span>
                    )}
                  </span>
                ))}
              </div>
            )}

            <div
              className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                m.role === "user"
                  ? "bg-[var(--gold)] text-[#0a1214] font-medium"
                  : "border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              {m.role === "assistant" && (
                <div className="mb-1 flex items-center gap-1.5 text-[10px] text-[var(--gold)] font-code">
                  <Bot className="h-3 w-3" /> AURELIA BRAIN (TOOL-GROUNDED)
                </div>
              )}
              {m.content || (streaming ? "Thinking..." : "")}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--bad)]/45 bg-[var(--bad)]/10 px-3 py-1.5 text-xs text-[var(--bad)]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Input form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask anything about ${product.id} (${product.name}) or verify a report...`}
          className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-xs text-[var(--text)] focus:border-[var(--gold)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={streaming || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--gold)] px-4 py-2.5 text-xs font-semibold text-[#0a1214] hover:brightness-105 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" /> Send
        </button>
      </form>
    </div>
  );
}

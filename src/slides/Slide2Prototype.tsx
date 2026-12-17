"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Sparkles,
  ShieldCheck,
  Scale,
  Bot,
  StickyNote,
  Search,
  X,
} from "lucide-react";
import type { Concept, Product } from "@/lib/schema";
import { getValuationConfig } from "@/lib/valuation";
import {
  RedesignTab,
  type GeneratedConceptItem,
  type UploadedJewelleryPhoto,
} from "@/components/prototype/RedesignTab";
import { VerifyTab } from "@/components/prototype/VerifyTab";
import { ValueTab } from "@/components/prototype/ValueTab";
import { AskAiTab } from "@/components/prototype/AskAiTab";
import {
  NotesTab,
  type ConsultationNote,
  type NoteCategory,
} from "@/components/prototype/NotesTab";

type PrototypeTab = "redesign" | "verify" | "value" | "ask" | "notes";

const TAB_ITEMS: Array<{
  id: PrototypeTab;
  label: string;
  icon: typeof Sparkles;
}> = [
  { id: "redesign", label: "Redesign", icon: Sparkles },
  { id: "verify", label: "Verify", icon: ShieldCheck },
  { id: "value", label: "Value", icon: Scale },
  { id: "ask", label: "Ask AI", icon: Bot },
  { id: "notes", label: "Notes", icon: StickyNote },
];

const NOTES_STORAGE_KEY = "aurelia_verify_consultation_notes_v1";

interface Slide2PrototypeProps {
  demoMode: boolean;
  defaultRate24kInr: number;
  openPasscodeModal: () => void;
}

export function Slide2Prototype({
  demoMode,
  defaultRate24kInr,
  openPasscodeModal,
}: Slide2PrototypeProps) {
  // ZERO demo data shown initially — populated ONLY when user types a code or uploads an image
  const [loadedProduct, setLoadedProduct] = useState<Product | null>(null);
  const [uploadedPhoto, setUploadedPhoto] =
    useState<UploadedJewelleryPhoto | null>(null);

  // Code lookup input state
  const [codeInput, setCodeInput] = useState("");
  const [lookupBusy, setLookupBusy] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<PrototypeTab>("redesign");

  // Redesign studio state
  const [directionId, setDirectionId] = useState<string>("royal-heritage");
  const [redesignNotes, setRedesignNotes] = useState<string>("");
  const [backdrop, setBackdrop] = useState<"deep charcoal" | "warm ivory">(
    "deep charcoal"
  );
  const [fastMode, setFastMode] = useState<boolean>(true);
  const [concepts, setConcepts] = useState<GeneratedConceptItem[]>([]);
  const [briefLoading, setBriefLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [redesignError, setRedesignError] = useState<string | null>(null);

  // Valuation state
  const config = getValuationConfig();
  const [rate24kInr, setRate24kInr] = useState<number>(
    defaultRate24kInr || config.defaultRate24kInrPerG
  );
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [stoneOverrideByProduct, setStoneOverrideByProduct] = useState<
    Record<string, number | null>
  >({});
  const [selectedConceptId, setSelectedConceptId] = useState<
    Concept["id"] | null
  >("B");

  // Notes (localStorage only — zero server PII)
  const [notes, setNotes] = useState<ConsultationNote[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setNotes(parsed);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const persistNotes = useCallback((next: ConsultationNote[]) => {
    setNotes(next);
    try {
      window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }, []);

  async function handleCodeLookup(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = codeInput.trim();
    if (!trimmed) return;
    setLookupBusy(true);
    setLookupError(null);
    try {
      const res = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLookupError(data.error ?? "Lookup failed.");
        return;
      }
      if (!data.found) {
        setLoadedProduct(null);
        setLookupError(
          data.message ?? `Code "${trimmed}" is not in our registry.`
        );
        return;
      }
      setLoadedProduct(data.product as Product);
      setUploadedPhoto(null);
      setConcepts([]);
      setRedesignError(null);
    } catch {
      setLookupError("Network error looking up code.");
    } finally {
      setLookupBusy(false);
    }
  }

  function handleUploadPhoto(photo: UploadedJewelleryPhoto | null) {
    setUploadedPhoto(photo);
    if (photo) {
      setLoadedProduct(null);
      setCodeInput("");
      setLookupError(null);
    }
    setConcepts([]);
    setRedesignError(null);
  }

  function clearLoadedCode() {
    setLoadedProduct(null);
    setCodeInput("");
    setLookupError(null);
    setConcepts([]);
    setRedesignError(null);
  }

  const fetchOneConceptImage = useCallback(
    async (
      source: { productId?: string; uploadedImageBase64?: string },
      dirId: string,
      concept: Concept,
      stoneCountCorrection = false
    ) => {
      setConcepts((prev) =>
        prev.map((item) =>
          item.concept.id === concept.id
            ? { ...item, loading: true, error: undefined }
            : item
        )
      );

      try {
        const res = await fetch("/api/redesign/image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: source.productId,
            uploadedImageBase64: source.uploadedImageBase64,
            directionId: dirId,
            concept,
            backdrop,
            fast: fastMode,
            stoneCountCorrection,
            demoMode,
          }),
        });
        const data = await res.json();
        if (res.status === 401 && data.code === "PASSCODE_REQUIRED") {
          openPasscodeModal();
          throw new Error(data.error);
        }
        if (!res.ok) {
          throw new Error(data.error ?? "Image generation failed.");
        }

        setConcepts((prev) =>
          prev.map((item) =>
            item.concept.id === concept.id
              ? {
                  ...item,
                  loading: false,
                  imageBase64: data.imageBase64,
                  model: data.model,
                  source: data.source,
                }
              : item
          )
        );
      } catch (err) {
        setConcepts((prev) =>
          prev.map((item) =>
            item.concept.id === concept.id
              ? {
                  ...item,
                  loading: false,
                  error: (err as Error).message,
                }
              : item
          )
        );
      }
    },
    [backdrop, fastMode, demoMode, openPasscodeModal]
  );

  const handleGenerateRedesigns = useCallback(async () => {
    if (!uploadedPhoto && !loadedProduct) {
      setRedesignError("Upload a jewellery photo or type a product code first.");
      return;
    }

    setGenerating(true);
    setBriefLoading(true);
    setRedesignError(null);
    setConcepts([]);

    const sourcePayload = uploadedPhoto
      ? {
          uploadedImageBase64: uploadedPhoto.dataUrl,
          uploadedName: uploadedPhoto.fileName,
        }
      : { productId: loadedProduct!.id };

    try {
      const briefRes = await fetch("/api/redesign/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...sourcePayload,
          directionId,
          notes: redesignNotes,
          backdrop,
          demoMode,
        }),
      });
      const briefData = await briefRes.json();

      if (briefRes.status === 401 && briefData.code === "PASSCODE_REQUIRED") {
        openPasscodeModal();
        setRedesignError(briefData.error);
        return;
      }
      if (!briefRes.ok) {
        setRedesignError(briefData.error ?? "Failed to generate redesign brief.");
        return;
      }

      const conceptList = briefData.concepts as Concept[];
      setBriefLoading(false);
      setConcepts(
        conceptList.map((c) => ({
          concept: c,
          imageBase64: null,
          loading: true,
        }))
      );

      // Fire 3 parallel OpenAI images.edit calls anchored to the source photo
      await Promise.all(
        conceptList.map((c) =>
          fetchOneConceptImage(
            uploadedPhoto
              ? { uploadedImageBase64: uploadedPhoto.dataUrl }
              : { productId: loadedProduct!.id },
            directionId,
            c,
            false
          )
        )
      );
    } catch (err) {
      setRedesignError(
        err instanceof Error
          ? err.message
          : "Could not reach redesign service."
      );
    } finally {
      setBriefLoading(false);
      setGenerating(false);
    }
  }, [
    uploadedPhoto,
    loadedProduct,
    directionId,
    redesignNotes,
    backdrop,
    demoMode,
    openPasscodeModal,
    fetchOneConceptImage,
  ]);

  function addNote(productId: string, category: NoteCategory, text: string) {
    const entry: ConsultationNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId,
      category,
      text,
      createdAt: new Date().toISOString(),
    };
    persistNotes([entry, ...notes]);
  }

  function deleteNote(id: string) {
    persistNotes(notes.filter((n) => n.id !== id));
  }

  const activeNoteTargetId = loadedProduct?.id ?? "UPLOADED";
  const productNoteCount = notes.filter(
    (n) => n.productId === activeNoteTargetId
  ).length;

  return (
    <div className="flex h-full flex-col min-h-0 gap-3">
      {/* Top Bar: Priority Tabs + Optional Code Lookup Bar (NO preloaded demo data) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-1.5 shrink-0">
        {/* Tabs in exact priority order: Redesign · Verify · Value · Ask AI · Notes */}
        <div
          role="tablist"
          aria-label="Prototype features"
          className="flex flex-wrap items-center gap-1"
        >
          {TAB_ITEMS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-[var(--gold)] text-[#0a1214] shadow-sm"
                    : "text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--text)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
                {tab.id === "notes" && productNoteCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 font-code text-[10px] ${
                      active
                        ? "bg-[#0a1214]/20 text-[#0a1214]"
                        : "bg-[var(--gold-soft)] text-[var(--gold)]"
                    }`}
                  >
                    {productNoteCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Code Lookup Input — loads a registry piece ONLY when code is typed */}
        <form
          onSubmit={handleCodeLookup}
          className="flex items-center gap-1.5 flex-1 sm:flex-initial sm:min-w-[300px] lg:min-w-[340px]"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--muted)]" />
            <input
              type="text"
              value={codeInput}
              onChange={(e) => {
                setCodeInput(e.target.value);
                if (lookupError) setLookupError(null);
              }}
              placeholder="Enter product or lab report code..."
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-8 pr-7 py-1.5 font-code text-xs text-[var(--text)] placeholder:font-sans placeholder:text-[var(--muted)]/70 focus:border-[var(--gold)] focus:outline-none"
            />
            {(codeInput || loadedProduct) && (
              <button
                type="button"
                onClick={clearLoadedCode}
                title="Clear loaded code"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--text)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={lookupBusy || !codeInput.trim()}
            className="shrink-0 rounded-xl border border-[var(--gold)]/50 bg-[var(--gold-soft)] px-3 py-1.5 text-xs font-medium text-[var(--gold)] hover:bg-[var(--gold)] hover:text-[#0a1214] disabled:opacity-40 transition-colors"
          >
            {lookupBusy ? "..." : "Load Code"}
          </button>
        </form>
      </div>

      {lookupError && (
        <div className="rounded-xl border border-[var(--bad)]/45 bg-[var(--bad)]/10 px-3.5 py-1.5 text-xs text-[var(--bad)] shrink-0">
          {lookupError}
        </div>
      )}

      {/* Active Tab Stage */}
      <div className="flex-1 min-h-0">
        {activeTab === "redesign" && (
          <RedesignTab
            product={loadedProduct}
            uploadedPhoto={uploadedPhoto}
            onUploadPhoto={handleUploadPhoto}
            demoMode={demoMode}
            concepts={concepts}
            directionId={directionId}
            onDirectionChange={setDirectionId}
            notes={redesignNotes}
            onNotesChange={setRedesignNotes}
            backdrop={backdrop}
            onBackdropChange={setBackdrop}
            fastMode={fastMode}
            onFastModeChange={setFastMode}
            generating={generating}
            briefLoading={briefLoading}
            error={redesignError}
            onGenerate={() => void handleGenerateRedesigns()}
            onRegenerateOne={(c, correction) => {
              if (!uploadedPhoto && !loadedProduct) return;
              void fetchOneConceptImage(
                uploadedPhoto
                  ? { uploadedImageBase64: uploadedPhoto.dataUrl }
                  : { productId: loadedProduct!.id },
                directionId,
                c,
                correction
              );
            }}
            onApplyToValuation={(c) => {
              setSelectedConceptId(c.id);
              setActiveTab("value");
            }}
          />
        )}

        {activeTab === "verify" && (
          <VerifyTab
            activeProduct={loadedProduct}
            demoMode={demoMode}
            onProductVerified={(p) => {
              setLoadedProduct(p);
              setCodeInput(p.labReport.reportNumber);
              setUploadedPhoto(null);
            }}
          />
        )}

        {activeTab === "value" &&
          (loadedProduct ? (
            <ValueTab
              product={loadedProduct}
              demoMode={demoMode}
              rate24kInr={rate24kInr}
              onRateChange={setRate24kInr}
              currency={currency}
              onCurrencyChange={setCurrency}
              stoneValueOverrideInr={
                stoneOverrideByProduct[loadedProduct.id] ??
                loadedProduct.pricing.stoneValueInr
              }
              onStoneValueOverrideChange={(val) =>
                setStoneOverrideByProduct((prev) => ({
                  ...prev,
                  [loadedProduct.id]: val,
                }))
              }
              concepts={concepts}
              selectedConceptId={selectedConceptId}
              onSelectConceptId={setSelectedConceptId}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)]/45 p-8 text-center">
              <Scale className="h-8 w-8 text-[var(--gold)]/80 mb-2" />
              <h3 className="font-display text-2xl text-[var(--text)]">
                Enter a Product or Lab Report Code to Value
              </h3>
              <p className="mt-1 max-w-md text-xs text-[var(--muted)]">
                Valuation uses verified metal weights and purity from the
                registry. Type a code in the top-right box and click{" "}
                <strong className="text-[var(--gold)]">Load Code</strong> to
                calculate deterministic cash buyback and exchange credit.
              </p>
            </div>
          ))}

        {activeTab === "ask" &&
          (loadedProduct ? (
            <AskAiTab
              product={loadedProduct}
              demoMode={demoMode}
              rate24kInr={rate24kInr}
              currency={currency}
              recentNotes={notes.filter((n) => n.productId === loadedProduct.id)}
              onNoteAddedByAi={(n) => addNote(n.productId, n.category, n.text)}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)]/45 p-8 text-center">
              <Bot className="h-8 w-8 text-[var(--gold)]/80 mb-2" />
              <h3 className="font-display text-2xl text-[var(--text)]">
                Load a Code First to Ask the Registry Assistant
              </h3>
              <p className="mt-1 max-w-md text-xs text-[var(--muted)]">
                Type a product or lab report code in the bar above so the AI
                assistant can answer strictly from that verified record’s data
                and valuation tools.
              </p>
            </div>
          ))}

        {activeTab === "notes" &&
          (loadedProduct ? (
            <NotesTab
              product={loadedProduct}
              notes={notes}
              onAddNote={(cat, txt) => addNote(loadedProduct.id, cat, txt)}
              onDeleteNote={deleteNote}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)]/45 p-8 text-center">
              <StickyNote className="h-8 w-8 text-[var(--gold)]/80 mb-2" />
              <h3 className="font-display text-2xl text-[var(--text)]">
                Load a Code to Attach Consultation Notes
              </h3>
              <p className="mt-1 max-w-md text-xs text-[var(--muted)]">
                Enter a product or lab report code in the bar above to record
                and export a consultation dossier (stored locally in
                localStorage).
              </p>
            </div>
          ))}
      </div>
    </div>
  );
}

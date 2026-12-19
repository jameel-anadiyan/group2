"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Sparkles,
  ShieldCheck,
  Scale,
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
import {
  BACKUP_REDESIGN_CONCEPTS,
  BACKUP_UPLOADED_PHOTO,
} from "@/lib/backup-redesign";

type PrototypeTab = "redesign" | "verify" | "value";

const TAB_ITEMS: Array<{
  id: PrototypeTab;
  label: string;
  icon: typeof Sparkles;
}> = [
  { id: "redesign", label: "Redesign", icon: Sparkles },
  { id: "verify", label: "Verify", icon: ShieldCheck },
  { id: "value", label: "Value", icon: Scale },
];

interface Slide2PrototypeProps {
  demoMode: boolean;
  defaultRate24kInr: number;
  openPasscodeModal: () => void;
  backupTrigger?: number;
}

export function Slide2Prototype({
  demoMode,
  defaultRate24kInr,
  openPasscodeModal,
  backupTrigger = 0,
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

  const backupTimersRef = useRef<number[]>([]);
  const lastBackupTriggerRef = useRef<number>(backupTrigger);

  useEffect(() => {
    return () => {
      for (const id of backupTimersRef.current) {
        window.clearTimeout(id);
      }
      backupTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (backupTrigger === 0 || backupTrigger === lastBackupTriggerRef.current) {
      return;
    }
    lastBackupTriggerRef.current = backupTrigger;

    for (const id of backupTimersRef.current) {
      window.clearTimeout(id);
    }
    backupTimersRef.current = [];

    const runBackupReplay = () => {
      setActiveTab("redesign");
      setLoadedProduct(null);
      setCodeInput("");
      setLookupError(null);
      setDirectionId("modern-minimalist");
      setUploadedPhoto(BACKUP_UPLOADED_PHOTO);
      setRedesignError(null);
      setConcepts([]);
      setGenerating(true);
      setBriefLoading(true);

      const tBrief = window.setTimeout(() => {
        setBriefLoading(false);
        setConcepts(
          BACKUP_REDESIGN_CONCEPTS.map((item) => ({
            concept: item.concept,
            imageBase64: null,
            loading: true,
          }))
        );

        BACKUP_REDESIGN_CONCEPTS.forEach((item, idx) => {
          const tImg = window.setTimeout(() => {
            setConcepts((prev) =>
              prev.map((c) =>
                c.concept.id === item.concept.id
                  ? {
                      ...c,
                      loading: false,
                      imageBase64: item.imageUrl,
                      source: "backup",
                    }
                  : c
              )
            );
            if (idx === BACKUP_REDESIGN_CONCEPTS.length - 1) {
              setGenerating(false);
            }
          }, 1200 + idx * 750);
          backupTimersRef.current.push(tImg);
        });
      }, 1800);

      backupTimersRef.current.push(tBrief);
    };

    const tStart = window.setTimeout(runBackupReplay, 0);
    backupTimersRef.current.push(tStart);
  }, [backupTrigger]);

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

  return (
    <div className="flex h-full flex-col min-h-0 gap-3">
      {/* Top Bar: Core Tabs (Redesign · Verify · Value) + Code Lookup */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-1.5 shrink-0">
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
      </div>
    </div>
  );
}

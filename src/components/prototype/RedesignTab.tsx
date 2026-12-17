"use client";

import { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Download,
  Maximize2,
  SlidersHorizontal,
  RefreshCw,
  ArrowRight,
  X,
  CheckCircle2,
  AlertCircle,
  Upload,
  ImagePlus,
  Trash2,
  Zap,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Square,
  Radio,
  Cpu,
} from "lucide-react";
import type { Concept, Product } from "@/lib/schema";
import { DESIGN_DIRECTIONS } from "@/lib/redesign-demo";
import { SITE_META } from "@/content/site";
import { BeforeAfterSlider } from "@/components/prototype/BeforeAfterSlider";
import { downloadLabeledConceptImage } from "@/lib/download-labeled";

const QUICK_CHIPS = [
  "lighter for office wear",
  "add rose-gold accents",
  "reuse all stones",
  "convert ring to pendant",
];

export interface UploadedJewelleryPhoto {
  dataUrl: string;
  fileName: string;
}

export interface GeneratedConceptItem {
  concept: Concept;
  imageBase64: string | null;
  loading: boolean;
  error?: string;
  model?: string;
  source?: string;
}

interface RedesignTabProps {
  product: Product | null;
  uploadedPhoto: UploadedJewelleryPhoto | null;
  onUploadPhoto: (photo: UploadedJewelleryPhoto | null) => void;
  demoMode: boolean;
  concepts: GeneratedConceptItem[];
  directionId: string;
  onDirectionChange: (id: string) => void;
  notes: string;
  onNotesChange: (v: string) => void;
  backdrop: "deep charcoal" | "warm ivory";
  onBackdropChange: (b: "deep charcoal" | "warm ivory") => void;
  fastMode: boolean;
  onFastModeChange: (fast: boolean) => void;
  generating: boolean;
  briefLoading: boolean;
  error: string | null;
  onGenerate: () => void;
  onRegenerateOne: (concept: Concept, correction: boolean) => void;
  onApplyToValuation: (concept: Concept) => void;
}

export function RedesignTab({
  product,
  uploadedPhoto,
  onUploadPhoto,
  demoMode,
  concepts,
  directionId,
  onDirectionChange,
  notes,
  onNotesChange,
  backdrop,
  onBackdropChange,
  fastMode,
  onFastModeChange,
  generating,
  briefLoading,
  error,
  onGenerate,
  onRegenerateOne,
  onApplyToValuation,
}: RedesignTabProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [compareItem, setCompareItem] = useState<GeneratedConceptItem | null>(
    null
  );
  const [lightboxItem, setLightboxItem] = useState<GeneratedConceptItem | null>(
    null
  );
  const [expandedDetailsId, setExpandedDetailsId] = useState<string | null>(
    null
  );
  const [controlsExpanded, setControlsExpanded] = useState(false);
  const [layoutMode, setLayoutMode] = useState<"grid" | "spotlight">("grid");
  const [spotlightId, setSpotlightId] = useState<Concept["id"]>("A");
  const [elapsedSec, setElapsedSec] = useState(0);

  const anyImageLoading = concepts.some((c) => c.loading);
  const isApiBusy = generating || briefLoading || anyImageLoading;

  useEffect(() => {
    if (!isApiBusy) return;
    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startedAt) / 1000));
    }, 500);
    return () => {
      window.clearInterval(interval);
      setElapsedSec(0);
    };
  }, [isApiBusy]);

  const activeSourceImg = uploadedPhoto
    ? uploadedPhoto.dataUrl
    : product
      ? product.images.original
      : null;

  const activeSourceName = uploadedPhoto
    ? uploadedPhoto.fileName
    : product
      ? product.name
      : "";

  const stoneSummary = product
    ? product.stones
        .map(
          (s) =>
            `${s.count ?? "?"} ${s.type.split(" (")[0]} (${s.caratTotal ?? "—"} ct)`
        )
        .join(" + ")
    : null;

  const hasConcepts = concepts.length > 0;
  const completedImagesCount = concepts.filter((c) => Boolean(c.imageBase64)).length;
  const showCompactControls = hasConcepts && !controlsExpanded;

  const spotlightItem =
    concepts.find((c) => c.concept.id === spotlightId) ?? concepts[0] ?? null;

  function handleFile(file: File | null) {
    if (!file) return;
    setUploadError(null);

    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      setUploadError("Please upload a JPG, PNG, or WEBP jewellery photo.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Image is larger than 10 MB. Please choose a smaller photo.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUploadPhoto({ dataUrl: reader.result, fileName: file.name });
      }
    };
    reader.onerror = () => {
      setUploadError("Could not read the selected image file.");
    };
    reader.readAsDataURL(file);
  }

  function appendChip(chip: string) {
    if (notes.toLowerCase().includes(chip.toLowerCase())) return;
    onNotesChange(notes.trim() ? `${notes.trim()}, ${chip}` : chip);
  }

  const liveStageMessage = briefLoading
    ? elapsedSec < 3
      ? "Connecting to OpenAI GPT API..."
      : "GPT API Connected · Analysing gemstones & crafting 3 structured redesign briefs..."
    : `GPT Image API Connected · Rendering ${completedImagesCount} / 3 photorealistic redesigns in parallel...`;

  return (
    <div className="flex h-full flex-col gap-2.5 min-h-0 overflow-y-auto pr-0.5">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />

      {/* Compact Ribbon when 3 Big Tiles are visible */}
      {showCompactControls && activeSourceImg ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-[#f7f5f0] p-0.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeSourceImg}
                alt={activeSourceName}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-[var(--text)] truncate max-w-[160px] sm:max-w-[260px]">
                {activeSourceName}
              </p>
              <p className="font-code text-[10px] text-[var(--gold)]">
                {DESIGN_DIRECTIONS.find((d) => d.id === directionId)?.shortLabel} ·{" "}
                {fastMode ? "Fast" : "Studio HD"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[11px] text-[var(--muted)] hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              <Upload className="h-3 w-3" /> New Photo
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <div className="flex items-center gap-0.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setLayoutMode("grid")}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors ${
                  layoutMode === "grid"
                    ? "bg-[var(--gold-soft)] text-[var(--gold)] font-medium"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> 3 Tiles
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode("spotlight")}
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 transition-colors ${
                  layoutMode === "spotlight"
                    ? "bg-[var(--gold-soft)] text-[var(--gold)] font-medium"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                <Square className="h-3.5 w-3.5" /> Spotlight
              </button>
            </div>

            <button
              type="button"
              onClick={() => setControlsExpanded(true)}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[11px] text-[var(--text)] hover:border-[var(--gold)]/50"
            >
              Options <ChevronDown className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onGenerate}
              disabled={isApiBusy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--gold)] px-3.5 py-1.5 text-xs font-semibold text-[#0a1214] hover:brightness-105 disabled:opacity-50"
            >
              <Sparkles className={`h-3.5 w-3.5 ${isApiBusy ? "animate-spin" : ""}`} />
              {isApiBusy ? "GPT API Running..." : "Regenerate 3"}
            </button>
          </div>
        </div>
      ) : (
        /* Full Controls Strip */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-2.5 shrink-0">
          {/* Source Piece Card */}
          <div className="xl:col-span-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 flex flex-col justify-center">
            {activeSourceImg ? (
              <div className="flex gap-3 items-center">
                <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[#f7f5f0] p-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeSourceImg}
                    alt={activeSourceName}
                    className="h-full w-full object-contain"
                  />
                  <span className="absolute bottom-1 left-1 rounded bg-black/75 px-1.5 py-0.5 font-code text-[9px] text-[var(--gold)]">
                    {uploadedPhoto ? "UPLOADED" : product?.id}
                  </span>
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="rounded-full border border-[var(--gold)]/40 bg-[var(--gold-soft)] px-2 py-0.5 font-code text-[10px] text-[var(--gold)] truncate">
                      {uploadedPhoto
                        ? "Customer Upload"
                        : `${product?.labReport.lab} · ${product?.labReport.reportNumber}`}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload a different photo"
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-[10px] text-[var(--muted)] hover:border-[var(--gold)] hover:text-[var(--gold)]"
                      >
                        <Upload className="h-3 w-3" /> Change
                      </button>
                      {uploadedPhoto && (
                        <button
                          type="button"
                          onClick={() => onUploadPhoto(null)}
                          title="Remove uploaded photo"
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1 text-[var(--muted)] hover:text-[var(--bad)]"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <h3 className="font-display text-lg leading-tight text-[var(--text)] truncate">
                    {activeSourceName}
                  </h3>
                  {uploadedPhoto ? (
                    <p className="text-[11px] text-[var(--muted)] leading-snug">
                      Processed in memory only (no photo stored server-side).
                    </p>
                  ) : (
                    <>
                      <p className="text-[11px] text-[var(--muted)] leading-snug">
                        {product?.metal.karat} {product?.metal.colour}{" "}
                        {product?.metal.type} ·{" "}
                        <span className="font-code text-[var(--text)]">
                          {product?.weights.netMetalG} g
                        </span>{" "}
                        net · {stoneSummary}
                      </p>
                      <p className="text-[10px] text-[var(--muted)]/75 truncate">
                        {SITE_META.photoCredit}
                      </p>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  handleFile(e.dataTransfer.files?.[0] ?? null);
                }}
                className={`flex h-full min-h-[96px] w-full flex-col items-center justify-center rounded-xl border-2 border-dashed p-3 text-center transition-colors ${
                  dragActive
                    ? "border-[var(--gold)] bg-[var(--gold-soft)]/50"
                    : "border-[var(--gold)]/40 bg-[var(--surface)]/65 hover:border-[var(--gold)]"
                }`}
              >
                <ImagePlus className="h-6 w-6 text-[var(--gold)] mb-1" />
                <p className="text-xs font-semibold text-[var(--text)]">
                  Upload Jewellery Photo (JPG, PNG, WEBP)
                </p>
                <p className="text-[10px] text-[var(--muted)] mt-0.5">
                  Drag &amp; drop or click — jewellery only, no faces
                </p>
              </button>
            )}
          </div>

          {/* Direction Presets + Notes + Generate Button */}
          <div className="xl:col-span-7 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {DESIGN_DIRECTIONS.map((dir) => {
                const active = dir.id === directionId;
                return (
                  <button
                    key={dir.id}
                    type="button"
                    onClick={() => onDirectionChange(dir.id)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                      active
                        ? "border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--gold)]"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--gold)]/45 hover:text-[var(--text)]"
                    }`}
                  >
                    {dir.shortLabel}
                  </button>
                );
              })}

              <div className="ml-auto flex items-center gap-1.5">
                <div
                  title="Fast uses gpt-image-2.6-flare; HD uses gpt-image-2.6-sunburst"
                  className="flex items-center gap-0.5 rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5 text-[10px]"
                >
                  <button
                    type="button"
                    onClick={() => onFastModeChange(true)}
                    className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 transition-colors ${
                      fastMode
                        ? "bg-[var(--gold-soft)] text-[var(--gold)] font-medium"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    <Zap className="h-2.5 w-2.5" /> Fast
                  </button>
                  <button
                    type="button"
                    onClick={() => onFastModeChange(false)}
                    className={`rounded-full px-2 py-0.5 transition-colors ${
                      !fastMode
                        ? "bg-[var(--gold-soft)] text-[var(--gold)] font-medium"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    HD
                  </button>
                </div>

                <div className="flex items-center gap-0.5 rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => onBackdropChange("deep charcoal")}
                    className={`rounded-full px-2 py-0.5 transition-colors ${
                      backdrop === "deep charcoal"
                        ? "bg-[var(--gold-soft)] text-[var(--gold)]"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    Charcoal
                  </button>
                  <button
                    type="button"
                    onClick={() => onBackdropChange("warm ivory")}
                    className={`rounded-full px-2 py-0.5 transition-colors ${
                      backdrop === "warm ivory"
                        ? "bg-[#ece7dc] text-[#0a1214] font-medium"
                        : "text-[var(--muted)]"
                    }`}
                  >
                    Ivory
                  </button>
                </div>

                {hasConcepts && (
                  <button
                    type="button"
                    onClick={() => setControlsExpanded(false)}
                    title="Collapse controls for bigger tiles"
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1 text-[var(--muted)] hover:text-[var(--text)]"
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 space-y-1.5">
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => onNotesChange(e.target.value)}
                  placeholder="Optional design notes (e.g. lighter for office wear, convert ring to pendant)..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--text)] placeholder:text-[var(--muted)]/60 focus:border-[var(--gold)] focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => appendChip(chip)}
                      className="rounded-full border border-[var(--border)] bg-[var(--surface)]/70 px-2.5 py-0.5 text-[10px] text-[var(--muted)] hover:border-[var(--gold)]/40 hover:text-[var(--gold)] transition-colors"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setControlsExpanded(false);
                  onGenerate();
                }}
                disabled={isApiBusy || !activeSourceImg}
                className="shrink-0 self-start sm:self-stretch inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--gold)] px-4 py-2 text-xs font-semibold text-[#0a1214] shadow-[0_8px_24px_rgba(201,164,106,0.28)] hover:brightness-105 disabled:opacity-40 transition-all"
              >
                <Sparkles className={`h-4 w-4 ${isApiBusy ? "animate-spin" : ""}`} />
                <span>
                  {briefLoading
                    ? "GPT API Connecting..."
                    : isApiBusy
                      ? "GPT Image Rendering..."
                      : demoMode
                        ? "Generate 3 Redesigns (Demo)"
                        : "Generate 3 Redesigns"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIVE GPT API CONNECTING STATUS BAR */}
      {isApiBusy && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-[var(--ok)]/45 bg-gradient-to-r from-[#0c211d] via-[#0e1c21] to-[#19160f] px-4 py-2.5 shrink-0 space-y-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--ok)] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--ok)]" />
              </span>
              <Radio className="h-3.5 w-3.5 text-[var(--ok)] shrink-0" />
              <span className="font-code text-xs text-[var(--text)] truncate">
                {demoMode ? "Loading Offline Studio Demo Set..." : liveStageMessage}
              </span>
            </div>

            <div className="flex items-center gap-2 font-code text-[11px]">
              <span className="rounded-full border border-[var(--ok)]/40 bg-[var(--ok)]/10 px-2.5 py-0.5 text-[var(--ok)]">
                {briefLoading ? "STEP 1 / 2 · BRIEF" : `STEP 2 / 2 · ${completedImagesCount}/3 IMAGES`}
              </span>
              <span className="text-[var(--gold)]">
                {String(Math.floor(elapsedSec / 60)).padStart(2, "0")}:
                {String(elapsedSec % 60).padStart(2, "0")}s
              </span>
            </div>
          </div>

          {/* Pipeline pills */}
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-code">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ok)]/15 px-2 py-0.5 text-[var(--ok)]">
              <CheckCircle2 className="h-3 w-3" /> GPT API Connected
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
                briefLoading
                  ? "bg-[var(--gold-soft)] text-[var(--gold)] animate-pulse"
                  : "bg-[var(--ok)]/15 text-[var(--ok)]"
              }`}
            >
              <Cpu className="h-3 w-3" /> 1. Vision &amp; Stone Briefs
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 ${
                !briefLoading && anyImageLoading
                  ? "bg-[var(--gold-soft)] text-[var(--gold)] animate-pulse"
                  : completedImagesCount === 3
                    ? "bg-[var(--ok)]/15 text-[var(--ok)]"
                    : "bg-[var(--surface)] text-[var(--muted)]"
              }`}
            >
              <Sparkles className="h-3 w-3" /> 2. Parallel GPT Image Edit × 3
            </span>
          </div>
        </div>
      )}

      {/* Errors */}
      {(error || uploadError) && (
        <div className="flex items-center gap-2 rounded-xl border border-[var(--bad)]/45 bg-[var(--bad)]/10 px-3.5 py-2 text-xs text-[var(--bad)] shrink-0">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error ?? uploadError}</span>
        </div>
      )}

      {/* Main Stage */}
      {!activeSourceImg ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFile(e.dataTransfer.files?.[0] ?? null);
          }}
          className={`flex flex-1 min-h-[280px] flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
            dragActive
              ? "border-[var(--gold)] bg-[var(--gold-soft)]/35"
              : "border-[var(--border)] bg-[var(--card)]/50"
          }`}
        >
          <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border border-[var(--gold)]/45 bg-[var(--gold-soft)] text-[var(--gold)] mb-3.5">
            <Upload className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <h3 className="font-display text-2xl sm:text-3xl text-[var(--text)]">
            Upload a Jewellery Photo to Generate 3 Redesigns
          </h3>
          <p className="mt-2 max-w-lg text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
            Drop or select a photo of any ring, pendant, earrings, bangle, or
            necklace. Aurelia Jewel AI uses OpenAI vision &amp; image editing to
            produce <strong className="text-[var(--gold)]">3 photorealistic redesigns</strong>{" "}
            preserving the original stones — or type a registry code in the bar
            above to load a certified piece.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--gold)] px-5 py-2.5 text-xs font-semibold text-[#0a1214] shadow-[0_10px_28px_rgba(201,164,106,0.3)] hover:brightness-105 transition-all"
            >
              <ImagePlus className="h-4 w-4" /> Choose Jewellery Image
            </button>
          </div>
          <p className="mt-4 text-[10px] text-[var(--muted)]/80">
            Privacy by design: jewellery photos only (no faces). Uploaded photos
            are processed in memory and never stored server-side.
          </p>
        </div>
      ) : briefLoading && concepts.length === 0 ? (
        <div className="flex flex-1 min-h-[300px] flex-col items-center justify-center rounded-2xl border border-[var(--ok)]/40 bg-gradient-to-br from-[#0d1f1c] via-[var(--card)] to-[#15150f] p-6 sm:p-8 text-center gap-4">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 rounded-full border-2 border-[var(--ok)]/30 animate-ping" />
            <span className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[var(--gold)]/60 bg-[var(--gold-soft)] text-[var(--gold)]">
              <Cpu className="h-7 w-7 animate-pulse" />
            </span>
          </div>
          <div>
            <p className="label-kicker text-[11px] text-[var(--ok)]">
              OPENAI GPT API CONNECTING · LIVE SESSION
            </p>
            <h3 className="font-display text-2xl sm:text-3xl text-[var(--text)] mt-1">
              Analysing Gemstones &amp; Crafting 3 Redesign Concepts
            </h3>
            <p className="mt-1.5 max-w-md mx-auto text-xs text-[var(--muted)]">
              Inspecting your uploaded piece with OpenAI Vision to preserve
              stone layout, metal tone, and bench manufacturability before
              rendering 3 high-resolution image tiles.
            </p>
          </div>
          <div className="flex items-center gap-2 font-code text-xs text-[var(--gold)]">
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            <span>Elapsed: {elapsedSec}s</span>
          </div>
        </div>
      ) : concepts.length === 0 ? (
        <div className="flex flex-1 min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--gold)]/35 bg-[var(--card)]/45 p-6 text-center">
          <Sparkles className="h-8 w-8 text-[var(--gold)]/85 mb-2" />
          <p className="font-display text-2xl text-[var(--text)]">
            Photo Ready — {activeSourceName}
          </p>
          <p className="mt-1 max-w-md text-xs text-[var(--muted)]">
            Select your preferred design direction and optional notes above,
            then click{" "}
            <span className="text-[var(--gold)] font-medium">
              Generate 3 Redesigns
            </span>{" "}
            to create 3 large photorealistic AI design tiles.
          </p>
          <button
            type="button"
            onClick={onGenerate}
            disabled={isApiBusy}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--gold)] px-5 py-2.5 text-xs font-semibold text-[#0a1214] shadow-lg hover:brightness-105"
          >
            <Sparkles className="h-4 w-4" /> Generate 3 Redesigns Now
          </button>
        </div>
      ) : layoutMode === "spotlight" && spotlightItem ? (
        /* GIANT SPOTLIGHT TILE VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0">
          <div className="lg:col-span-8 relative rounded-2xl border border-[var(--gold)]/45 bg-[#091113] overflow-hidden flex items-center justify-center min-h-[320px] sm:min-h-[400px]">
            {spotlightItem.loading ? (
              <div className="flex flex-col items-center gap-2.5 text-xs text-[var(--muted)] p-6 text-center">
                <Radio className="h-6 w-6 text-[var(--ok)] animate-pulse" />
                <span className="font-code text-xs text-[var(--ok)]">
                  GPT IMAGE API CONNECTED
                </span>
                <span className="text-sm text-[var(--text)] font-medium">
                  Rendering Concept {spotlightItem.concept.id} ({elapsedSec}s)...
                </span>
              </div>
            ) : spotlightItem.imageBase64 ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={spotlightItem.imageBase64}
                alt={`${spotlightItem.concept.title} — AI-generated design concept`}
                onClick={() => setLightboxItem(spotlightItem)}
                className="h-full w-full max-h-[68vh] object-contain cursor-zoom-in p-2"
              />
            ) : (
              <div className="text-center p-6 text-xs text-[var(--bad)] space-y-2">
                <p>{spotlightItem.error ?? "Image unavailable"}</p>
                <button
                  type="button"
                  onClick={() => onRegenerateOne(spotlightItem.concept, false)}
                  className="rounded-lg border border-[var(--gold)]/45 bg-[var(--gold-soft)] px-3 py-1 text-[var(--gold)]"
                >
                  Retry
                </button>
              </div>
            )}

            <span className="absolute top-3 left-3 rounded-full border border-[var(--gold)]/55 bg-[#0a1214]/85 px-3 py-1 font-code text-xs font-semibold text-[var(--gold)] backdrop-blur-sm">
              CONCEPT {spotlightItem.concept.id} · {spotlightItem.concept.styleTag}
            </span>

            <span className="absolute bottom-3 right-3 rounded-full border border-[var(--gold)]/40 bg-[#0a1214]/85 px-3 py-1 text-xs font-medium text-[var(--text)] backdrop-blur-sm">
              AI-generated design concept
            </span>

            {spotlightItem.imageBase64 && (
              <div className="absolute top-3 right-3 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCompareItem(spotlightItem)}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[#0a1214]/85 px-2.5 py-1.5 text-xs text-[var(--text)] hover:border-[var(--gold)] hover:text-[var(--gold)] backdrop-blur-sm"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" /> Compare
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxItem(spotlightItem)}
                  className="rounded-xl border border-[var(--border)] bg-[#0a1214]/85 p-1.5 text-[var(--text)] hover:border-[var(--gold)] hover:text-[var(--gold)] backdrop-blur-sm"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void downloadLabeledConceptImage({
                      imageSrc: spotlightItem.imageBase64!,
                      filename: `${product ? product.id : "uploaded"}-concept-${spotlightItem.concept.id.toLowerCase()}.png`,
                      conceptTitle: spotlightItem.concept.title,
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-xl bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#0a1214]"
                >
                  <Download className="h-3.5 w-3.5" /> Download HD
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {concepts.map((item) => {
                  const active = item.concept.id === spotlightItem.concept.id;
                  return (
                    <button
                      key={item.concept.id}
                      type="button"
                      onClick={() => setSpotlightId(item.concept.id)}
                      className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-[#091113] transition-all ${
                        active
                          ? "border-[var(--gold)] shadow-[0_0_14px_rgba(201,164,106,0.3)]"
                          : "border-[var(--border)] opacity-75 hover:opacity-100"
                      }`}
                    >
                      {item.imageBase64 ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.imageBase64}
                          alt={item.concept.title}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <RefreshCw className="h-4 w-4 animate-spin text-[var(--gold)]" />
                        </div>
                      )}
                      <span className="absolute bottom-1 left-1 rounded bg-black/80 px-1.5 py-0.2 font-code text-[10px] text-[var(--gold)]">
                        {item.concept.id}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div>
                <h3 className="font-display text-2xl text-[var(--text)]">
                  {spotlightItem.concept.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--muted)] leading-relaxed">
                  {spotlightItem.concept.summary}
                </p>
              </div>

              <ul className="space-y-1.5">
                {spotlightItem.concept.highlights.map((h, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-[var(--text)]/90"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--ok)]" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-[var(--surface)] p-2">
                  <p className="text-[9px] uppercase text-[var(--muted)]">Weight</p>
                  <p className="font-code text-xs text-[var(--text)]">
                    {spotlightItem.concept.estRedesignWeightG} g
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--surface)] p-2">
                  <p className="text-[9px] uppercase text-[var(--muted)]">Reuse</p>
                  <p className="font-code text-xs text-[var(--ok)]">
                    {spotlightItem.concept.metalReusePct}%
                  </p>
                </div>
                <div className="rounded-xl bg-[var(--surface)] p-2">
                  <p className="text-[9px] uppercase text-[var(--muted)]">Making</p>
                  <p className="font-code text-xs text-[var(--gold)]">
                    ~{spotlightItem.concept.indicativeMakingChargePct}%
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[var(--muted)]">
                <strong className="text-[var(--text)]">Stone Plan:</strong>{" "}
                {spotlightItem.concept.stonePlan}
              </p>
            </div>

            {product && (
              <button
                type="button"
                onClick={() => onApplyToValuation(spotlightItem.concept)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--gold)] px-4 py-2 text-xs font-semibold text-[#0a1214]"
              >
                Apply Exchange Credit to Concept {spotlightItem.concept.id}{" "}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* 3-UP BIG HERO TILES VIEW (Responsive: 1 col mobile, 2 cols tablet, 3 cols desktop) */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 flex-1 min-h-0">
          {concepts.map((item) => {
            const c = item.concept;
            const detailsOpen = expandedDetailsId === c.id;
            return (
              <article
                key={c.id}
                className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden transition-colors hover:border-[var(--gold)]/55 min-h-[340px] sm:min-h-[380px] lg:min-h-[400px]"
              >
                {/* BIG HERO IMAGE TILE */}
                <div className="relative flex-1 min-h-[250px] sm:min-h-[290px] lg:min-h-[320px] xl:min-h-[380px] w-full bg-[#081012] overflow-hidden border-b border-[var(--border)] group">
                  {item.loading ? (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 text-xs text-[var(--muted)] p-4 text-center">
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ok)]/40 bg-[var(--ok)]/10 px-2.5 py-0.5 font-code text-[10px] text-[var(--ok)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--ok)] animate-ping" />
                        GPT API CONNECTED
                      </div>
                      <RefreshCw className="h-7 w-7 animate-spin text-[var(--gold)] mt-1" />
                      <span className="font-medium text-sm text-[var(--text)]">
                        Rendering Concept {c.id}...
                      </span>
                      <span className="text-[11px] text-[var(--muted)] max-w-[220px]">
                        Editing from your source photo ({elapsedSec}s)
                      </span>
                    </div>
                  ) : item.imageBase64 ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.imageBase64}
                      alt={`${c.title} — AI-generated design concept`}
                      onClick={() => setLightboxItem(item)}
                      className="h-full w-full object-contain p-1.5 cursor-zoom-in transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-xs text-[var(--bad)] p-4 text-center">
                      <AlertCircle className="h-5 w-5" />
                      <span>{item.error ?? "Image unavailable"}</span>
                      <button
                        type="button"
                        onClick={() => onRegenerateOne(c, false)}
                        className="rounded-lg border border-[var(--gold)]/45 bg-[var(--gold-soft)] px-3 py-1 text-[11px] text-[var(--gold)]"
                      >
                        Retry Concept {c.id}
                      </button>
                    </div>
                  )}

                  {/* Top-left Concept ID */}
                  <span className="absolute top-2.5 left-2.5 rounded-full border border-[var(--gold)]/55 bg-[#0a1214]/85 px-2.5 py-0.5 font-code text-[11px] font-semibold text-[var(--gold)] backdrop-blur-sm">
                    CONCEPT {c.id}
                  </span>

                  {/* Mandatory Responsible AI label */}
                  <span className="absolute bottom-2.5 right-2.5 rounded-full border border-[var(--gold)]/35 bg-[#0a1214]/85 px-2.5 py-0.5 text-[10px] font-medium text-[var(--text)] backdrop-blur-sm">
                    AI-generated design concept
                  </span>

                  {/* Overlay quick actions */}
                  {item.imageBase64 && (
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSpotlightId(c.id);
                          setLayoutMode("spotlight");
                        }}
                        title="Expand to Spotlight Tile"
                        className="rounded-lg border border-[var(--border)] bg-[#0a1214]/85 p-1.5 text-[var(--text)] hover:border-[var(--gold)] hover:text-[var(--gold)] backdrop-blur-sm"
                      >
                        <Square className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCompareItem(item)}
                        title="Before / After Slider"
                        className="rounded-lg border border-[var(--border)] bg-[#0a1214]/85 p-1.5 text-[var(--text)] hover:border-[var(--gold)] hover:text-[var(--gold)] backdrop-blur-sm"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setLightboxItem(item)}
                        title="Full-screen Lightbox"
                        className="rounded-lg border border-[var(--border)] bg-[#0a1214]/85 p-1.5 text-[var(--text)] hover:border-[var(--gold)] hover:text-[var(--gold)] backdrop-blur-sm"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void downloadLabeledConceptImage({
                            imageSrc: item.imageBase64!,
                            filename: `${product ? product.id : "uploaded"}-concept-${c.id.toLowerCase()}.png`,
                            conceptTitle: c.title,
                          })
                        }
                        title="Download HD (with AI concept label)"
                        className="rounded-lg border border-[var(--border)] bg-[#0a1214]/85 p-1.5 text-[var(--text)] hover:border-[var(--gold)] hover:text-[var(--gold)] backdrop-blur-sm"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Compact Luxury Caption Bar below the big image */}
                <div className="p-2.5 space-y-2 shrink-0 bg-[var(--card)]">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-lg leading-tight text-[var(--text)] truncate">
                      {c.title}
                    </h4>
                    <span className="shrink-0 font-code text-[10px] text-[var(--gold)]">
                      {c.estRedesignWeightG}g · {c.metalReusePct}% · ~
                      {c.indicativeMakingChargePct}%
                    </span>
                  </div>

                  {detailsOpen && (
                    <div className="space-y-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-[11px]">
                      <p className="text-[var(--muted)] leading-snug">
                        {c.summary}
                      </p>
                      <ul className="space-y-0.5">
                        {c.highlights.map((h, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-1.5 text-[var(--text)]/90"
                          >
                            <CheckCircle2 className="h-3 w-3 shrink-0 mt-0.5 text-[var(--ok)]" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="text-[10px] text-[var(--muted)]">
                        <strong className="text-[var(--text)]">Stones:</strong>{" "}
                        {c.stonePlan}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedDetailsId(detailsOpen ? null : c.id)
                      }
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] text-[var(--muted)] hover:text-[var(--text)]"
                    >
                      {detailsOpen ? "Hide Specs" : "Specs"}
                    </button>
                    {product ? (
                      <button
                        type="button"
                        onClick={() => onApplyToValuation(c)}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--gold)]/45 bg-[var(--gold-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--gold)] hover:bg-[var(--gold)] hover:text-[#0a1214] transition-colors"
                      >
                        Apply Credit <ArrowRight className="h-3 w-3" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setCompareItem(item)}
                        disabled={!item.imageBase64}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--gold)]/45 bg-[var(--gold-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--gold)] hover:bg-[var(--gold)] hover:text-[#0a1214] disabled:opacity-40 transition-colors"
                      >
                        <SlidersHorizontal className="h-3 w-3" /> Compare
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onRegenerateOne(c, Boolean(product))}
                      title="Regenerate this concept"
                      className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--muted)] hover:border-[var(--gold)]/50 hover:text-[var(--text)]"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Before / After Slider Modal */}
      {compareItem && compareItem.imageBase64 && activeSourceImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setCompareItem(null)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl border border-[var(--gold)]/40 bg-[var(--surface)] p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="label-kicker text-[10px]">
                  BEFORE / AFTER COMPARISON · CONCEPT {compareItem.concept.id}
                </p>
                <h3 className="font-display text-2xl text-[var(--text)]">
                  {compareItem.concept.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCompareItem(null)}
                className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--muted)] hover:text-[var(--text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <BeforeAfterSlider
              originalSrc={activeSourceImg}
              originalLabel={activeSourceName}
              conceptSrc={compareItem.imageBase64}
              conceptLabel={compareItem.concept.title}
            />
          </div>
        </div>
      )}

      {/* Full-Screen Lightbox Modal */}
      {lightboxItem && lightboxItem.imageBase64 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="w-full max-w-4xl rounded-3xl border border-[var(--gold)]/40 bg-[var(--surface)] p-5 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="label-kicker text-[10px]">
                  AI-GENERATED DESIGN CONCEPT · NOT A FINAL QUOTE
                </p>
                <h3 className="font-display text-2xl text-[var(--text)]">
                  Concept {lightboxItem.concept.id}: {lightboxItem.concept.title}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void downloadLabeledConceptImage({
                      imageSrc: lightboxItem.imageBase64!,
                      filename: `${product ? product.id : "uploaded"}-concept-${lightboxItem.concept.id.toLowerCase()}.png`,
                      conceptTitle: lightboxItem.concept.title,
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#0a1214]"
                >
                  <Download className="h-3.5 w-3.5" /> Download HD (Labelled)
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--muted)] hover:text-[var(--text)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="relative aspect-square max-h-[76vh] mx-auto overflow-hidden rounded-2xl border border-[var(--border)] bg-[#091113]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightboxItem.imageBase64}
                alt={lightboxItem.concept.title}
                className="h-full w-full object-contain"
              />
              <span className="absolute bottom-3 right-3 rounded-full border border-[var(--gold)]/45 bg-black/80 px-3 py-1 text-xs font-medium text-[var(--gold)]">
                AI-generated design concept
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

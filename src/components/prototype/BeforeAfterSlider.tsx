"use client";

import { useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface BeforeAfterSliderProps {
  originalSrc: string;
  originalLabel: string;
  conceptSrc: string;
  conceptLabel: string;
}

export function BeforeAfterSlider({
  originalSrc,
  originalLabel,
  conceptSrc,
  conceptLabel,
}: BeforeAfterSliderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState(52);
  const [dragging, setDragging] = useState(false);

  function updateFromClientX(clientX: number) {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(4, Math.min(96, pct)));
  }

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        role="slider"
        aria-label="Compare original jewellery photo with AI redesign concept"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(position)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") setPosition((p) => Math.max(4, p - 5));
          if (e.key === "ArrowRight") setPosition((p) => Math.min(96, p + 5));
        }}
        onPointerDown={(e) => {
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[var(--gold)]/35 bg-[#091113] select-none cursor-ew-resize touch-none"
      >
        {/* Right / Full layer: AI Redesign Concept */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={conceptSrc}
          alt={conceptLabel}
          draggable={false}
          className="absolute inset-0 h-full w-full object-contain bg-[#0c1518]"
        />

        {/* Left clipped layer: Original Photo */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={originalSrc}
            alt={originalLabel}
            draggable={false}
            className="h-full w-full object-contain bg-[#f7f5f0]"
          />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute top-3 left-3 rounded-full border border-black/15 bg-black/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text)] backdrop-blur-sm">
          Original
        </span>
        <span className="pointer-events-none absolute top-3 right-3 rounded-full border border-[var(--gold)]/45 bg-black/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--gold)] backdrop-blur-sm">
          AI-generated design concept
        </span>

        {/* Divider line + handle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[var(--gold)] shadow-[0_0_16px_rgba(201,164,106,0.9)]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--gold)] bg-[#0a1214] text-[var(--gold)] shadow-xl">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
        <span>Drag handle to compare original vs. {conceptLabel}</span>
        <span className="font-code text-[var(--gold)]">{Math.round(position)}%</span>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Play, Quote, MapPin, Calendar, ShieldAlert, FileText } from "lucide-react";
import { SLIDE3_TESTIMONY } from "@/content/testimony";

interface Slide3TestimonyProps {
  youtubeId: string | null;
  demoMode: boolean;
}

export function Slide3Testimony({ youtubeId, demoMode }: Slide3TestimonyProps) {
  const [playing, setPlaying] = useState(false);
  const [showTranscriptFallback, setShowTranscriptFallback] = useState(false);

  const hasYoutube = Boolean(youtubeId && youtubeId.trim().length > 0);
  const embedUrl = hasYoutube
    ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId!.trim())}?rel=0&modestbranding=1&cc_load_policy=1&autoplay=1`
    : null;

  return (
    <div className="flex h-full flex-col justify-between gap-4 min-h-0">
      {/* Header + mandatory honesty badge */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)] pb-3.5 shrink-0">
        <div>
          <p className="label-kicker">{SLIDE3_TESTIMONY.kicker}</p>
          <h2 className="font-display text-4xl lg:text-5xl leading-tight text-[var(--text)] mt-0.5">
            {SLIDE3_TESTIMONY.title}
          </h2>
          <p className="text-xs md:text-sm text-[var(--muted)] mt-1">
            {SLIDE3_TESTIMONY.subtitle}
          </p>
        </div>

        {/* Honesty label (non-negotiable per AGENTS.md) */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--warn)]/50 bg-[var(--warn)]/12 px-3.5 py-1.5 text-xs text-[var(--warn)]">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span className="font-medium">
            {SLIDE3_TESTIMONY.honestyLabelType === "pilot"
              ? `Pilot testimony — recorded ${SLIDE3_TESTIMONY.speaker.dateFilmed}`
              : "Dramatised testimony for illustration"}
          </span>
        </div>
      </div>

      {/* Main content: Video (left 7 cols) + Speaker & Quotes (right 5 cols) */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-12 gap-5 min-h-0 items-stretch">
        {/* Left: Lazy-loaded YouTube nocookie embed or offline transcript card */}
        <div className="lg:col-span-7 flex flex-col gap-3 min-h-0">
          <div className="relative flex-1 min-h-[260px] overflow-hidden rounded-[22px] border border-[var(--gold)]/35 bg-gradient-to-br from-[#132327] via-[#0d181b] to-[#081012] flex items-center justify-center">
            {playing && embedUrl && !demoMode && !showTranscriptFallback ? (
              <iframe
                src={embedUrl}
                title="Aurelia Jewel AI Implementation Testimony"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            ) : (
              <div className="relative flex h-full w-full flex-col items-center justify-center p-6 text-center">
                {/* Ambient backdrop artwork */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 40%, rgba(201,164,106,0.5), transparent 65%)",
                  }}
                />

                {!showTranscriptFallback ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        if (hasYoutube && !demoMode) {
                          setPlaying(true);
                        } else {
                          setShowTranscriptFallback(true);
                        }
                      }}
                      aria-label="Play testimony video"
                      className="group relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[var(--gold)] bg-[var(--gold-soft)]/90 text-[var(--gold)] shadow-[0_0_50px_rgba(201,164,106,0.3)] transition-transform hover:scale-105"
                    >
                      <Play className="h-8 w-8 ml-1 fill-current" />
                    </button>
                    <p className="relative z-10 mt-5 font-display text-2xl md:text-3xl text-[var(--text)]">
                      “What can I make from my old diamond piece?”
                    </p>
                    <p className="relative z-10 mt-2 max-w-md text-xs text-[var(--muted)]">
                      {hasYoutube && !demoMode
                        ? "Privacy-enhanced YouTube player (youtube-nocookie.com) — lazy-loaded on click."
                        : demoMode
                          ? "Offline Demo Mode active — click play to view the full testimony transcript excerpt."
                          : "Set NEXT_PUBLIC_YOUTUBE_ID in .env.local to embed the filmed testimony clip, or click play to preview the transcript."}
                    </p>
                  </>
                ) : (
                  <div className="relative z-10 max-w-xl text-left space-y-3 rounded-2xl border border-[var(--gold)]/30 bg-[#0a1214]/85 p-5">
                    <div className="flex items-center justify-between">
                      <span className="label-kicker text-[10px] flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5" /> OFFLINE TRANSCRIPT EXCERPT
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowTranscriptFallback(false)}
                        className="text-[11px] text-[var(--gold)] hover:underline"
                      >
                        Back to Poster
                      </button>
                    </div>
                    <p className="font-display text-xl leading-relaxed text-[var(--text)]">
                      {SLIDE3_TESTIMONY.offlineTranscriptExcerpt}
                    </p>
                    <p className="text-[11px] text-[var(--muted)]">
                      — {SLIDE3_TESTIMONY.speaker.name},{" "}
                      {SLIDE3_TESTIMONY.speaker.role}
                    </p>
                  </div>
                )}

                <span className="absolute bottom-3 left-4 font-code text-[10px] text-[var(--muted)]">
                  {SLIDE3_TESTIMONY.honestyBanner}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Speaker Metadata + 3 Quote Cards */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3 min-h-0">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4">
            <p className="label-kicker text-[10px]">SPEAKER PROFILE</p>
            <h3 className="font-display text-2xl text-[var(--text)] mt-1">
              {SLIDE3_TESTIMONY.speaker.name}
            </h3>
            <p className="text-xs text-[var(--gold)]">
              {SLIDE3_TESTIMONY.speaker.role}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-3 text-[11px] text-[var(--muted)]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[var(--gold)]" />
                {SLIDE3_TESTIMONY.speaker.store}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-[var(--gold)]" />
                {SLIDE3_TESTIMONY.speaker.dateFilmed}
              </span>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-between gap-2.5">
            {SLIDE3_TESTIMONY.quotes.map((q) => (
              <div
                key={q.timestamp}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3.5 space-y-1.5 hover:border-[var(--gold)]/40 transition-colors"
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="inline-flex items-center gap-1 font-code text-[var(--gold)]">
                    <Quote className="h-3 w-3" /> {q.timestamp}
                  </span>
                  <span className="rounded-full bg-[var(--gold-soft)] px-2 py-0.5 text-[var(--gold)]">
                    {q.tag}
                  </span>
                </div>
                <p className="text-xs text-[var(--text)]/95 leading-relaxed">
                  “{q.quote}”
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

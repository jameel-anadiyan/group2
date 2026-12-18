"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { SLIDE3_TESTIMONY } from "@/content/testimony";

interface Slide3TestimonyProps {
  youtubeId: string | null;
  demoMode?: boolean;
}

export function Slide3Testimony({ youtubeId }: Slide3TestimonyProps) {
  const [playing, setPlaying] = useState(false);

  const videoId = (youtubeId && youtubeId.trim()) || SLIDE3_TESTIMONY.youtubeId;
  const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0&modestbranding=1&cc_load_policy=1&autoplay=1`;
  const posterUrl = `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;

  return (
    <div className="flex min-h-full flex-col justify-between gap-4">
      {/* Clean Heading */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)] pb-3 shrink-0">
        <div>
          <p className="label-kicker">{SLIDE3_TESTIMONY.kicker}</p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl leading-tight text-[var(--text)] mt-0.5">
            {SLIDE3_TESTIMONY.title}
          </h2>
        </div>
        <span className="rounded-full border border-[var(--gold)]/35 bg-[var(--gold-soft)] px-3 py-1 font-code text-[11px] text-[var(--gold)]">
          {SLIDE3_TESTIMONY.honestyBanner}
        </span>
      </div>

      {/* Full-Focus Centered 16:9 Video Player Only */}
      <div className="flex flex-1 items-center justify-center min-h-0 py-1">
        <div className="relative w-full max-w-5xl aspect-video overflow-hidden rounded-[24px] border border-[var(--gold)]/45 bg-[#081012] shadow-[0_24px_70px_rgba(0,0,0,0.55)]">
          {playing ? (
            <iframe
              src={embedUrl}
              title={SLIDE3_TESTIMONY.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play ${SLIDE3_TESTIMONY.title}`}
              className="group relative flex h-full w-full items-center justify-center focus:outline-none"
            >
              {/* YouTube video thumbnail backdrop */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={posterUrl}
                alt={SLIDE3_TESTIMONY.title}
                className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#071012]/85 via-[#071012]/35 to-[#071012]/55"
              />

              {/* Centered Play Button */}
              <span className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[var(--gold)] bg-[#0a1214]/85 text-[var(--gold)] shadow-[0_0_60px_rgba(201,164,106,0.45)] backdrop-blur-sm transition-transform duration-200 group-hover:scale-110 group-hover:bg-[var(--gold)] group-hover:text-[#0a1214]">
                <Play className="h-10 w-10 ml-1 fill-current" />
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

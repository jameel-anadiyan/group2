"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  Maximize2,
  Minimize2,
  StickyNote,
  X,
  Lock,
  Radio,
  WifiOff,
} from "lucide-react";
import { SLIDES_META } from "@/content/slides-meta";
import { PRESENTER_NOTES } from "@/content/notes";
import { SITE_META } from "@/content/site";

export interface DeckSlideEntry {
  number: number;
  render: (ctx: {
    demoMode: boolean;
    toggleDemoMode: () => void;
    passcodeUnlocked: boolean;
    openPasscodeModal: () => void;
    backupTrigger: number;
  }) => React.ReactNode;
}

interface DeckShellProps {
  slides: DeckSlideEntry[];
  initialDemoMode: boolean;
  requiresPasscode: boolean;
  initiallyUnlocked: boolean;
  modelDisclosure?: {
    brain: string;
    image: string;
    moderation: string;
  };
}

function clampSlide(n: number, total: number): number {
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(total, Math.round(n)));
}

function isTypingElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === "input" ||
    tag === "textarea" ||
    tag === "select" ||
    target.isContentEditable
  );
}

export function DeckShell({
  slides,
  initialDemoMode,
  requiresPasscode,
  initiallyUnlocked,
  modelDisclosure,
}: DeckShellProps) {
  const total = slides.length;
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [currentSlide, setCurrentSlide] = useState<number>(1);
  const [direction, setDirection] = useState<number>(1);
  const [notesOpen, setNotesOpen] = useState(false);
  const [gridOpen, setGridOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [demoMode, setDemoMode] = useState<boolean>(initialDemoMode);
  const [passcodeUnlocked, setPasscodeUnlocked] = useState<boolean>(
    !requiresPasscode || initiallyUnlocked
  );
  const [passcodeModalOpen, setPasscodeModalOpen] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcodeError, setPasscodeError] = useState<string | null>(null);
  const [passcodeBusy, setPasscodeBusy] = useState(false);
  const [backupTrigger, setBackupTrigger] = useState(0);

  // Hydrate initial slide from URL hash (#1 .. #6)
  useEffect(() => {
    const readHash = () => {
      const raw = window.location.hash.replace(/^#/, "");
      const parsed = Number.parseInt(raw, 10);
      if (!Number.isNaN(parsed)) {
        setCurrentSlide(clampSlide(parsed, total));
      }
    };
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, [total]);

  const goToSlide = useCallback(
    (next: number) => {
      const target = clampSlide(next, total);
      setCurrentSlide((prev) => {
        if (prev === target) return prev;
        setDirection(target > prev ? 1 : -1);
        return target;
      });
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `#${target}`);
      }
    },
    [total]
  );

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await (containerRef.current ?? document.documentElement).requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be unavailable in embedded frames
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleDemoMode = useCallback(() => {
    setDemoMode((prev) => !prev);
  }, []);

  // Keyboard shortcuts: →/Space, ←, F, N, G, D, Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingElement(e.target)) return;

      if (e.key === "Escape") {
        setGridOpen(false);
        setNotesOpen(false);
        setPasscodeModalOpen(false);
        return;
      }

      if (passcodeModalOpen) return;

      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        goToSlide(currentSlide + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToSlide(currentSlide - 1);
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        void toggleFullscreen();
      } else if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        setNotesOpen((o) => !o);
      } else if (e.key.toLowerCase() === "g") {
        e.preventDefault();
        setGridOpen((o) => !o);
      } else if (e.key.toLowerCase() === "d") {
        e.preventDefault();
        toggleDemoMode();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentSlide, goToSlide, toggleFullscreen, toggleDemoMode, passcodeModalOpen]);

  const activeMeta = useMemo(
    () => SLIDES_META[currentSlide - 1] ?? SLIDES_META[0],
    [currentSlide]
  );

  const activeNote = useMemo(
    () => PRESENTER_NOTES.find((n) => n.slideNumber === currentSlide) ?? PRESENTER_NOTES[0],
    [currentSlide]
  );

  const activeSlideEntry = slides[currentSlide - 1] ?? slides[0];
  const progressPct = (currentSlide / total) * 100;

  async function handlePasscodeSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasscodeBusy(true);
    setPasscodeError(null);
    try {
      const res = await fetch("/api/auth/passcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPasscodeError(data.error ?? "Invalid passcode.");
      } else {
        setPasscodeUnlocked(true);
        setPasscodeModalOpen(false);
        setPasscodeInput("");
      }
    } catch {
      setPasscodeError("Could not verify passcode. Check connection.");
    } finally {
      setPasscodeBusy(false);
    }
  }

  return (
    <div
      ref={containerRef}
      className="min-h-[100dvh] w-full bg-[var(--bg)] text-[var(--text)] flex flex-col items-center justify-center p-1.5 sm:p-3 lg:p-4 xl:p-6"
    >
      {/* Responsive 16:9 / Full-Viewport Slide Frame (zero text clipping on laptops & mobile) */}
      <div className="relative w-full max-w-[1800px] min-h-[calc(100dvh-0.75rem)] lg:h-[calc(100dvh-2rem)] xl:h-[calc(100dvh-3rem)] xl:max-h-[1040px] luxury-panel overflow-hidden flex flex-col justify-between shadow-[0_32px_90px_rgba(0,0,0,0.62)]">
        {/* Ambient radial highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-44 -right-44 h-[460px] w-[460px] rounded-full opacity-15 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(201,164,106,0.5) 0%, rgba(10,18,20,0) 70%)",
          }}
        />

        {/* Top Chrome */}
        <header className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)]/90 px-4 md:px-6 lg:px-10 py-2.5 backdrop-blur-sm shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => goToSlide(1)}
              className="flex items-center gap-3 text-left group focus:outline-none"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--gold)]/45 bg-[var(--gold-soft)] font-display text-base text-[var(--gold)]">
                A
              </span>
              <span className="font-display text-lg tracking-wide text-[var(--text)] group-hover:text-[var(--gold)] transition-colors">
                {SITE_META.brandName}
              </span>
            </button>
            <span
              onClick={() => {
                if (currentSlide === 2) {
                  setBackupTrigger((n) => n + 1);
                }
              }}
              className="hidden sm:inline-block label-kicker text-[10px] select-none"
            >
              {activeMeta.kicker}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Demo / Live Mode Toggle */}
            <button
              type="button"
              onClick={toggleDemoMode}
              title="Toggle Demo Mode (D)"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-code text-[11px] transition-colors ${
                demoMode
                  ? "border-[var(--gold)]/45 bg-[var(--gold-soft)] text-[var(--gold)]"
                  : "border-[var(--ok)]/45 bg-[var(--ok)]/10 text-[var(--ok)]"
              }`}
            >
              {demoMode ? (
                <>
                  <WifiOff className="h-3 w-3" /> Demo Mode
                </>
              ) : (
                <>
                  <Radio className="h-3 w-3" /> Live API
                </>
              )}
            </button>

            {requiresPasscode && !passcodeUnlocked && !demoMode && (
              <button
                type="button"
                onClick={() => setPasscodeModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--warn)]/45 bg-[var(--warn)]/10 px-3 py-1 font-code text-[11px] text-[var(--warn)] hover:bg-[var(--warn)]/20"
              >
                <Lock className="h-3 w-3" /> Unlock Live
              </button>
            )}

            <button
              type="button"
              onClick={() => setNotesOpen((o) => !o)}
              title="Presenter Notes (N)"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                notesOpen
                  ? "border-[var(--gold)]/50 bg-[var(--gold-soft)] text-[var(--gold)]"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              <StickyNote className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Notes</span>
              <kbd className="hidden lg:inline font-code text-[10px] opacity-65">N</kbd>
            </button>

            <button
              type="button"
              onClick={() => setGridOpen(true)}
              title="Slide Grid (G)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-xs text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              <Grid2x2 className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Grid</span>
              <kbd className="hidden lg:inline font-code text-[10px] opacity-65">G</kbd>
            </button>

            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              title="Fullscreen (F)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-xs text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
              <kbd className="hidden lg:inline font-code text-[10px] opacity-65">F</kbd>
            </button>
          </div>
        </header>

        {/* Active Slide Viewport — scrollable on short viewports so text never clips */}
        <div className="relative z-10 flex-1 min-h-0 overflow-y-auto px-4 md:px-6 lg:px-10 py-3.5 lg:py-4">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentSlide}
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, x: direction * 24 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: direction * -24 }
              }
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.28, ease: "easeOut" }}
              className="h-full"
            >
              {activeSlideEntry.render({
                demoMode,
                toggleDemoMode,
                passcodeUnlocked,
                openPasscodeModal: () => setPasscodeModalOpen(true),
                backupTrigger,
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Progress & Navigation Bar */}
        <footer className="relative z-20 border-t border-[var(--border)] bg-[var(--surface)]/95 px-4 md:px-6 lg:px-10 py-2 shrink-0">
          {/* Thin champagne progress bar */}
          <div className="absolute top-0 left-0 h-[2px] w-full bg-[var(--border)]/50">
            <div
              className="h-full bg-[var(--gold)] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="hidden md:inline text-xs text-[var(--muted)] truncate">
                {activeMeta.shortTitle}
              </span>
              <span className="hidden xl:inline text-[11px] text-[var(--muted)]/60 font-code">
                ← / → navigate · D demo · N notes · G grid · F fullscreen
              </span>
            </div>

            {/* Slide dots */}
            <nav aria-label="Slides" className="flex items-center gap-2">
              {SLIDES_META.map((s) => {
                const active = s.number === currentSlide;
                return (
                  <button
                    key={s.number}
                    type="button"
                    onClick={() => goToSlide(s.number)}
                    aria-label={`Go to slide ${s.number}: ${s.shortTitle}`}
                    aria-current={active ? "step" : undefined}
                    title={`${s.number}. ${s.shortTitle}`}
                    className={`h-2 rounded-full transition-all ${
                      active
                        ? "w-7 bg-[var(--gold)]"
                        : "w-2 bg-[var(--border)] hover:bg-[var(--muted)]"
                    }`}
                  />
                );
              })}
            </nav>

            {/* Prev / Counter / Next */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToSlide(currentSlide - 1)}
                disabled={currentSlide <= 1}
                aria-label="Previous slide"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--text)] disabled:opacity-30 hover:border-[var(--gold)]/50 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-code text-xs text-[var(--gold)] min-w-[44px] text-center">
                {currentSlide} / {total}
              </span>
              <button
                type="button"
                onClick={() => goToSlide(currentSlide + 1)}
                disabled={currentSlide >= total}
                aria-label="Next slide"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] text-[var(--text)] disabled:opacity-30 hover:border-[var(--gold)]/50 transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </footer>

        {/* Presenter Notes Drawer (N) */}
        <AnimatePresence>
          {notesOpen && (
            <motion.aside
              initial={{ x: 360, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 360, opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.22 }}
              className="absolute top-14 right-4 bottom-14 z-40 w-[340px] max-w-[90vw] rounded-2xl border border-[var(--gold)]/35 bg-[#081215]/95 p-5 shadow-2xl backdrop-blur-md flex flex-col"
            >
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <div>
                  <p className="label-kicker text-[10px]">
                    PRESENTER NOTES · SLIDE {activeNote.slideNumber}
                  </p>
                  <p className="font-code text-xs text-[var(--muted)] mt-0.5">
                    Target pace: {activeNote.pace}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotesOpen(false)}
                  className="rounded-lg p-1 text-[var(--muted)] hover:text-[var(--text)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 flex-1 overflow-y-auto space-y-3">
                <p className="font-display text-xl text-[var(--gold)]">
                  {activeNote.headline}
                </p>
                <ul className="space-y-2.5 text-xs text-[var(--text)]/90 leading-relaxed">
                  {activeNote.bullets.map((b, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-code text-[var(--gold)]">0{i + 1}.</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                {currentSlide === 5 && modelDisclosure && (
                  <div className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 space-y-1">
                    <p className="label-kicker text-[9px]">
                      MODELS DISCLOSED (OPENAI API)
                    </p>
                    <p className="font-code text-[11px] text-[var(--muted)] leading-relaxed">
                      Brain: <span className="text-[var(--gold)]">{modelDisclosure.brain}</span>
                      <br />
                      Images: <span className="text-[var(--gold)]">{modelDisclosure.image}</span>
                      <br />
                      Moderation: <span className="text-[var(--gold)]">{modelDisclosure.moderation}</span>
                    </p>
                  </div>
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Slide Grid Overview Modal (G) */}
        <AnimatePresence>
          {gridOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 p-6 backdrop-blur-sm"
              onClick={() => setGridOpen(false)}
            >
              <div
                className="w-full max-w-4xl rounded-3xl border border-[var(--gold)]/35 bg-[var(--surface)] p-6 shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between border-b border-[var(--border)] pb-4 mb-5">
                  <div>
                    <p className="label-kicker">DECK OVERVIEW</p>
                    <h2 className="font-display text-3xl text-[var(--text)] mt-0.5">
                      Jump to Slide
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGridOpen(false)}
                    className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--muted)] hover:text-[var(--text)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {SLIDES_META.map((s) => {
                    const active = s.number === currentSlide;
                    return (
                      <button
                        key={s.number}
                        type="button"
                        onClick={() => {
                          goToSlide(s.number);
                          setGridOpen(false);
                        }}
                        className={`rounded-2xl border p-4 text-left transition-all ${
                          active
                            ? "border-[var(--gold)] bg-[var(--gold-soft)]/70"
                            : "border-[var(--border)] bg-[var(--card)] hover:border-[var(--gold)]/50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-code text-xs text-[var(--gold)]">
                            SLIDE 0{s.number}
                          </span>
                          <span className="font-code text-[11px] text-[var(--muted)]">
                            {s.duration}
                          </span>
                        </div>
                        <p className="font-display text-xl text-[var(--text)] mt-2">
                          {s.title}
                        </p>
                        <p className="text-[11px] text-[var(--muted)] mt-1">
                          {s.kicker}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Production Passcode Unlock Modal */}
        <AnimatePresence>
          {passcodeModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
              onClick={() => setPasscodeModalOpen(false)}
            >
              <form
                onSubmit={handlePasscodeSubmit}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl border border-[var(--gold)]/40 bg-[var(--surface)] p-6 shadow-2xl space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="label-kicker">LIVE API ACCESS</p>
                    <h3 className="font-display text-2xl text-[var(--text)] mt-1">
                      Enter Presentation Passcode
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPasscodeModalOpen(false)}
                    className="rounded-lg p-1 text-[var(--muted)] hover:text-[var(--text)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Live OpenAI calls are passcode-protected in production to prevent quota abuse. Demo Mode works offline without a passcode.
                </p>
                <input
                  type="password"
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Presentation passcode"
                  required
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-sm text-[var(--text)] focus:border-[var(--gold)] focus:outline-none"
                />
                {passcodeError && (
                  <p className="text-xs text-[var(--bad)]">{passcodeError}</p>
                )}
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDemoMode(true);
                      setPasscodeModalOpen(false);
                    }}
                    className="rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs text-[var(--muted)] hover:text-[var(--text)]"
                  >
                    Use Demo Mode
                  </button>
                  <button
                    type="submit"
                    disabled={passcodeBusy}
                    className="rounded-xl bg-[var(--gold)] px-4 py-2 text-xs font-semibold text-[#0a1214] hover:opacity-90 disabled:opacity-50"
                  >
                    {passcodeBusy ? "Checking..." : "Unlock Live API"}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

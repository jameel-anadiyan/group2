"use client";

import { useMemo } from "react";
import { DeckShell, type DeckSlideEntry } from "@/components/DeckShell";
import { Slide1TeamProblem } from "@/slides/Slide1TeamProblem";
import { Slide2Prototype } from "@/slides/Slide2Prototype";
import { Slide3Testimony } from "@/slides/Slide3Testimony";
import { Slide4Results } from "@/slides/Slide4Results";
import { Slide5ResponsibleAI } from "@/slides/Slide5ResponsibleAI";
import HowWeMadeItSlide from "@/slides/HowWeMadeItSlide";

interface PresentationAppProps {
  initialDemoMode: boolean;
  requiresPasscode: boolean;
  initiallyUnlocked: boolean;
  defaultRate24kInr: number;
  youtubeId: string | null;
  modelDisclosure: {
    brain: string;
    image: string;
    moderation: string;
  };
}

export function PresentationApp({
  initialDemoMode,
  requiresPasscode,
  initiallyUnlocked,
  defaultRate24kInr,
  youtubeId,
  modelDisclosure,
}: PresentationAppProps) {
  const slides = useMemo<DeckSlideEntry[]>(
    () => [
      {
        number: 1,
        render: () => <Slide1TeamProblem />,
      },
      {
        number: 2,
        render: ({ demoMode, openPasscodeModal, backupTrigger }) => (
          <Slide2Prototype
            demoMode={demoMode}
            defaultRate24kInr={defaultRate24kInr}
            openPasscodeModal={openPasscodeModal}
            backupTrigger={backupTrigger}
          />
        ),
      },
      {
        number: 3,
        render: ({ demoMode }) => (
          <Slide3Testimony youtubeId={youtubeId} demoMode={demoMode} />
        ),
      },
      {
        number: 4,
        render: () => <Slide4Results />,
      },
      {
        number: 5,
        render: () => <Slide5ResponsibleAI />,
      },
      {
        number: 6,
        render: () => <HowWeMadeItSlide />,
      },
    ],
    [defaultRate24kInr, youtubeId]
  );

  return (
    <DeckShell
      slides={slides}
      initialDemoMode={initialDemoMode}
      requiresPasscode={requiresPasscode}
      initiallyUnlocked={initiallyUnlocked}
      modelDisclosure={modelDisclosure}
    />
  );
}

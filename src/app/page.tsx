import { cookies } from "next/headers";
import { getValuationConfig } from "@/lib/valuation";
import { isDemoMode } from "@/lib/openai";
import {
  hasValidPasscodeCookie,
  isPasscodeRequired,
  PASSCODE_COOKIE_NAME,
} from "@/lib/guardrails";
import { PresentationApp } from "@/components/PresentationApp";

export const dynamic = "force-dynamic";

export default async function DeckHomePage() {
  const valuationConfig = getValuationConfig();

  const envRate = Number(process.env.DEFAULT_RATE_24K_INR_PER_G);
  const defaultRate24kInr =
    Number.isFinite(envRate) && envRate > 0
      ? envRate
      : valuationConfig.defaultRate24kInrPerG;

  const cookieStore = await cookies();
  const passcodeCookie = cookieStore.get(PASSCODE_COOKIE_NAME)?.value;

  const modelDisclosure = {
    brain: process.env.OPENAI_MODEL_BRAIN?.trim() || "Configured via env",
    image: process.env.OPENAI_IMAGE_MODEL?.trim() || "Configured via env",
    moderation:
      process.env.OPENAI_MODEL_MODERATION?.trim() || "Configured via env",
  };

  return (
    <PresentationApp
      initialDemoMode={isDemoMode()}
      requiresPasscode={isPasscodeRequired()}
      initiallyUnlocked={hasValidPasscodeCookie(passcodeCookie)}
      defaultRate24kInr={defaultRate24kInr}
      youtubeId={process.env.NEXT_PUBLIC_YOUTUBE_ID?.trim() || null}
      modelDisclosure={modelDisclosure}
    />
  );
}

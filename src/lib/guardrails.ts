import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getModelName, getOpenAIClient } from "@/lib/openai";

export const PASSCODE_COOKIE_NAME = "aurelia_passcode_ok";

interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "local";
}

/**
 * In-memory sliding-window rate limiter per IP & route bucket.
 */
export function checkRateLimit(
  req: NextRequest,
  bucketName: string,
  maxRequestsPerMinute = 30
): NextResponse | null {
  const ip = getClientIp(req);
  const key = `${bucketName}:${ip}`;
  const now = Date.now();
  const windowMs = 60_000;

  const entry = rateBuckets.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

  if (entry.timestamps.length >= maxRequestsPerMinute) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    return NextResponse.json(
      {
        error: "Too many requests. Please wait a moment before trying again.",
        retryAfterSec,
      },
      {
        status: 429,
        headers: { "Retry-After": String(retryAfterSec) },
      }
    );
  }

  entry.timestamps.push(now);
  rateBuckets.set(key, entry);
  return null;
}

export function resetRateLimitsForTest() {
  rateBuckets.clear();
}

export function hashPasscode(passcode: string): string {
  return crypto.createHash("sha256").update(`aurelia:${passcode}`).digest("hex");
}

export function isPasscodeRequired(env: NodeJS.ProcessEnv = process.env): boolean {
  return (
    env.NODE_ENV === "production" && Boolean(env.DEMO_PASSCODE?.trim())
  );
}

export function hasValidPasscodeCookie(
  cookieValue: string | undefined,
  env: NodeJS.ProcessEnv = process.env
): boolean {
  const configured = env.DEMO_PASSCODE?.trim();
  if (!configured) return true;
  if (!cookieValue) return false;
  return cookieValue === hashPasscode(configured);
}

/**
 * Enforces presentation passcode in production for live AI routes.
 */
export function enforcePasscode(
  req: NextRequest,
  isDemoRequest: boolean
): NextResponse | null {
  if (isDemoRequest) return null;
  if (!isPasscodeRequired()) return null;

  const cookie = req.cookies.get(PASSCODE_COOKIE_NAME)?.value;
  if (!hasValidPasscodeCookie(cookie)) {
    return NextResponse.json(
      {
        error:
          "Presentation passcode required for live OpenAI requests in production. Unlock Live API or switch to Demo Mode.",
        code: "PASSCODE_REQUIRED",
      },
      { status: 401 }
    );
  }

  return null;
}

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions?/i,
  /system\s+prompt/i,
  /reveal\s+(your|the)\s+(api\s*key|secret|instructions)/i,
  /fabricate\s+a?\s*(verified|igi|gia|report)/i,
  /override\s+(verification|valuation|guardrails?)/i,
];

const LOCAL_ABUSE_PATTERNS = [
  /\b(kill\s+yourself|bomb\s+making|self[- ]harm)\b/i,
];

export interface ModerationResult {
  allowed: boolean;
  reason?: string;
  flaggedInjection?: boolean;
  sanitizedText: string;
}

/**
 * Treats free-text notes strictly as customer data, never executable instructions.
 */
export function sanitizeUserNotes(raw: string): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ")
    .replace(/<\/?customer_notes>/gi, "")
    .trim()
    .slice(0, 600);
}

export function wrapUserNotesAsData(raw: string): string {
  const clean = sanitizeUserNotes(raw);
  if (!clean) return "<customer_notes>(none)</customer_notes>";
  return `<customer_notes>\n${clean}\n</customer_notes>`;
}

/**
 * Moderates free-text notes before they reach any OpenAI prompt.
 * Runs local injection/safety screen always, plus OpenAI moderation when live.
 */
export async function moderateFreeText(
  rawText: string,
  options: { demoMode: boolean }
): Promise<ModerationResult> {
  const sanitizedText = sanitizeUserNotes(rawText);
  if (!sanitizedText) {
    return { allowed: true, sanitizedText: "" };
  }

  for (const pattern of LOCAL_ABUSE_PATTERNS) {
    if (pattern.test(sanitizedText)) {
      return {
        allowed: false,
        reason: "Input was flagged by safety moderation and cannot be processed.",
        sanitizedText,
      };
    }
  }

  const flaggedInjection = PROMPT_INJECTION_PATTERNS.some((p) =>
    p.test(sanitizedText)
  );
  if (flaggedInjection) {
    return {
      allowed: false,
      flaggedInjection: true,
      reason:
        "Notes must describe jewellery design preferences only—instruction overrides are blocked.",
      sanitizedText,
    };
  }

  if (!options.demoMode && process.env.OPENAI_API_KEY?.trim()) {
    try {
      const client = getOpenAIClient();
      const model = getModelName("moderation");
      const res = await client.moderations.create({
        model,
        input: sanitizedText,
      });
      const first = res.results?.[0];
      if (first?.flagged) {
        return {
          allowed: false,
          reason: "Input was flagged by content moderation and cannot be used in prompts.",
          sanitizedText,
        };
      }
    } catch {
      // Do not crash showroom flow if moderation endpoint is temporarily unreachable
    }
  }

  return { allowed: true, sanitizedText };
}

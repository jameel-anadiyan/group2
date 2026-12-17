import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  hashPasscode,
  PASSCODE_COOKIE_NAME,
} from "@/lib/guardrails";

const PasscodeBodySchema = z.object({
  passcode: z.string().min(1).max(128),
});

export async function POST(req: NextRequest) {
  const limited = checkRateLimit(req, "passcode", 10);
  if (limited) return limited;

  try {
    const body = await req.json();
    const parsed = PasscodeBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid passcode." },
        { status: 400 }
      );
    }

    const expected = process.env.DEMO_PASSCODE?.trim();
    if (!expected) {
      return NextResponse.json({ unlocked: true });
    }

    if (parsed.data.passcode.trim() !== expected) {
      return NextResponse.json(
        { error: "Incorrect presentation passcode." },
        { status: 401 }
      );
    }

    const res = NextResponse.json({ unlocked: true });
    res.cookies.set(PASSCODE_COOKIE_NAME, hashPasscode(expected), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

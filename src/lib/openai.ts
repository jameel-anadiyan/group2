import "server-only";
import OpenAI from "openai";

export type OpenAIModelRole =
  | "brain"
  | "heavy"
  | "image"
  | "imageFast"
  | "moderation";

const MODEL_ENV_KEYS: Record<OpenAIModelRole, string> = {
  brain: "OPENAI_MODEL_BRAIN",
  heavy: "OPENAI_MODEL_HEAVY",
  image: "OPENAI_IMAGE_MODEL",
  imageFast: "OPENAI_IMAGE_MODEL_FAST",
  moderation: "OPENAI_MODEL_MODERATION",
};

const DISALLOWED_MODELS = new Set(["gpt-4o-mini", "gpt-image-1"]);

let cachedClient: OpenAI | null = null;

/**
 * Reads a model identifier strictly from environment variables.
 * Never hard-codes model IDs and rejects deprecated models per AGENTS.md.
 */
export function getModelName(
  role: OpenAIModelRole,
  env: NodeJS.ProcessEnv = process.env
): string {
  const envKey = MODEL_ENV_KEYS[role];
  const value = env[envKey]?.trim();

  if (!value) {
    throw new Error(
      `Missing required environment variable ${envKey} for OpenAI "${role}" model.`
    );
  }

  if (DISALLOWED_MODELS.has(value.toLowerCase())) {
    throw new Error(
      `Disallowed model "${value}" configured in ${envKey}. Update .env to a supported model.`
    );
  }

  return value;
}

export function getConfiguredModels(env: NodeJS.ProcessEnv = process.env) {
  return {
    brain: getModelName("brain", env),
    heavy: env[MODEL_ENV_KEYS.heavy]?.trim() || null,
    image: getModelName("image", env),
    imageFast: getModelName("imageFast", env),
    moderation: getModelName("moderation", env),
  };
}

export function isDemoMode(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.DEMO_MODE === "true";
}

/**
 * Returns a lazily constructed OpenAI client for server routes only.
 */
export function getOpenAIClient(): OpenAI {
  if (typeof window !== "undefined") {
    throw new Error("OpenAI client must never be instantiated in the browser.");
  }

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY is not set. Add it to .env.local or enable DEMO_MODE=true."
    );
  }

  if (!cachedClient) {
    cachedClient = new OpenAI({ apiKey });
  }

  return cachedClient;
}

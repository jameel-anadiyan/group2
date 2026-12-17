import { describe, it, expect } from "vitest";
import { getModelName, getConfiguredModels, isDemoMode } from "@/lib/openai";

describe("Phase 0: OpenAI server configuration", () => {
  const sampleEnv: NodeJS.ProcessEnv = {
    NODE_ENV: "test",
    OPENAI_MODEL_BRAIN: "gpt-6.2-sol",
    OPENAI_MODEL_HEAVY: "gpt-6.3-astra",
    OPENAI_IMAGE_MODEL: "gpt-image-2.6-sunburst",
    OPENAI_IMAGE_MODEL_FAST: "gpt-image-2.6-flare",
    OPENAI_MODEL_MODERATION: "omni-moderation-latest",
    DEMO_MODE: "true",
  };

  it("reads every model name strictly from environment variables", () => {
    expect(getConfiguredModels(sampleEnv)).toEqual({
      brain: "gpt-6.2-sol",
      heavy: "gpt-6.3-astra",
      image: "gpt-image-2.6-sunburst",
      imageFast: "gpt-image-2.6-flare",
      moderation: "omni-moderation-latest",
    });
  });

  it("throws when a required model env variable is missing", () => {
    expect(() => getModelName("brain", { NODE_ENV: "test" })).toThrow(
      /OPENAI_MODEL_BRAIN/
    );
  });

  it("rejects disallowed legacy models", () => {
    expect(() =>
      getModelName("brain", {
        NODE_ENV: "test",
        OPENAI_MODEL_BRAIN: "gpt-4o-mini",
      })
    ).toThrow(/Disallowed model/);

    expect(() =>
      getModelName("image", {
        NODE_ENV: "test",
        OPENAI_IMAGE_MODEL: "gpt-image-1",
      })
    ).toThrow(/Disallowed model/);
  });

  it("detects DEMO_MODE accurately", () => {
    expect(isDemoMode(sampleEnv)).toBe(true);
    expect(isDemoMode({ NODE_ENV: "test", DEMO_MODE: "false" })).toBe(false);
  });
});

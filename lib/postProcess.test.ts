import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  applyMidjourneyParams,
  applyStableDiffusionWeight,
  postProcess,
} from "./gemini";
import { DEFAULT_PROMPT_OPTIONS } from "./types";

const baseInput = {
  keywords: "고양이, 창가",
  ...DEFAULT_PROMPT_OPTIONS,
};

describe("applyMidjourneyParams", () => {
  it("appends --ar when aspect ratio is set", () => {
    const out = applyMidjourneyParams(
      "A cat by the window",
      { ...baseInput, target: "midjourney", aspectRatio: "16:9" },
      ""
    );
    assert.match(out, /--ar 16:9$/);
  });

  it("appends --style raw for photo style", () => {
    const out = applyMidjourneyParams(
      "Portrait",
      { ...baseInput, target: "midjourney", style: "photo" },
      ""
    );
    assert.match(out, /--style raw/);
  });

  it("appends --no from negative prompt", () => {
    const out = applyMidjourneyParams(
      "Scene",
      { ...baseInput, target: "midjourney" },
      "text, watermark"
    );
    assert.match(out, /--no text, watermark/);
  });
});

describe("applyStableDiffusionWeight", () => {
  it("wraps leading subject clause with weight", () => {
    const out = applyStableDiffusionWeight(
      "A fluffy cat sitting by the window, warm light"
    );
    assert.match(out, /^\(A fluffy cat sitting by the window:1\.2\),/);
  });
});

describe("postProcess", () => {
  it("applies MJ params for midjourney target", () => {
    const result = postProcess(
      {
        prompt: "Cat at window",
        negativePrompt: "",
        summary: "",
        variations: [],
      },
      { ...baseInput, target: "midjourney", aspectRatio: "16:9" }
    );
    assert.match(result.prompt, /--ar 16:9/);
  });

  it("applies SD weight for stable-diffusion target", () => {
    const result = postProcess(
      {
        prompt: "A serene cat by the window, soft light",
        negativePrompt: "blur",
        summary: "",
        variations: [],
      },
      { ...baseInput, target: "stable-diffusion" }
    );
    assert.match(result.prompt, /:1\.2\)/);
  });
});

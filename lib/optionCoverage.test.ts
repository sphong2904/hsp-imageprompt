import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ASPECT_RATIO_OPTIONS,
  CAMERA_OPTIONS,
  COLOR_OPTIONS,
  LIGHTING_OPTIONS,
  MOOD_OPTIONS,
  QUALITY_OPTIONS,
  STYLE_OPTIONS,
  TARGET_OPTIONS,
} from "./constants";
import {
  ASPECT_SNIPPETS,
  CAMERA_SNIPPETS,
  COLOR_SNIPPETS,
  LIGHTING_SNIPPETS,
  MOOD_SNIPPETS,
  QUALITY_SNIPPETS,
  STYLE_SNIPPETS,
  TARGET_SNIPPETS,
  buildOptionContext,
} from "./prompts";
import { DEFAULT_PROMPT_OPTIONS } from "./types";

const BASE_INPUT = {
  keywords: "고양이, 창가",
  ...DEFAULT_PROMPT_OPTIONS,
};

function assertSnippetCoverage(
  label: string,
  options: { value: string }[],
  snippets: Record<string, string>
) {
  for (const { value } of options) {
    assert.ok(
      value in snippets,
      `${label}: missing snippet for option value "${value}"`
    );
    assert.equal(
      typeof snippets[value],
      "string",
      `${label}: snippet for "${value}" must be a string`
    );
  }
}

describe("option snippet coverage", () => {
  it("maps every UI option value to a prompt snippet", () => {
    assertSnippetCoverage("style", STYLE_OPTIONS, STYLE_SNIPPETS);
    assertSnippetCoverage("target", TARGET_OPTIONS, TARGET_SNIPPETS);
    assertSnippetCoverage("mood", MOOD_OPTIONS, MOOD_SNIPPETS);
    assertSnippetCoverage("aspectRatio", ASPECT_RATIO_OPTIONS, ASPECT_SNIPPETS);
    assertSnippetCoverage("lighting", LIGHTING_OPTIONS, LIGHTING_SNIPPETS);
    assertSnippetCoverage("camera", CAMERA_OPTIONS, CAMERA_SNIPPETS);
    assertSnippetCoverage("color", COLOR_OPTIONS, COLOR_SNIPPETS);
    assertSnippetCoverage("quality", QUALITY_OPTIONS, QUALITY_SNIPPETS);
  });
});

describe("buildOptionContext", () => {
  it("never emits undefined snippet text", () => {
    const combos = [
      ...STYLE_OPTIONS.map((o) => ({ style: o.value })),
      ...LIGHTING_OPTIONS.map((o) => ({ lighting: o.value })),
    ];

    for (const partial of combos) {
      const ctx = buildOptionContext({ ...BASE_INPUT, ...partial });
      assert.ok(!ctx.includes("undefined"), `context contains undefined: ${partial}`);
    }
  });

  it("includes style snippet for cyberpunk", () => {
    const ctx = buildOptionContext({ ...BASE_INPUT, style: "cyberpunk" });
    assert.match(ctx, /Cyberpunk:/i);
    assert.match(ctx, /Style preference:/);
  });

  it("includes lighting line for golden-hour", () => {
    const ctx = buildOptionContext({ ...BASE_INPUT, lighting: "golden-hour" });
    assert.match(ctx, /Lighting: Warm golden-hour/i);
  });

  it("omits lighting line when lighting is auto", () => {
    const ctx = buildOptionContext({ ...BASE_INPUT, lighting: "auto" });
    assert.doesNotMatch(ctx, /^Lighting:/m);
    assert.doesNotMatch(ctx, /\nLighting:/);
  });

  it("includes quality line for ultra", () => {
    const ctx = buildOptionContext({ ...BASE_INPUT, quality: "ultra" });
    assert.match(ctx, /Quality emphasis: Masterpiece/i);
  });

  it("omits quality line for standard", () => {
    const ctx = buildOptionContext({ ...BASE_INPUT, quality: "standard" });
    assert.doesNotMatch(ctx, /Quality emphasis:/);
  });

  it("includes detail and avoid when provided", () => {
    const ctx = buildOptionContext({
      ...BASE_INPUT,
      detail: "고양이는 창밖을 본다",
      avoid: "text, watermark",
    });
    assert.match(ctx, /Additional scene detail/);
    assert.match(ctx, /Elements to avoid/);
    assert.match(ctx, /text, watermark/);
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { decodePreset, encodePreset } from "./preset";
import { sanitizePreset } from "./presetSanitize";
import { DEFAULT_PROMPT_OPTIONS, type KeywordFormValues } from "./types";

describe("encodePreset / decodePreset", () => {
  it("round-trips non-default style and keywords", () => {
    const values: KeywordFormValues = {
      keywords: "고양이, 창가",
      ...DEFAULT_PROMPT_OPTIONS,
      style: "cyberpunk",
      mood: "dramatic",
    };
    const query = encodePreset(values);
    const decoded = decodePreset(`?${query}`);
    assert.ok(decoded);
    assert.equal(decoded?.keywords, "고양이, 창가");
    assert.equal(decoded?.style, "cyberpunk");
    assert.equal(decoded?.mood, "dramatic");
  });

  it("omits default option values from query", () => {
    const query = encodePreset({
      keywords: "test",
      ...DEFAULT_PROMPT_OPTIONS,
    });
    assert.ok(query.includes("k=test"));
    assert.ok(!query.includes("style="));
  });
});

describe("sanitizePreset", () => {
  it("drops invalid enum values", () => {
    const out = sanitizePreset({
      keywords: "고양이",
      style: "not-a-real-style" as KeywordFormValues["style"],
      mood: "dramatic",
    });
    assert.equal(out.keywords, "고양이");
    assert.equal(out.style, undefined);
    assert.equal(out.mood, "dramatic");
  });
});

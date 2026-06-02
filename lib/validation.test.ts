import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { KEYWORDS_MAX_LENGTH } from "./config";
import {
  parseGeneratePromptBody,
  parseSuggestKeywordsBody,
} from "./validation";

describe("parseGeneratePromptBody", () => {
  it("rejects empty keywords", () => {
    const r = parseGeneratePromptBody({ keywords: "" });
    assert.ok("error" in r);
    assert.match(r.error, /키워드/);
  });

  it("rejects non-object body", () => {
    const r = parseGeneratePromptBody(null);
    assert.ok("error" in r);
  });

  it("rejects keywords over max length", () => {
    const r = parseGeneratePromptBody({
      keywords: "a".repeat(KEYWORDS_MAX_LENGTH + 1),
    });
    assert.ok("error" in r);
  });

  it("accepts minimal valid input", () => {
    const r = parseGeneratePromptBody({ keywords: "고양이" });
    assert.ok("input" in r);
    assert.equal(r.input.keywords, "고양이");
  });

  it("falls back invalid style to auto", () => {
    const r = parseGeneratePromptBody({
      keywords: "x",
      style: "invalid-style",
    });
    assert.ok("input" in r);
    assert.equal(r.input.style, "auto");
  });

  it("sets variations only when true", () => {
    const off = parseGeneratePromptBody({ keywords: "x", variations: false });
    const on = parseGeneratePromptBody({ keywords: "x", variations: true });
    assert.ok("input" in off && !off.input.variations);
    assert.ok("input" in on && on.input.variations);
  });
});

describe("parseSuggestKeywordsBody", () => {
  it("rejects single character", () => {
    const r = parseSuggestKeywordsBody({ keywords: "고" });
    assert.ok("error" in r);
  });

  it("accepts two or more characters", () => {
    const r = parseSuggestKeywordsBody({ keywords: "고양" });
    assert.ok("keywords" in r);
    assert.equal(r.keywords, "고양");
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isDebugOptionContextEnabled } from "./config";

describe("isDebugOptionContextEnabled", () => {
  it("is false in production without flag", () => {
    const prevNode = process.env.NODE_ENV;
    const prevFlag = process.env.DEBUG_PROMPT_OPTIONS;
    process.env.NODE_ENV = "production";
    delete process.env.DEBUG_PROMPT_OPTIONS;
    assert.equal(isDebugOptionContextEnabled(), false);
    process.env.NODE_ENV = prevNode;
    if (prevFlag !== undefined) process.env.DEBUG_PROMPT_OPTIONS = prevFlag;
  });

  it("is true when DEBUG_PROMPT_OPTIONS=1", () => {
    const prevNode = process.env.NODE_ENV;
    const prevFlag = process.env.DEBUG_PROMPT_OPTIONS;
    process.env.NODE_ENV = "production";
    process.env.DEBUG_PROMPT_OPTIONS = "1";
    assert.equal(isDebugOptionContextEnabled(), true);
    process.env.NODE_ENV = prevNode;
    if (prevFlag !== undefined) process.env.DEBUG_PROMPT_OPTIONS = prevFlag;
    else delete process.env.DEBUG_PROMPT_OPTIONS;
  });
});

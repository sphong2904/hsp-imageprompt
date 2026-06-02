/**
 * API validation-only checks (no Gemini/OpenRouter cost).
 * Usage: node scripts/verify-api-validation.mjs [baseUrl]
 */
const BASE = process.argv[2] ?? "http://localhost:3000";

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { _raw: text };
  }
  return { status: res.status, data };
}

const checks = [
  ["A3", () => post("/api/generate-prompt", { keywords: "" }), (s, d) => s === 400 && d.error],
  ["A5", () => post("/api/generate-prompt", { keywords: "a".repeat(501) }), (s) => s === 400],
  ["B2", () => post("/api/suggest-keywords", { keywords: "고" }), (s, d) => s === 400 && d.error],
];

let failed = 0;
console.log(`Validation API verify: ${BASE}\n`);
for (const [id, run, assert] of checks) {
  const { status, data } = await run();
  const pass = assert(status, data);
  console.log(`[${pass ? "PASS" : "FAIL"}] ${id} status=${status}`);
  if (!pass) failed++;
}
process.exit(failed ? 1 : 0);

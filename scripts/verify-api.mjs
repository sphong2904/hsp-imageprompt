/**
 * Pre-deploy API matrix (plan 2-A / 2-B / T3·T7·T8).
 * Usage: npm run start (or dev) then node scripts/verify-api.mjs [baseUrl]
 */
const BASE = process.argv[2] ?? "http://localhost:3000";

const results = [];

function record(id, pass, detail = "") {
  results.push({ id, pass, detail });
  const mark = pass ? "PASS" : "FAIL";
  console.log(`[${mark}] ${id}${detail ? `: ${detail}` : ""}`);
}

async function post(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(120_000),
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

async function main() {
  console.log(`API verify base: ${BASE}\n`);

  // B2 — before live suggest
  {
    const { status, data } = await post("/api/suggest-keywords", {
      keywords: "고",
    });
    record("B2", status === 400 && !!data.error, `status=${status}`);
  }

  // A3
  {
    const { status, data } = await post("/api/generate-prompt", {
      keywords: "",
    });
    record("A3", status === 400 && !!data.error, `status=${status}`);
  }

  // A5
  {
    const { status } = await post("/api/generate-prompt", {
      keywords: "a".repeat(501),
    });
    record("A5", status === 400, `status=${status}`);
  }

  // B1
  {
    const { status, data } = await post("/api/suggest-keywords", {
      keywords: "고양이",
    });
    const ok =
      status === 200 &&
      Array.isArray(data.suggestions) &&
      data.suggestions.length >= 3;
    record("B1", ok, `status=${status} count=${data.suggestions?.length ?? 0}`);
  }

  // A1
  {
    const { status, data } = await post("/api/generate-prompt", {
      keywords: "고양이",
    });
    const ok =
      status === 200 &&
      typeof data.prompt === "string" &&
      data.prompt.length > 0;
    record("A1", ok, `status=${status} promptLen=${data.prompt?.length ?? 0}`);
  }

  // A4 — invalid enum falls back server-side; still 200 if Gemini works
  {
    const { status, data } = await post("/api/generate-prompt", {
      keywords: "고양이, 창가",
      style: "invalid",
    });
    record(
      "A4",
      status === 200 && !!data.prompt,
      `status=${status} (invalid style ignored server-side)`
    );
  }

  // A7 / T7
  {
    const { status, data } = await post("/api/generate-prompt", {
      keywords: "고양이, 창가",
      target: "midjourney",
      aspectRatio: "16:9",
    });
    const ok =
      status === 200 && /--ar 16:9/.test(data.prompt ?? "");
    record("A7/T7", ok, `status=${status} has --ar 16:9=${ok}`);
    if (data.debugOptionContext) {
      record(
        "T7-debug",
        /Aspect ratio:.*16:9/i.test(data.debugOptionContext),
        "debugOptionContext mentions 16:9"
      );
    }
  }

  // T3
  {
    const { status, data } = await post("/api/generate-prompt", {
      keywords: "고양이, 창가",
      lighting: "golden-hour",
    });
    const ctx = data.debugOptionContext ?? "";
    const prompt = (data.prompt ?? "").toLowerCase();
    const heuristic =
      /golden|warm|sunlight|hour/.test(prompt) ||
      /golden/i.test(ctx);
    record(
      "T3",
      status === 200 && heuristic,
      `status=${status} heuristic=${heuristic}`
    );
  }

  // A8 / T8
  {
    const { status, data } = await post("/api/generate-prompt", {
      keywords: "고양이, 창가",
      target: "stable-diffusion",
    });
    const ok =
      status === 200 &&
      (/\([^)]+:1\.2\)/.test(data.prompt ?? "") ||
        typeof data.negativePrompt === "string");
    record("A8/T8", ok, `status=${status} sdPost=${ok}`);
  }

  // A6 — variations (extra API call)
  {
    const { status, data } = await post("/api/generate-prompt", {
      keywords: "고양이, 창가",
      variations: true,
    });
    const ok =
      status === 200 &&
      Array.isArray(data.variations) &&
      data.variations.length === 2;
    record("A6", ok, `status=${status} variations=${data.variations?.length ?? 0}`);
  }

  // Production debug leak check (when NODE_ENV=production on server)
  {
    const { status, data } = await post("/api/generate-prompt", {
      keywords: "고양이",
    });
    if (status === 200) {
      record(
        "prod-debug-absent",
        !("debugOptionContext" in data),
        `hasDebug=${"debugOptionContext" in data}`
      );
    } else {
      record("prod-debug-absent", true, "skipped (generate failed)");
    }
  }

  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length} checks, ${failed.length} failed`);
  process.exit(failed.length > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

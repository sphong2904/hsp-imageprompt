import { GoogleGenAI } from "@google/genai";
import {
  BRIEF_GENERATION_CONFIG,
  GENERATION_CONFIG,
  getApiKey,
  getGeminiModel,
  MAX_PROMPT_WORDS,
  MIN_PROMPT_WORDS,
  RETRY_GENERATION_CONFIG,
} from "@/lib/config";
import {
  buildBriefUserMessage,
  buildComposeUserMessage,
  COMPOSE_PROMPT_JSON_SCHEMA,
  COMPOSE_PROMPT_SYSTEM,
  SCENE_BRIEF_JSON_SCHEMA,
  SCENE_BRIEF_SYSTEM,
} from "@/lib/prompts";
import type {
  GeneratePromptInput,
  PromptResultData,
  SceneBrief,
} from "@/lib/types";

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  if (!client) {
    client = new GoogleGenAI({ apiKey: getApiKey() });
  }
  return client;
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function sanitizePrompt(text: string): string {
  let result = text.trim();

  result = result.replace(/^```[\w]*\n?/i, "").replace(/\n?```$/i, "");
  result = result.replace(/^["'`]+|["'`]+$/g, "");
  result = result.replace(/^prompt:\s*/i, "");
  result = result.replace(/^#+\s*/gm, "");

  return result.trim();
}

function isPromptLengthValid(text: string): boolean {
  const words = countWords(text);
  return words >= MIN_PROMPT_WORDS && words <= MAX_PROMPT_WORDS;
}

function parseSceneBrief(raw: string): SceneBrief {
  const parsed = JSON.parse(raw) as SceneBrief;

  const required = [
    "subject",
    "environment",
    "composition",
    "lighting",
    "style",
    "mood",
    "colorPalette",
    "camera",
    "qualityTags",
  ] as const;

  for (const key of required) {
    if (typeof parsed[key] !== "string" || !parsed[key].trim()) {
      throw new Error(`Scene brief missing field: ${key}`);
    }
  }

  return parsed;
}

export async function generateSceneBrief(
  input: GeneratePromptInput
): Promise<SceneBrief> {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: getGeminiModel(),
    contents: [
      { role: "user", parts: [{ text: buildBriefUserMessage(input) }] },
    ],
    config: {
      systemInstruction: SCENE_BRIEF_SYSTEM,
      responseMimeType: "application/json",
      responseSchema: SCENE_BRIEF_JSON_SCHEMA,
      ...BRIEF_GENERATION_CONFIG,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error("장면 구성 단계에서 빈 응답을 반환했습니다.");
  }

  return parseSceneBrief(text);
}

type RawComposeResult = {
  prompt?: unknown;
  negativePrompt?: unknown;
  summary?: unknown;
  variations?: unknown;
};

function parseComposeResult(raw: string): PromptResultData {
  const parsed = JSON.parse(raw) as RawComposeResult;

  const prompt =
    typeof parsed.prompt === "string" ? sanitizePrompt(parsed.prompt) : "";
  if (!prompt) {
    throw new Error("프롬프트 작성 단계에서 빈 응답을 반환했습니다.");
  }

  const negativePrompt =
    typeof parsed.negativePrompt === "string"
      ? parsed.negativePrompt.trim()
      : "";

  const summary =
    typeof parsed.summary === "string" ? parsed.summary.trim() : "";

  const variations = Array.isArray(parsed.variations)
    ? parsed.variations
        .filter((v): v is string => typeof v === "string")
        .map((v) => sanitizePrompt(v))
        .filter(Boolean)
    : [];

  return { prompt, negativePrompt, summary, variations };
}

async function composeOnce(
  brief: SceneBrief,
  input: GeneratePromptInput,
  useRetryConfig: boolean
): Promise<PromptResultData> {
  const ai = getClient();
  const config = useRetryConfig ? RETRY_GENERATION_CONFIG : GENERATION_CONFIG;

  const response = await ai.models.generateContent({
    model: getGeminiModel(),
    contents: [
      {
        role: "user",
        parts: [{ text: buildComposeUserMessage(JSON.stringify(brief), input) }],
      },
    ],
    config: {
      systemInstruction: COMPOSE_PROMPT_SYSTEM,
      responseMimeType: "application/json",
      responseSchema: COMPOSE_PROMPT_JSON_SCHEMA,
      ...config,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error("프롬프트 작성 단계에서 빈 응답을 반환했습니다.");
  }

  return parseComposeResult(text);
}

/**
 * Stable Diffusion weight emphasis: wrap the leading subject clause as (clause:1.2)
 * to nudge the sampler toward the primary subject. Deterministic, code-side.
 */
export function applyStableDiffusionWeight(prompt: string): string {
  const match = prompt.match(/^([^,.]{4,80})([,.])([\s\S]*)$/);
  if (!match) return prompt;
  const [, head, sep, rest] = match;
  return `(${head.trim()}:1.2)${sep}${rest}`;
}

/**
 * Attach deterministic Midjourney parameters (--ar, --style raw, --no) by code
 * instead of relying on the model to guess them.
 */
export function applyMidjourneyParams(
  prompt: string,
  input: GeneratePromptInput,
  negativePrompt: string
): string {
  const params: string[] = [];

  if (input.aspectRatio && input.aspectRatio !== "auto") {
    params.push(`--ar ${input.aspectRatio}`);
  }

  if (
    input.style === "photo" ||
    input.style === "cinematic" ||
    input.style === "product-photo" ||
    input.style === "food-photo" ||
    input.style === "fashion-photo"
  ) {
    params.push("--style raw");
  }

  const noTerms = negativePrompt
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .join(", ");
  if (noTerms) {
    params.push(`--no ${noTerms}`);
  }

  if (params.length === 0) return prompt;
  return `${prompt} ${params.join(" ")}`.trim();
}

export function postProcess(
  result: PromptResultData,
  input: GeneratePromptInput
): PromptResultData {
  const target = input.target ?? "generic";

  if (target === "midjourney") {
    return {
      ...result,
      prompt: applyMidjourneyParams(
        result.prompt,
        input,
        result.negativePrompt
      ),
      variations: result.variations.map((v) =>
        applyMidjourneyParams(v, input, result.negativePrompt)
      ),
    };
  }

  if (target === "stable-diffusion") {
    return {
      ...result,
      prompt: applyStableDiffusionWeight(result.prompt),
    };
  }

  return result;
}

export async function composeFinalPrompt(
  brief: SceneBrief,
  input: GeneratePromptInput
): Promise<PromptResultData> {
  let result = await composeOnce(brief, input, false);

  if (!isPromptLengthValid(result.prompt)) {
    try {
      const retry = await composeOnce(brief, input, true);
      if (isPromptLengthValid(retry.prompt)) {
        result = retry;
      }
    } catch {
      // keep first result if retry fails
    }
  }

  return postProcess(result, input);
}

export async function generateImagePrompt(
  input: GeneratePromptInput
): Promise<PromptResultData> {
  const brief = await generateSceneBrief(input);
  return composeFinalPrompt(brief, input);
}

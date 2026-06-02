export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

export const KEYWORDS_MIN_LENGTH = 1;
export const KEYWORDS_MAX_LENGTH = 500;
export const AVOID_MAX_LENGTH = 200;
export const DETAIL_MAX_LENGTH = 300;

export const MIN_PROMPT_WORDS = 80;
export const MAX_PROMPT_WORDS = 280;

export const VARIATION_COUNT = 2;

export const GENERATION_CONFIG = {
  temperature: 0.7,
  maxOutputTokens: 2048,
  thinkingConfig: { thinkingBudget: 0 },
} as const;

export const RETRY_GENERATION_CONFIG = {
  temperature: 0.55,
  maxOutputTokens: 2048,
  thinkingConfig: { thinkingBudget: 0 },
} as const;

export const BRIEF_GENERATION_CONFIG = {
  temperature: 0.65,
  maxOutputTokens: 1024,
  thinkingConfig: { thinkingBudget: 0 },
} as const;

export const SUGGEST_KEYWORDS_MIN_LENGTH = 2;
export const SUGGEST_KEYWORDS_DEBOUNCE_MS = 700;
export const SUGGEST_KEYWORDS_MIN_COUNT = 3;

export const OPENROUTER_SUGGESTION_CONFIG = {
  temperature: 0.8,
  max_tokens: 256,
} as const;

export const DEFAULT_OPENROUTER_SUGGEST_MODELS = [
  "google/gemma-4-31b-it:free",
  "openai/gpt-oss-120b:free",
] as const;

export const OPENROUTER_CHAT_URL =
  "https://openrouter.ai/api/v1/chat/completions";

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
}

export function getApiKey(): string {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    throw new Error("GEMINI_API_KEY가 설정되지 않았습니다.");
  }
  return key;
}

export function getOpenRouterApiKey(): string {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (!key) {
    throw new Error("OPENROUTER_API_KEY가 설정되지 않았습니다.");
  }
  return key;
}

export function getOpenRouterSuggestModels(): string[] {
  const listEnv = process.env.OPENROUTER_SUGGEST_MODELS?.trim();
  if (listEnv) {
    const parsed = listEnv
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    if (parsed.length > 0) return parsed;
  }

  const single = process.env.OPENROUTER_SUGGEST_MODEL?.trim();
  if (single) return [single];

  return [...DEFAULT_OPENROUTER_SUGGEST_MODELS];
}

export function getOpenRouterSuggestModel(): string {
  return getOpenRouterSuggestModels()[0];
}

export function getOpenRouterReferer(): string {
  return (
    process.env.OPENROUTER_SITE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    "http://localhost:3000"
  );
}

/** When true, generate-prompt includes debugOptionContext in the JSON response. */
export function isDebugOptionContextEnabled(): boolean {
  const flag = process.env.DEBUG_PROMPT_OPTIONS?.trim().toLowerCase();
  if (flag === "1" || flag === "true" || flag === "yes") return true;
  return process.env.NODE_ENV === "development";
}

import {
  AVOID_MAX_LENGTH,
  DETAIL_MAX_LENGTH,
  KEYWORDS_MAX_LENGTH,
  KEYWORDS_MIN_LENGTH,
  SUGGEST_KEYWORDS_MIN_LENGTH,
} from "@/lib/config";
import {
  ASPECT_RATIO_OPTIONS,
  CAMERA_OPTIONS,
  COLOR_OPTIONS,
  LIGHTING_OPTIONS,
  MOOD_OPTIONS,
  QUALITY_OPTIONS,
  STYLE_OPTIONS,
  TARGET_OPTIONS,
} from "@/lib/constants";
import {
  DEFAULT_PROMPT_OPTIONS,
  type AspectRatio,
  type CameraPreset,
  type ColorPreset,
  type GeneratePromptInput,
  type LightingPreset,
  type MoodPreset,
  type QualityPreset,
  type StylePreset,
  type TargetTool,
} from "@/lib/types";

const STYLE_VALUES = new Set(STYLE_OPTIONS.map((o) => o.value));
const TARGET_VALUES = new Set(TARGET_OPTIONS.map((o) => o.value));
const MOOD_VALUES = new Set(MOOD_OPTIONS.map((o) => o.value));
const ASPECT_VALUES = new Set(ASPECT_RATIO_OPTIONS.map((o) => o.value));
const LIGHTING_VALUES = new Set(LIGHTING_OPTIONS.map((o) => o.value));
const CAMERA_VALUES = new Set(CAMERA_OPTIONS.map((o) => o.value));
const COLOR_VALUES = new Set(COLOR_OPTIONS.map((o) => o.value));
const QUALITY_VALUES = new Set(QUALITY_OPTIONS.map((o) => o.value));

function pickEnum<T extends string>(
  value: unknown,
  allowed: Set<T>,
  fallback: T
): T {
  if (typeof value === "string" && allowed.has(value as T)) {
    return value as T;
  }
  return fallback;
}

function pickOptionalString(
  value: unknown,
  maxLength: number
): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLength);
}

export function parseGeneratePromptBody(
  body: unknown
): { input: GeneratePromptInput } | { error: string } {
  if (!body || typeof body !== "object") {
    return { error: "요청 형식이 올바르지 않습니다." };
  }

  const raw = body as Record<string, unknown>;
  const keywords =
    typeof raw.keywords === "string" ? raw.keywords.trim() : "";

  if (keywords.length < KEYWORDS_MIN_LENGTH) {
    return { error: "키워드를 1자 이상 입력해 주세요." };
  }

  if (keywords.length > KEYWORDS_MAX_LENGTH) {
    return {
      error: `키워드는 ${KEYWORDS_MAX_LENGTH}자 이하여야 합니다.`,
    };
  }

  const avoid = pickOptionalString(raw.avoid, AVOID_MAX_LENGTH);
  const detail = pickOptionalString(raw.detail, DETAIL_MAX_LENGTH);

  const input: GeneratePromptInput = {
    keywords,
    style: pickEnum<StylePreset>(
      raw.style,
      STYLE_VALUES,
      DEFAULT_PROMPT_OPTIONS.style
    ),
    target: pickEnum<TargetTool>(
      raw.target,
      TARGET_VALUES,
      DEFAULT_PROMPT_OPTIONS.target
    ),
    mood: pickEnum<MoodPreset>(
      raw.mood,
      MOOD_VALUES,
      DEFAULT_PROMPT_OPTIONS.mood
    ),
    aspectRatio: pickEnum<AspectRatio>(
      raw.aspectRatio,
      ASPECT_VALUES,
      DEFAULT_PROMPT_OPTIONS.aspectRatio
    ),
    lighting: pickEnum<LightingPreset>(
      raw.lighting,
      LIGHTING_VALUES,
      DEFAULT_PROMPT_OPTIONS.lighting
    ),
    camera: pickEnum<CameraPreset>(
      raw.camera,
      CAMERA_VALUES,
      DEFAULT_PROMPT_OPTIONS.camera
    ),
    color: pickEnum<ColorPreset>(
      raw.color,
      COLOR_VALUES,
      DEFAULT_PROMPT_OPTIONS.color
    ),
    quality: pickEnum<QualityPreset>(
      raw.quality,
      QUALITY_VALUES,
      DEFAULT_PROMPT_OPTIONS.quality
    ),
    variations: raw.variations === true,
    ...(avoid ? { avoid } : {}),
    ...(detail ? { detail } : {}),
  };

  return { input };
}

export function parseSuggestKeywordsBody(
  body: unknown
): { keywords: string } | { error: string } {
  if (!body || typeof body !== "object") {
    return { error: "요청 형식이 올바르지 않습니다." };
  }

  const raw = body as Record<string, unknown>;
  const keywords =
    typeof raw.keywords === "string" ? raw.keywords.trim() : "";

  if (keywords.length < SUGGEST_KEYWORDS_MIN_LENGTH) {
    return {
      error: `키워드는 ${SUGGEST_KEYWORDS_MIN_LENGTH}자 이상 입력해 주세요.`,
    };
  }

  if (keywords.length > KEYWORDS_MAX_LENGTH) {
    return {
      error: `키워드는 ${KEYWORDS_MAX_LENGTH}자 이하여야 합니다.`,
    };
  }

  return { keywords };
}

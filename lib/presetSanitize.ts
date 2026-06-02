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
import type { KeywordFormValues } from "@/lib/types";

const ENUM_VALIDATORS = {
  style: new Set(STYLE_OPTIONS.map((o) => o.value)),
  target: new Set(TARGET_OPTIONS.map((o) => o.value)),
  mood: new Set(MOOD_OPTIONS.map((o) => o.value)),
  aspectRatio: new Set(ASPECT_RATIO_OPTIONS.map((o) => o.value)),
  lighting: new Set(LIGHTING_OPTIONS.map((o) => o.value)),
  camera: new Set(CAMERA_OPTIONS.map((o) => o.value)),
  color: new Set(COLOR_OPTIONS.map((o) => o.value)),
  quality: new Set(QUALITY_OPTIONS.map((o) => o.value)),
} as const;

/** Strip unknown enum values from decoded preset query params. */
export function sanitizePreset(
  partial: Partial<KeywordFormValues>
): Partial<KeywordFormValues> {
  const out: Partial<KeywordFormValues> = {};
  if (typeof partial.keywords === "string") out.keywords = partial.keywords;
  if (typeof partial.detail === "string") out.detail = partial.detail;
  (Object.keys(ENUM_VALIDATORS) as (keyof typeof ENUM_VALIDATORS)[]).forEach(
    (key) => {
      const value = partial[key];
      const validator = ENUM_VALIDATORS[key] as Set<string>;
      if (typeof value === "string" && validator.has(value)) {
        // @ts-expect-error narrowed by validator set above
        out[key] = value;
      }
    }
  );
  return out;
}

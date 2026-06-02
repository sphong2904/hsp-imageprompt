import { DEFAULT_PROMPT_OPTIONS, type KeywordFormValues } from "@/lib/types";

/**
 * Encode the current form options into a URL query string for sharing/bookmarking.
 * Only non-default values are included to keep the link short.
 */
export function encodePreset(values: KeywordFormValues): string {
  const params = new URLSearchParams();

  if (values.keywords?.trim()) params.set("k", values.keywords.trim());
  if (values.style && values.style !== DEFAULT_PROMPT_OPTIONS.style)
    params.set("style", values.style);
  if (values.target && values.target !== DEFAULT_PROMPT_OPTIONS.target)
    params.set("target", values.target);
  if (values.mood && values.mood !== DEFAULT_PROMPT_OPTIONS.mood)
    params.set("mood", values.mood);
  if (
    values.aspectRatio &&
    values.aspectRatio !== DEFAULT_PROMPT_OPTIONS.aspectRatio
  )
    params.set("ar", values.aspectRatio);
  if (values.lighting && values.lighting !== DEFAULT_PROMPT_OPTIONS.lighting)
    params.set("light", values.lighting);
  if (values.camera && values.camera !== DEFAULT_PROMPT_OPTIONS.camera)
    params.set("cam", values.camera);
  if (values.color && values.color !== DEFAULT_PROMPT_OPTIONS.color)
    params.set("color", values.color);
  if (values.quality && values.quality !== DEFAULT_PROMPT_OPTIONS.quality)
    params.set("q", values.quality);
  if (values.detail?.trim()) params.set("detail", values.detail.trim());

  return params.toString();
}

/**
 * Decode URL query params into a partial form values object.
 * Validation of enum membership happens later in the form via fallback.
 */
export function decodePreset(
  search: string
): Partial<KeywordFormValues> | null {
  const params = new URLSearchParams(search);
  if ([...params.keys()].length === 0) return null;

  const out: Partial<KeywordFormValues> = {};
  const k = params.get("k");
  if (k) out.keywords = k;
  const style = params.get("style");
  if (style) out.style = style as KeywordFormValues["style"];
  const target = params.get("target");
  if (target) out.target = target as KeywordFormValues["target"];
  const mood = params.get("mood");
  if (mood) out.mood = mood as KeywordFormValues["mood"];
  const ar = params.get("ar");
  if (ar) out.aspectRatio = ar as KeywordFormValues["aspectRatio"];
  const light = params.get("light");
  if (light) out.lighting = light as KeywordFormValues["lighting"];
  const cam = params.get("cam");
  if (cam) out.camera = cam as KeywordFormValues["camera"];
  const color = params.get("color");
  if (color) out.color = color as KeywordFormValues["color"];
  const q = params.get("q");
  if (q) out.quality = q as KeywordFormValues["quality"];
  const detail = params.get("detail");
  if (detail) out.detail = detail;

  return out;
}

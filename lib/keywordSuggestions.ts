import { SUGGEST_KEYWORDS_MIN_COUNT } from "@/lib/config";

export const SUGGEST_KEYWORDS_SYSTEM = `You are an expert at suggesting complementary keywords for AI image generation prompts.

Given the user's current keywords (Korean or English), suggest 4 to 6 related keywords or short phrases they can add to enrich the scene.

Rules:
- Each suggestion: 2 to 8 words, Korean preferred when input is Korean.
- Cover diverse axes: place, style, lighting, mood, materials, composition, time of day.
- Do NOT repeat or closely duplicate anything already in the user's input (compare comma-separated parts).
- Do NOT output full sentences or markdown.
- Output valid JSON only matching the schema: {"suggestions": ["...", "..."]}`;

export const SUGGEST_KEYWORDS_JSON_SCHEMA = {
  type: "object",
  properties: {
    suggestions: {
      type: "array",
      items: { type: "string" },
      description: "4-6 related keywords or short phrases to add",
    },
  },
  required: ["suggestions"],
} as const;

export function buildSuggestKeywordsUserMessage(keywords: string): string {
  return [
    "Suggest related keywords to add to this input.",
    "",
    `Current keywords: ${keywords}`,
    "",
    'Respond with JSON only: {"suggestions": ["keyword1", "keyword2", ...]}',
  ].join("\n");
}

function tokenizeKeywords(text: string): string[] {
  return text
    .split(/[,，]/)
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
}

export function filterKeywordSuggestions(
  suggestions: string[],
  inputKeywords: string
): string[] {
  const existing = new Set(tokenizeKeywords(inputKeywords));
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of suggestions) {
    const trimmed = item.trim();
    if (!trimmed) continue;

    const key = trimmed.toLowerCase();
    if (existing.has(key)) continue;
    if (seen.has(key)) continue;

    seen.add(key);
    result.push(trimmed);
  }

  return result;
}

export function parseSuggestKeywordsResponse(
  raw: string,
  inputKeywords: string
): string[] {
  let jsonText = raw.trim();
  jsonText = jsonText.replace(/^```[\w]*\n?/i, "").replace(/\n?```$/i, "");

  const parsed = JSON.parse(jsonText) as { suggestions?: unknown };
  if (!Array.isArray(parsed.suggestions)) {
    throw new Error("연관 키워드 응답 형식이 올바르지 않습니다.");
  }

  const strings = parsed.suggestions.filter(
    (item): item is string => typeof item === "string"
  );

  const filtered = filterKeywordSuggestions(strings, inputKeywords);
  if (filtered.length < SUGGEST_KEYWORDS_MIN_COUNT) {
    throw new Error("연관 키워드가 충분하지 않습니다.");
  }

  return filtered.slice(0, 6);
}

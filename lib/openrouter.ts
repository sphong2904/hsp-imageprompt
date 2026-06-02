import {
  getOpenRouterApiKey,
  getOpenRouterReferer,
  getOpenRouterSuggestModels,
  OPENROUTER_CHAT_URL,
  OPENROUTER_SUGGESTION_CONFIG,
} from "@/lib/config";
import {
  buildSuggestKeywordsUserMessage,
  parseSuggestKeywordsResponse,
  SUGGEST_KEYWORDS_JSON_SCHEMA,
  SUGGEST_KEYWORDS_SYSTEM,
} from "@/lib/keywordSuggestions";

type OpenRouterMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type OpenRouterChatResponse = {
  choices?: Array<{
    message?: { content?: string | null };
  }>;
  error?: { message?: string; code?: number };
};

type ResponseFormat =
  | {
      type: "json_schema";
      json_schema: {
        name: string;
        strict: boolean;
        schema: Record<string, unknown>;
      };
    }
  | { type: "json_object" };

export class OpenRouterError extends Error {
  status: number;
  model?: string;

  constructor(message: string, status: number, model?: string) {
    super(message);
    this.name = "OpenRouterError";
    this.status = status;
    this.model = model;
  }
}

const MESSAGES: OpenRouterMessage[] = [
  { role: "system", content: SUGGEST_KEYWORDS_SYSTEM },
];

function buildUserMessages(keywords: string): OpenRouterMessage[] {
  return [
    ...MESSAGES,
    { role: "user", content: buildSuggestKeywordsUserMessage(keywords) },
  ];
}

async function chatCompletion(
  messages: OpenRouterMessage[],
  responseFormat: ResponseFormat,
  options: { model: string; models?: string[] }
): Promise<string> {
  const body: Record<string, unknown> = {
    model: options.model,
    messages,
    ...OPENROUTER_SUGGESTION_CONFIG,
    response_format: responseFormat,
  };

  if (options.models && options.models.length > 1) {
    body.models = options.models;
  }

  const response = await fetch(OPENROUTER_CHAT_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getOpenRouterApiKey()}`,
      "Content-Type": "application/json",
      "HTTP-Referer": getOpenRouterReferer(),
      "X-Title": "Image Prompt Generator",
    },
    body: JSON.stringify(body),
  });

  const data = (await response.json()) as OpenRouterChatResponse;

  if (!response.ok) {
    const detail = data.error?.message ?? response.statusText;
    throw new OpenRouterError(detail, response.status, options.model);
  }

  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) {
    throw new OpenRouterError(
      "연관 키워드 제안에서 빈 응답을 반환했습니다.",
      response.status,
      options.model
    );
  }

  return content;
}

async function suggestWithFormat(
  keywords: string,
  responseFormat: ResponseFormat,
  options: { model: string; models?: string[] }
): Promise<string[]> {
  const messages = buildUserMessages(keywords);
  const raw = await chatCompletion(messages, responseFormat, options);
  return parseSuggestKeywordsResponse(raw, keywords);
}

async function trySuggest(
  keywords: string,
  options: { model: string; models?: string[] }
): Promise<string[]> {
  try {
    return await suggestWithFormat(keywords, { type: "json_object" }, options);
  } catch (jsonObjectError) {
    try {
      return await suggestWithFormat(
        keywords,
        {
          type: "json_schema",
          json_schema: {
            name: "keyword_suggestions",
            strict: true,
            schema: SUGGEST_KEYWORDS_JSON_SCHEMA as unknown as Record<
              string,
              unknown
            >,
          },
        },
        options
      );
    } catch {
      throw jsonObjectError;
    }
  }
}

export async function suggestRelatedKeywords(
  keywords: string
): Promise<string[]> {
  const models = getOpenRouterSuggestModels();
  let lastError: unknown;

  try {
    return await trySuggest(keywords, {
      model: models[0],
      models: models.length > 1 ? models : undefined,
    });
  } catch (error) {
    lastError = error;
    console.error("[openrouter] models fallback failed", models, error);
  }

  for (const model of models) {
    try {
      return await trySuggest(keywords, { model });
    } catch (error) {
      lastError = error;
      console.error("[openrouter] model failed", model, error);
    }
  }

  throw lastError;
}

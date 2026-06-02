import { NextResponse } from "next/server";
import { getOpenRouterSuggestModels } from "@/lib/config";
import { OpenRouterError, suggestRelatedKeywords } from "@/lib/openrouter";
import { parseSuggestKeywordsBody } from "@/lib/validation";

export const maxDuration = 15;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = parseSuggestKeywordsBody(body);

    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const suggestions = await suggestRelatedKeywords(parsed.keywords);
    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("[suggest-keywords]", error);

    const models = getOpenRouterSuggestModels().join(", ");

    if (error instanceof OpenRouterError) {
      if (error.status === 429) {
        return NextResponse.json(
          {
            error:
              "OpenRouter 요청 한도에 도달했습니다. 잠시 후 다시 시도해 주세요.",
          },
          { status: 429 }
        );
      }

      if (error.status === 401 || error.status === 403) {
        return NextResponse.json(
          {
            error:
              "OpenRouter API 키가 유효하지 않습니다. OPENROUTER_API_KEY를 확인해 주세요.",
          },
          { status: 401 }
        );
      }

      if (error.status === 400 || error.status === 404) {
        return NextResponse.json(
          {
            error: `OpenRouter 모델을 사용할 수 없습니다 (${error.model ?? models}). OPENROUTER_SUGGEST_MODELS를 확인해 주세요.`,
          },
          { status: 400 }
        );
      }

      if (error.status === 503 || error.status === 502) {
        return NextResponse.json(
          {
            error:
              "OpenRouter 모델을 일시적으로 사용할 수 없습니다. 잠시 후 다시 시도해 주세요.",
          },
          { status: 503 }
        );
      }

      return NextResponse.json(
        {
          error:
            error.message ||
            "연관 키워드를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
        },
        { status: error.status >= 400 ? error.status : 500 }
      );
    }

    const message =
      error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다.";

    if (message.includes("OPENROUTER_API_KEY")) {
      return NextResponse.json({ error: message }, { status: 500 });
    }

    return NextResponse.json(
      { error: message || "연관 키워드를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}

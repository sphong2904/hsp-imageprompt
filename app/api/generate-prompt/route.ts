import { ApiError } from "@google/genai";
import { NextResponse } from "next/server";
import { isDebugOptionContextEnabled } from "@/lib/config";
import { generateImagePrompt } from "@/lib/gemini";
import { buildOptionContext } from "@/lib/prompts";
import { parseGeneratePromptBody } from "@/lib/validation";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = parseGeneratePromptBody(body);

    if ("error" in parsed) {
      return NextResponse.json({ error: parsed.error }, { status: 400 });
    }

    const result = await generateImagePrompt(parsed.input);

    if (isDebugOptionContextEnabled()) {
      return NextResponse.json({
        ...result,
        debugOptionContext: buildOptionContext(parsed.input),
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("[generate-prompt]", error);

    if (error instanceof ApiError) {
      if (error.status === 429) {
        return NextResponse.json(
          {
            error:
              "API 요청 한도에 도달했습니다. 잠시 후 다시 시도하거나 Google AI Studio에서 한도를 확인해 주세요.",
          },
          { status: 429 }
        );
      }

      if (error.status === 503 || error.status === 529) {
        return NextResponse.json(
          {
            error:
              "모델 사용량이 많아 일시적으로 이용할 수 없습니다. 잠시 후 다시 시도해 주세요.",
          },
          { status: 503 }
        );
      }

      if (error.status === 401 || error.status === 403) {
        return NextResponse.json(
          {
            error:
              "API 키가 유효하지 않습니다. GEMINI_API_KEY를 확인해 주세요.",
          },
          { status: 401 }
        );
      }
    }

    const message =
      error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다.";

    if (message.includes("GEMINI_API_KEY")) {
      return NextResponse.json({ error: message }, { status: 500 });
    }

    return NextResponse.json(
      { error: "프롬프트 생성에 실패했습니다. 잠시 후 다시 시도해 주세요." },
      { status: 500 }
    );
  }
}

"use client";

import { useState } from "react";
import { Button, Card, Chip, TextArea } from "@heroui/react";
import type { TargetTool } from "@/lib/types";

type PromptResultProps = {
  prompt: string;
  negativePrompt: string;
  summary: string;
  variations: string[];
  target: TargetTool;
  onPromptChange: (value: string) => void;
  onApplyVariation: (value: string) => void;
  onRegenerate: () => void;
  isLoading: boolean;
};

function useCopy() {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
    setTimeout(() => setStatus("idle"), 2000);
  }
  return { status, copy };
}

function CopyButton({
  text,
  label = "복사",
  disabled,
}: {
  text: string;
  label?: string;
  disabled?: boolean;
}) {
  const { status, copy } = useCopy();
  const display =
    status === "copied" ? "복사됨" : status === "error" ? "복사 실패" : label;
  return (
    <Button
      variant="outline"
      size="sm"
      onPress={() => copy(text)}
      isDisabled={disabled || !text.trim()}
      className="font-medium bg-background/50 backdrop-blur-sm"
    >
      {display}
    </Button>
  );
}

export function PromptResult({
  prompt,
  negativePrompt,
  summary,
  variations,
  target,
  onPromptChange,
  onApplyVariation,
  onRegenerate,
  isLoading,
}: PromptResultProps) {
  function handleDownload() {
    const parts = [prompt];
    if (negativePrompt && target !== "midjourney") {
      parts.push("", "[Negative prompt]", negativePrompt);
    }
    const blob = new Blob([parts.join("\n")], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "image-prompt.txt";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const showNegativeBlock = target !== "midjourney" && !!negativePrompt.trim();

  return (
    <Card className="w-full backdrop-blur-xl bg-background/40 border-default-200/50 shadow-xl transition-all duration-300 hover:shadow-2xl hover:bg-background/50">
      <Card.Header className="pb-2 pt-6 px-6 sm:px-8">
        <Card.Title className="text-xl font-semibold">2. 프롬프트 편집</Card.Title>
        <Card.Description className="text-base text-muted-foreground mt-1">
          내용을 수정한 뒤 복사하거나 TXT로 저장할 수 있습니다.
        </Card.Description>
      </Card.Header>
      <Card.Content className="flex flex-col gap-6 px-6 sm:px-8 pb-6 sm:pb-8">
        {summary && (
          <div className="rounded-lg border border-default-200/50 bg-background/30 p-4">
            <p className="text-xs font-medium text-muted-foreground mb-1">
              이 프롬프트가 묘사하는 장면
            </p>
            <p className="text-sm leading-relaxed text-foreground/90">
              {summary}
            </p>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-foreground/80">
              {target === "stable-diffusion"
                ? "Positive prompt"
                : "프롬프트"}
            </span>
            {target === "midjourney" && (
              <Chip variant="secondary" className="text-xs">
                <Chip.Label className="text-xs">--ar / --no 자동 포함</Chip.Label>
              </Chip>
            )}
          </div>
          <TextArea
            value={prompt}
            onChange={(e) => onPromptChange(e.target.value)}
            rows={10}
            disabled={isLoading}
            fullWidth
            variant="secondary"
            className="font-mono text-sm leading-relaxed"
          />
          <div className="flex flex-wrap gap-3">
            <CopyButton text={prompt} label="클립보드 복사" disabled={isLoading} />
            <Button
              variant="outline"
              size="sm"
              onPress={handleDownload}
              isDisabled={!prompt.trim() || isLoading}
              className="font-medium bg-background/50 backdrop-blur-sm"
            >
              TXT 다운로드
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onPress={onRegenerate}
              isDisabled={isLoading}
              isPending={isLoading}
              className="font-medium ml-auto"
            >
              다시 생성
            </Button>
          </div>
        </div>

        {showNegativeBlock && (
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-foreground/80">
              Negative prompt
            </span>
            <TextArea
              value={negativePrompt}
              readOnly
              rows={2}
              fullWidth
              variant="secondary"
              className="font-mono text-sm leading-relaxed"
            />
            <div className="flex flex-wrap gap-3">
              <CopyButton
                text={negativePrompt}
                label="네거티브 복사"
                disabled={isLoading}
              />
            </div>
          </div>
        )}

        {variations.length > 0 && (
          <div className="flex flex-col gap-3">
            <hr className="border-default-200/50" />
            <span className="text-sm font-medium text-foreground/80">
              변형 ({variations.length})
            </span>
            {variations.map((variation, index) => (
              <div
                key={index}
                className="rounded-lg border border-default-200/50 bg-background/30 p-4"
              >
                <p className="font-mono text-sm leading-relaxed text-foreground/90 whitespace-pre-wrap">
                  {variation}
                </p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <CopyButton text={variation} disabled={isLoading} />
                  <Button
                    variant="ghost"
                    size="sm"
                    onPress={() => onApplyVariation(variation)}
                    isDisabled={isLoading}
                    className="font-medium"
                  >
                    메인으로 적용
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card.Content>
    </Card>
  );
}

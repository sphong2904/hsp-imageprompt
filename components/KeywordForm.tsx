"use client";

import { useEffect, useRef, useState } from "react";
import {
  ASPECT_RATIO_OPTIONS,
  CAMERA_OPTIONS,
  COLOR_OPTIONS,
  KEYWORD_EXAMPLES,
  KEYWORD_SOFT_MIN_LENGTH,
  LIGHTING_OPTIONS,
  MOOD_OPTIONS,
  QUALITY_OPTIONS,
  RANDOM_KEYWORD_IDEAS,
  STYLE_OPTIONS,
  TARGET_OPTIONS,
} from "@/lib/constants";
import {
  SUGGEST_KEYWORDS_DEBOUNCE_MS,
  SUGGEST_KEYWORDS_MIN_LENGTH,
} from "@/lib/config";
import { NEGATIVE_PRESETS } from "@/lib/optionHelp";
import type { KeywordFormValues, NegativePresetKey } from "@/lib/types";
import { Button, Card, Chip, Spinner, TextArea } from "@heroui/react";
import { AnimatePresence, motion } from "framer-motion";
import { FieldLabelWithHelp } from "@/components/FieldLabelWithHelp";
import { OptionSelect } from "@/components/OptionSelect";

type KeywordFormProps = {
  values: KeywordFormValues;
  onChange: (values: KeywordFormValues) => void;
  onSubmit: () => void;
  onSharePreset: () => void;
  isLoading: boolean;
};

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden
      className={`size-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function DiceIcon() {
  return (
    <svg
      aria-hidden
      className="size-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect width="18" height="18" x="3" y="3" rx="3" />
      <path d="M8 8h.01M16 8h.01M8 16h.01M16 16h.01M12 12h.01" />
    </svg>
  );
}

export function KeywordForm({
  values,
  onChange,
  onSubmit,
  onSharePreset,
  isLoading,
}: KeywordFormProps) {
  const keywords = values.keywords ?? "";
  const showShortHint =
    keywords.trim().length > 0 && keywords.trim().length < KEYWORD_SOFT_MIN_LENGTH;

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [chipSuggestions, setChipSuggestions] =
    useState<string[]>(KEYWORD_EXAMPLES);
  const [suggestionsSource, setSuggestionsSource] = useState<"default" | "ai">(
    "default"
  );
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState<string | null>(
    null
  );
  const lastAiSuggestionsRef = useRef<string[]>([]);

  const negativeKeys = values.negativeKeys ?? [];

  function patch(partial: Partial<KeywordFormValues>) {
    onChange({ ...values, ...partial });
  }

  function appendKeyword(term: string) {
    const current = keywords.trim();
    patch({
      keywords: current ? `${current}, ${term}` : term,
    });
  }

  function toggleNegative(key: NegativePresetKey) {
    const set = new Set(negativeKeys);
    if (set.has(key)) {
      set.delete(key);
    } else {
      set.add(key);
    }
    patch({ negativeKeys: [...set] });
  }

  function randomInspiration() {
    const idea =
      RANDOM_KEYWORD_IDEAS[
        Math.floor(Math.random() * RANDOM_KEYWORD_IDEAS.length)
      ];
    const randomStyle =
      STYLE_OPTIONS[Math.floor(Math.random() * STYLE_OPTIONS.length)].value;
    const randomMood =
      MOOD_OPTIONS[Math.floor(Math.random() * MOOD_OPTIONS.length)].value;
    patch({ keywords: idea, style: randomStyle, mood: randomMood });
  }

  useEffect(() => {
    const trimmed = keywords.trim();

    if (trimmed.length < SUGGEST_KEYWORDS_MIN_LENGTH) {
      setChipSuggestions(KEYWORD_EXAMPLES);
      setSuggestionsSource("default");
      setSuggestionsLoading(false);
      setSuggestionsError(null);
      return;
    }

    if (isLoading) {
      return;
    }

    const controller = new AbortController();

    const timeoutId = setTimeout(async () => {
      setSuggestionsLoading(true);
      setSuggestionsError(null);

      try {
        const res = await fetch("/api/suggest-keywords", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ keywords: trimmed }),
          signal: controller.signal,
        });

        const raw = await res.text();
        let data: { suggestions?: string[]; error?: string };
        try {
          data = raw ? JSON.parse(raw) : {};
        } catch {
          throw new Error("서버 응답을 처리할 수 없습니다.");
        }

        if (!res.ok) {
          throw new Error(data.error ?? "연관 키워드를 불러오지 못했습니다.");
        }

        if (!data.suggestions?.length) {
          throw new Error("연관 키워드가 비어 있습니다.");
        }

        lastAiSuggestionsRef.current = data.suggestions;
        setChipSuggestions(data.suggestions);
        setSuggestionsSource("ai");
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }

        const message =
          err instanceof Error
            ? err.message
            : "연관 키워드를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
        setSuggestionsError(message);

        if (lastAiSuggestionsRef.current.length > 0) {
          setChipSuggestions(lastAiSuggestionsRef.current);
          setSuggestionsSource("ai");
        } else {
          setChipSuggestions(KEYWORD_EXAMPLES);
          setSuggestionsSource("default");
        }
      } finally {
        setSuggestionsLoading(false);
      }
    }, SUGGEST_KEYWORDS_DEBOUNCE_MS);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [keywords, isLoading]);

  return (
    <Card className="w-full backdrop-blur-xl bg-background/40 border-default-200/50 shadow-xl transition-all duration-300 hover:shadow-2xl hover:bg-background/50">
      <Card.Header className="pb-2 pt-6 px-6 sm:px-8">
        <Card.Title className="text-xl font-semibold">1. 키워드 입력</Card.Title>
        <Card.Description className="text-base text-muted-foreground mt-1">
          주제, 장소, 스타일, 조명을 쉼표로 구분해 입력하면 더 풍부한
          프롬프트가 만들어집니다.
        </Card.Description>
      </Card.Header>
      <Card.Content className="flex flex-col gap-6 px-6 sm:px-8 pb-6 sm:pb-8">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <FieldLabelWithHelp
              htmlFor="keywords"
              label="키워드"
              helpKey="keywords"
            />
            <Button
              variant="ghost"
              size="sm"
              onPress={randomInspiration}
              isDisabled={isLoading}
              className="text-muted-foreground hover:text-foreground"
            >
              <DiceIcon />
              랜덤 영감
            </Button>
          </div>
          <TextArea
            id="keywords"
            variant="secondary"
            placeholder="고양이, 창가, 일몰, 수채화, 따뜻한 빛"
            value={keywords}
            onChange={(e) => patch({ keywords: e.target.value })}
            rows={3}
            disabled={isLoading}
            maxLength={500}
            fullWidth
            className="text-base"
          />
          {showShortHint && (
            <p className="text-sm text-warning" role="status">
              키워드가 짧습니다. 주제·장소·스타일·조명을 포함하면 결과가
              좋아집니다.
            </p>
          )}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                관련 키워드
              </span>
              {suggestionsLoading && (
                <Spinner size="sm" className="text-muted-foreground" />
              )}
            </div>
            <div
              className="flex flex-wrap gap-2"
              aria-busy={suggestionsLoading}
              aria-live="polite"
            >
              {chipSuggestions.map((term) => (
                <Chip
                  key={`${suggestionsSource}-${term}`}
                  variant="secondary"
                  className="cursor-pointer"
                  onClick={() => !isLoading && appendKeyword(term)}
                >
                  <Chip.Label className="text-xs">{term}</Chip.Label>
                </Chip>
              ))}
            </div>
            {suggestionsError && (
              <p className="text-sm text-warning" role="alert">
                {suggestionsError}
              </p>
            )}
          </div>
        </div>

        <hr className="border-default-200/50" />

        <div className="grid gap-4 sm:grid-cols-2">
          <OptionSelect
            id="style"
            label="스타일"
            helpKey="style"
            value={values.style ?? "auto"}
            options={STYLE_OPTIONS}
            onChange={(style) => patch({ style })}
            isDisabled={isLoading}
          />
          <OptionSelect
            id="target"
            label="대상 도구"
            helpKey="target"
            value={values.target ?? "generic"}
            options={TARGET_OPTIONS}
            onChange={(target) => patch({ target })}
            isDisabled={isLoading}
          />
        </div>

        <div className="flex flex-col gap-4">
          <button
            type="button"
            onClick={() => setShowAdvanced((v) => !v)}
            className="flex items-center justify-between rounded-lg px-1 py-1 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
            aria-expanded={showAdvanced}
          >
            <span>고급 옵션 (분위기·조명·카메라·색감·품질)</span>
            <ChevronIcon open={showAdvanced} />
          </button>

          <AnimatePresence initial={false}>
            {showAdvanced && (
              <motion.div
                key="advanced"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="grid gap-4 sm:grid-cols-2 pt-1">
                  <OptionSelect
                    id="mood"
                    label="분위기"
                    helpKey="mood"
                    value={values.mood ?? "auto"}
                    options={MOOD_OPTIONS}
                    onChange={(mood) => patch({ mood })}
                    isDisabled={isLoading}
                  />
                  <OptionSelect
                    id="aspectRatio"
                    label="화면 비율"
                    helpKey="aspectRatio"
                    value={values.aspectRatio ?? "auto"}
                    options={ASPECT_RATIO_OPTIONS}
                    onChange={(aspectRatio) => patch({ aspectRatio })}
                    isDisabled={isLoading}
                  />
                  <OptionSelect
                    id="lighting"
                    label="조명"
                    helpKey="lighting"
                    value={values.lighting ?? "auto"}
                    options={LIGHTING_OPTIONS}
                    onChange={(lighting) => patch({ lighting })}
                    isDisabled={isLoading}
                  />
                  <OptionSelect
                    id="camera"
                    label="카메라·렌즈"
                    helpKey="camera"
                    value={values.camera ?? "auto"}
                    options={CAMERA_OPTIONS}
                    onChange={(camera) => patch({ camera })}
                    isDisabled={isLoading}
                  />
                  <OptionSelect
                    id="color"
                    label="색감"
                    helpKey="color"
                    value={values.color ?? "auto"}
                    options={COLOR_OPTIONS}
                    onChange={(color) => patch({ color })}
                    isDisabled={isLoading}
                  />
                  <OptionSelect
                    id="quality"
                    label="품질"
                    helpKey="quality"
                    value={values.quality ?? "standard"}
                    options={QUALITY_OPTIONS}
                    onChange={(quality) => patch({ quality })}
                    isDisabled={isLoading}
                  />
                  <div className="flex flex-col gap-2 sm:col-span-2">
                    <FieldLabelWithHelp
                      htmlFor="detail"
                      label="추가 설명 (선택)"
                      helpKey="detail"
                    />
                    <TextArea
                      id="detail"
                      variant="secondary"
                      placeholder="예: 고양이는 창가에 앉아 밖을 바라보고 있다"
                      value={values.detail ?? ""}
                      onChange={(e) => patch({ detail: e.target.value })}
                      rows={2}
                      disabled={isLoading}
                      maxLength={300}
                      fullWidth
                      className="text-base"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <hr className="border-default-200/50" />

        <div className="flex flex-col gap-2">
          <FieldLabelWithHelp
            htmlFor="avoid"
            label="제외 요소 (선택)"
            helpKey="avoid"
          />
          <div className="flex flex-wrap gap-2">
            {NEGATIVE_PRESETS.map((preset) => {
              const active = negativeKeys.includes(preset.key);
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => !isLoading && toggleNegative(preset.key)}
                  disabled={isLoading}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50 ${
                    active
                      ? "border-danger/40 bg-danger/15 text-danger"
                      : "border-default-200/60 bg-background/40 text-muted-foreground hover:text-foreground"
                  }`}
                  aria-pressed={active}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          <TextArea
            id="avoid"
            variant="secondary"
            placeholder="직접 입력: 예) 흐릿한 배경, 군중"
            value={values.avoidCustom ?? ""}
            onChange={(e) => patch({ avoidCustom: e.target.value })}
            rows={2}
            disabled={isLoading}
            maxLength={200}
            fullWidth
            className="text-base"
          />
        </div>

        <hr className="border-default-200/50" />

        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={values.variations ?? false}
            onChange={(e) => patch({ variations: e.target.checked })}
            disabled={isLoading}
            className="mt-0.5 size-4 accent-violet-600"
          />
          <span className="flex flex-col">
            <span className="text-sm font-medium text-foreground/80">
              변형 2종 함께 생성
            </span>
            <span className="text-xs text-muted-foreground">
              톤·구도가 다른 대안 프롬프트를 추가로 받습니다. (무료 한도 절약을
              위해 1회 호출로 처리)
            </span>
          </span>
        </label>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            size="lg"
            variant="primary"
            onPress={onSubmit}
            isDisabled={isLoading || !keywords.trim()}
            isPending={isLoading}
            className="px-8 text-base font-medium shadow-[0_0_20px_rgba(59,130,246,0.5)] bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 transition-all duration-300"
          >
            {isLoading ? (
              <>
                <Spinner size="sm" color="current" />
                생성 중…
              </>
            ) : (
              "프롬프트 생성"
            )}
          </Button>
          <Button
            variant="ghost"
            onPress={onSharePreset}
            isDisabled={isLoading || !keywords.trim()}
            className="font-medium text-muted-foreground hover:text-foreground"
          >
            프리셋 링크 복사
          </Button>
        </div>
      </Card.Content>
    </Card>
  );
}

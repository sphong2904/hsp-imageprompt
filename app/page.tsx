"use client";

import { useEffect, useRef, useState } from "react";
import { Alert } from "@heroui/react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { KeywordForm } from "@/components/KeywordForm";
import { PromptResult } from "@/components/PromptResult";
import { HistoryPanel } from "@/components/HistoryPanel";
import { Onboarding } from "@/components/Onboarding";
import { composeAvoid } from "@/lib/optionHelp";
import {
  addHistory,
  clearHistory,
  loadHistory,
  removeHistory,
  sortedHistory,
  togglePin,
} from "@/lib/history";
import { decodePreset, encodePreset } from "@/lib/preset";
import { sanitizePreset } from "@/lib/presetSanitize";
import {
  DEFAULT_PROMPT_OPTIONS,
  type GeneratePromptInput,
  type HistoryEntry,
  type KeywordFormValues,
  type PromptResultData,
} from "@/lib/types";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24 },
  },
};

const initialFormValues: KeywordFormValues = {
  keywords: "",
  ...DEFAULT_PROMPT_OPTIONS,
  negativeKeys: [],
  avoidCustom: "",
};

export default function Home() {
  const [formValues, setFormValues] =
    useState<KeywordFormValues>(initialFormValues);
  const [result, setResult] = useState<PromptResultData | null>(null);
  const [prompt, setPrompt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [retryIn, setRetryIn] = useState(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setHistory(sortedHistory(loadHistory()));
    if (typeof window !== "undefined" && window.location.search) {
      const decoded = decodePreset(window.location.search);
      if (decoded) {
        setFormValues((prev) => ({ ...prev, ...sanitizePreset(decoded) }));
      }
    }
  }, []);

  useEffect(() => {
    if (retryIn <= 0) return;
    const id = setInterval(() => setRetryIn((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(id);
  }, [retryIn]);

  function showToast(message: string) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  }

  async function generate() {
    const trimmed = formValues.keywords.trim();
    if (!trimmed) {
      setError("키워드를 입력해 주세요.");
      return;
    }

    setIsLoading(true);
    setError(null);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 90_000);

    try {
      const avoid = composeAvoid(
        formValues.negativeKeys,
        formValues.avoidCustom
      );

      const payload: GeneratePromptInput = {
        keywords: trimmed,
        style: formValues.style,
        target: formValues.target,
        mood: formValues.mood,
        aspectRatio: formValues.aspectRatio,
        lighting: formValues.lighting,
        camera: formValues.camera,
        color: formValues.color,
        quality: formValues.quality,
        variations: formValues.variations,
        ...(avoid ? { avoid } : {}),
        ...(formValues.detail?.trim()
          ? { detail: formValues.detail.trim() }
          : {}),
      };

      const res = await fetch("/api/generate-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const raw = await res.text();
      let data: Partial<PromptResultData> & { error?: string };
      try {
        data = raw ? JSON.parse(raw) : {};
      } catch {
        setError(
          "서버 응답을 처리할 수 없습니다. 터미널에서 `npm run dev:clean`으로 개발 서버를 다시 시작해 주세요."
        );
        return;
      }

      if (!res.ok) {
        if (res.status === 429) {
          setRetryIn(30);
        }
        setError(data.error ?? "프롬프트 생성에 실패했습니다.");
        return;
      }

      if (!data.prompt) {
        setError("프롬프트가 비어 있습니다. 다시 시도해 주세요.");
        return;
      }

      const finalResult: PromptResultData = {
        prompt: data.prompt,
        negativePrompt: data.negativePrompt ?? "",
        summary: data.summary ?? "",
        variations: data.variations ?? [],
      };

      setResult(finalResult);
      setPrompt(finalResult.prompt);
      setHistory(
        sortedHistory(addHistory({ ...formValues, keywords: trimmed }, finalResult))
      );
    } catch (err) {
      const isAbort =
        err instanceof DOMException && err.name === "AbortError";
      setError(
        isAbort
          ? "요청 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요."
          : "네트워크 오류가 발생했습니다. 개발 서버가 실행 중인지, 브라우저 주소의 포트가 터미널에 표시된 포트와 같은지 확인해 주세요."
      );
    } finally {
      clearTimeout(timeoutId);
      setIsLoading(false);
    }
  }

  async function sharePreset() {
    const query = encodePreset(formValues);
    const base =
      typeof window !== "undefined"
        ? `${window.location.origin}${window.location.pathname}`
        : "";
    const url = query ? `${base}?${query}` : base;
    try {
      await navigator.clipboard.writeText(url);
      showToast("프리셋 링크를 복사했습니다.");
    } catch {
      showToast("링크 복사에 실패했습니다.");
    }
  }

  function restoreEntry(entry: HistoryEntry) {
    setFormValues({ ...initialFormValues, ...entry.values });
    setResult(entry.result);
    setPrompt(entry.result.prompt);
    setError(null);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleTogglePin(id: string) {
    setHistory(sortedHistory(togglePin(id)));
  }

  function handleRemove(id: string) {
    setHistory(sortedHistory(removeHistory(id)));
  }

  function handleClear() {
    setHistory(sortedHistory(clearHistory()));
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <Onboarding />

      <div className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.1, 1],
            x: [0, 30, 0],
            y: [0, -40, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
          }}
          className="absolute -top-[20%] -left-[10%] h-[500px] w-[500px] rounded-full bg-purple-500/20 blur-[120px]"
        />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            x: [0, -40, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut",
          }}
          className="absolute top-[20%] -right-[10%] h-[600px] w-[600px] rounded-full bg-blue-500/10 blur-[120px]"
        />
      </div>

      <motion.main
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="relative mx-auto flex max-w-3xl flex-col gap-8 px-4 py-16 sm:py-24"
      >
        <motion.header variants={itemVariants} className="space-y-4 text-center">
          <h1 className="font-playfair text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent pb-2">
            Image Prompt Generator
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            키워드만 입력하면 Midjourney, DALL·E, Gemini Image 등에 <br/>바로 쓸 수
            있는 상세 프롬프트를 만들어 드립니다.
          </p>
        </motion.header>

        <motion.div variants={itemVariants}>
          <KeywordForm
            values={formValues}
            onChange={setFormValues}
            onSubmit={generate}
            onSharePreset={sharePreset}
            isLoading={isLoading}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <HistoryPanel
            entries={history}
            onRestore={restoreEntry}
            onTogglePin={handleTogglePin}
            onRemove={handleRemove}
            onClear={handleClear}
          />
        </motion.div>

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, height: 0, scale: 0.95 }}
              animate={{ opacity: 1, height: "auto", scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
            >
              <Alert
                status="danger"
                role="alert"
                className="backdrop-blur-md bg-danger-50/50 border-danger/20"
              >
                <Alert.Indicator />
                <Alert.Content>
                  <Alert.Title>오류</Alert.Title>
                  <Alert.Description>
                    {error}
                    {retryIn > 0 && (
                      <span className="block mt-1 text-sm">
                        {retryIn}초 후 다시 시도할 수 있습니다.
                      </span>
                    )}
                  </Alert.Description>
                </Alert.Content>
              </Alert>
            </motion.div>
          )}

          {result && (
            <motion.div
              key="prompt"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 24 }}
            >
              <PromptResult
                prompt={prompt}
                negativePrompt={result.negativePrompt}
                summary={result.summary}
                variations={result.variations}
                target={formValues.target ?? "generic"}
                onPromptChange={setPrompt}
                onApplyVariation={(v) => {
                  setPrompt(v);
                  if (typeof window !== "undefined") {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }
                }}
                onRegenerate={generate}
                isLoading={isLoading}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.main>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-default-200/50 bg-background/90 px-5 py-2.5 text-sm font-medium shadow-xl backdrop-blur-xl"
            role="status"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

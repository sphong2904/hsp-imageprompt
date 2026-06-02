"use client";

import { useEffect, useState } from "react";
import { Button } from "@heroui/react";
import { AnimatePresence, motion } from "framer-motion";

const STORAGE_KEY = "ipg:onboarded:v1";

const STEPS = [
  {
    title: "1. 키워드 입력",
    body: "그리고 싶은 장면을 한국어나 영어로 자유롭게 적어요. 주제·장소·스타일·조명을 쉼표로 나누면 더 좋습니다. 막막하면 '랜덤 영감' 버튼을 눌러 보세요.",
  },
  {
    title: "2. 옵션 선택",
    body: "스타일과 대상 도구를 고르고, 필요하면 '고급 옵션'을 펼쳐 조명·카메라·색감까지 지정해요. 각 항목의 ? 아이콘에 설명이 있습니다.",
  },
  {
    title: "3. 생성 후 복사",
    body: "프롬프트가 만들어지면 복사하거나 TXT로 저장해 Midjourney·DALL·E 등에 붙여 넣으세요. 결과는 자동으로 히스토리에 저장됩니다.",
  },
];

export function Onboarding() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    try {
      if (!window.localStorage.getItem(STORAGE_KEY)) {
        setVisible(true);
      }
    } catch {
      // ignore
    }
  }, []);

  function dismiss() {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
    setVisible(false);
  }

  function next() {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      dismiss();
    }
  }

  const current = STEPS[step];

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={dismiss}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="사용 안내"
            initial={{ scale: 0.95, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            className="relative w-full max-w-md rounded-2xl border border-default-200/50 bg-background/90 p-6 shadow-2xl backdrop-blur-xl"
          >
            <p className="text-xs font-medium text-violet-500">
              빠른 안내 · {step + 1} / {STEPS.length}
            </p>
            <h2 className="mt-1 text-xl font-semibold">{current.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {current.body}
            </p>
            <div className="mt-6 flex items-center justify-between gap-3">
              <Button
                variant="ghost"
                size="sm"
                onPress={dismiss}
                className="text-muted-foreground"
              >
                건너뛰기
              </Button>
              <div className="flex items-center gap-2">
                {STEPS.map((_, i) => (
                  <span
                    key={i}
                    className={`size-2 rounded-full transition-colors ${
                      i === step ? "bg-violet-500" : "bg-default-300"
                    }`}
                  />
                ))}
              </div>
              <Button
                variant="primary"
                size="sm"
                onPress={next}
                className="bg-gradient-to-r from-blue-600 to-violet-600"
              >
                {step < STEPS.length - 1 ? "다음" : "시작하기"}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

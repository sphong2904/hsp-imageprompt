"use client";

import { useState } from "react";
import { Button, Card } from "@heroui/react";
import { AnimatePresence, motion } from "framer-motion";
import type { HistoryEntry } from "@/lib/types";

type HistoryPanelProps = {
  entries: HistoryEntry[];
  onRestore: (entry: HistoryEntry) => void;
  onTogglePin: (id: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
};

function formatTime(ts: number): string {
  try {
    return new Date(ts).toLocaleString("ko-KR", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function PinIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      aria-hidden
      className="size-4"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 17v5" />
      <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
    </svg>
  );
}

export function HistoryPanel({
  entries,
  onRestore,
  onTogglePin,
  onRemove,
  onClear,
}: HistoryPanelProps) {
  const [open, setOpen] = useState(false);

  if (entries.length === 0) return null;

  return (
    <Card className="w-full backdrop-blur-xl bg-background/40 border-default-200/50 shadow-xl transition-all duration-300 hover:shadow-2xl hover:bg-background/50">
      <Card.Content className="flex flex-col gap-4 px-6 sm:px-8 py-6 sm:py-8">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center justify-between gap-2 text-left"
          aria-expanded={open}
        >
          <span className="text-lg font-semibold">
            히스토리 · 즐겨찾기 ({entries.length})
          </span>
          <svg
            aria-hidden
            className={`size-5 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-2 pt-1">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start gap-3 rounded-lg border border-default-200/50 bg-background/30 p-3"
                  >
                    <button
                      type="button"
                      onClick={() => onTogglePin(entry.id)}
                      aria-label={entry.pinned ? "즐겨찾기 해제" : "즐겨찾기"}
                      className={`mt-0.5 shrink-0 transition-colors ${
                        entry.pinned
                          ? "text-amber-500"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <PinIcon filled={entry.pinned} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRestore(entry)}
                      className="flex min-w-0 flex-1 flex-col text-left"
                    >
                      <span className="truncate text-sm font-medium text-foreground/90">
                        {entry.values.keywords || "(키워드 없음)"}
                      </span>
                      {entry.result.summary && (
                        <span className="truncate text-xs text-muted-foreground">
                          {entry.result.summary}
                        </span>
                      )}
                      <span className="text-[11px] text-muted-foreground/70">
                        {formatTime(entry.createdAt)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(entry.id)}
                      aria-label="삭제"
                      className="mt-0.5 shrink-0 text-muted-foreground transition-colors hover:text-danger"
                    >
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
                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </div>
                ))}
                <div className="flex justify-end pt-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onPress={onClear}
                    className="text-muted-foreground hover:text-danger"
                  >
                    고정 외 전체 삭제
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card.Content>
    </Card>
  );
}

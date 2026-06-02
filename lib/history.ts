import type { HistoryEntry, KeywordFormValues, PromptResultData } from "@/lib/types";

const STORAGE_KEY = "ipg:history:v1";
const MAX_ENTRIES = 30;

function isBrowser(): boolean {
  return typeof window !== "undefined" && !!window.localStorage;
}

export function loadHistory(): HistoryEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (e): e is HistoryEntry =>
        e &&
        typeof e === "object" &&
        typeof e.id === "string" &&
        typeof e.createdAt === "number" &&
        e.values &&
        e.result
    );
  } catch {
    return [];
  }
}

function persist(entries: HistoryEntry[]): HistoryEntry[] {
  if (!isBrowser()) return entries;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore quota / serialization errors
  }
  return entries;
}

function createId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function addHistory(
  values: KeywordFormValues,
  result: PromptResultData
): HistoryEntry[] {
  const existing = loadHistory();
  const entry: HistoryEntry = {
    id: createId(),
    createdAt: Date.now(),
    pinned: false,
    values,
    result,
  };

  const pinned = existing.filter((e) => e.pinned);
  const unpinned = existing.filter((e) => !e.pinned);
  const nextUnpinned = [entry, ...unpinned].slice(
    0,
    Math.max(0, MAX_ENTRIES - pinned.length)
  );

  return persist([...pinned, ...nextUnpinned]);
}

export function togglePin(id: string): HistoryEntry[] {
  const next = loadHistory().map((e) =>
    e.id === id ? { ...e, pinned: !e.pinned } : e
  );
  return persist(next);
}

export function removeHistory(id: string): HistoryEntry[] {
  return persist(loadHistory().filter((e) => e.id !== id));
}

export function clearHistory(): HistoryEntry[] {
  return persist(loadHistory().filter((e) => e.pinned));
}

export function sortedHistory(entries: HistoryEntry[]): HistoryEntry[] {
  return [...entries].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.createdAt - a.createdAt;
  });
}

import type { StrengthLabel } from "@/utils/passwordAnalysis";

export interface HistoryEntry {
  id: string;
  hash: string;
  createdOn: string;
  score: number;
  strength: StrengthLabel;
  unique: boolean;
}

const STORAGE_KEY = "psa.history.v1";

export async function hashPassword(pw: string): Promise<string> {
  const data = new TextEncoder().encode(pw);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function getHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function save(entries: HistoryEntry[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  window.dispatchEvent(new Event("psa-history-changed"));
}

export function isReused(hash: string): boolean {
  return getHistory().some((e) => e.hash === hash);
}

export function addEntry(entry: Omit<HistoryEntry, "id" | "createdOn">): HistoryEntry {
  const full: HistoryEntry = {
    ...entry,
    id: crypto.randomUUID(),
    createdOn: new Date().toISOString(),
  };
  save([full, ...getHistory()]);
  return full;
}

export function deleteEntry(id: string) {
  save(getHistory().filter((e) => e.id !== id));
}

export function clearHistory() {
  save([]);
}

export interface Stats {
  checked: number;
  strong: number;
  weak: number;
  repeated: number;
}

export function getStats(): Stats {
  const h = getHistory();
  return {
    checked: h.length,
    strong: h.filter((e) => e.score >= 65).length,
    weak: h.filter((e) => e.score < 40).length,
    repeated: h.filter((e) => !e.unique).length,
  };
}

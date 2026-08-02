import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Trash2 } from "lucide-react";
import { GlassCard } from "@/components/GlassCard";
import { DashboardStats } from "@/components/DashboardStats";
import {
  clearHistory,
  deleteEntry,
  getHistory,
  type HistoryEntry,
} from "@/services/historyService";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Password History — Hashes, Strength & Reuse" },
      {
        name: "description",
        content:
          "Review locally stored SHA-256 password hashes with creation date, strength rating and uniqueness status.",
      },
      { property: "og:title", content: "Password History" },
      {
        property: "og:description",
        content: "Locally stored password hashes with strength and reuse status.",
      },
    ],
  }),
  component: HistoryPage,
});

const strengthColor: Record<string, string> = {
  "Very Weak": "var(--destructive)",
  Weak: "oklch(0.7 0.19 45)",
  Medium: "var(--warning)",
  Strong: "var(--accent)",
  "Very Strong": "var(--success)",
};

function HistoryPage() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const sync = () => setEntries(getHistory());
    sync();
    window.addEventListener("psa-history-changed", sync);
    return () => window.removeEventListener("psa-history-changed", sync);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) => e.hash.includes(q) || e.strength.toLowerCase().includes(q),
    );
  }, [entries, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:flex sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold sm:text-4xl">
            Password <span className="gradient-text">History</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Only irreversible SHA-256 hashes are kept, stored in this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={clearHistory}
          disabled={entries.length === 0}
          className="shrink-0 rounded-full px-5 py-2.5 text-sm btn-ghost disabled:opacity-40"
        >
          Clear History
        </button>
      </header>

      <div className="mt-8">
        <DashboardStats />
      </div>

      <GlassCard strong className="mt-8 p-4 sm:p-6">
        <div className="flex items-center gap-2 rounded-2xl border border-input bg-secondary/40 px-3 py-2">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by hash or strength…"
            className="min-w-0 flex-1 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                <th className="pb-3 pr-4 font-medium">Password Hash</th>
                <th className="pb-3 pr-4 font-medium">Created On</th>
                <th className="pb-3 pr-4 font-medium">Strength</th>
                <th className="pb-3 pr-4 font-medium">Unique</th>
                <th className="pb-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => (
                <tr
                  key={e.id}
                  className="border-t border-border/70 transition-colors hover:bg-secondary/35"
                >
                  <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                    {e.hash.slice(0, 24)}…
                  </td>
                  <td className="py-3 pr-4 whitespace-nowrap">
                    {new Date(e.createdOn).toLocaleString()}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className="rounded-full px-3 py-1 text-xs font-semibold"
                      style={{
                        color: strengthColor[e.strength],
                        background: `color-mix(in oklab, ${strengthColor[e.strength]} 16%, transparent)`,
                      }}
                    >
                      {e.strength} · {e.score}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className="text-xs font-semibold"
                      style={{ color: e.unique ? "var(--success)" : "var(--destructive)" }}
                    >
                      {e.unique ? "Unique" : "Reused"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => deleteEntry(e.id)}
                      aria-label="Delete entry"
                      className="inline-grid h-9 w-9 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-destructive/15 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="py-10 text-center text-sm text-muted-foreground">
              {entries.length === 0
                ? "No passwords analyzed yet."
                : "No entries match your search."}
            </p>
          )}
        </div>
      </GlassCard>
    </div>
  );
}

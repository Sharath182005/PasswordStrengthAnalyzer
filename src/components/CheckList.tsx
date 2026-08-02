import { Check, X } from "lucide-react";
import type { Check as CheckItem } from "@/utils/passwordAnalysis";

export function CheckList({ checks }: { checks: CheckItem[] }) {
  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {checks.map((c) => (
        <li
          key={c.key}
          className="flex items-center gap-2.5 rounded-xl border border-border/70 bg-secondary/30 px-3 py-2.5 text-sm transition-colors hover:bg-secondary/50"
        >
          <span
            className="grid h-5 w-5 shrink-0 place-items-center rounded-full"
            style={{
              background: c.passed
                ? "color-mix(in oklab, var(--success) 22%, transparent)"
                : "color-mix(in oklab, var(--destructive) 22%, transparent)",
              color: c.passed ? "var(--success)" : "var(--destructive)",
            }}
          >
            {c.passed ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
          </span>
          <span className={c.passed ? "text-foreground" : "text-muted-foreground"}>{c.label}</span>
        </li>
      ))}
    </ul>
  );
}

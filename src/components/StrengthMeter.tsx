import { cn } from "@/lib/utils";
import type { StrengthLabel } from "@/utils/passwordAnalysis";

const toneByLabel: Record<StrengthLabel, string> = {
  "Very Weak": "var(--destructive)",
  Weak: "oklch(0.7 0.19 45)",
  Medium: "var(--warning)",
  Strong: "var(--accent)",
  "Very Strong": "var(--success)",
};

export function StrengthMeter({
  score,
  label,
  className,
}: {
  score: number;
  label: StrengthLabel;
  className?: string;
}) {
  const color = toneByLabel[label];

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Score</p>
          <p className="font-display text-4xl font-bold tabular-nums" style={{ color }}>
            {score}
            <span className="text-lg text-muted-foreground">/100</span>
          </p>
        </div>
        <span
          className="shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold"
          style={{ color, background: `color-mix(in oklab, ${color} 18%, transparent)` }}
        >
          {label}
        </span>
      </div>

      <div className="h-3 w-full overflow-hidden rounded-full bg-secondary/70">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${score}%`,
            background: `linear-gradient(90deg, color-mix(in oklab, ${color} 55%, transparent), ${color})`,
            boxShadow: `0 0 18px color-mix(in oklab, ${color} 50%, transparent)`,
          }}
        />
      </div>

      <div className="grid grid-cols-5 gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
        {(["Very Weak", "Weak", "Medium", "Strong", "Very Strong"] as StrengthLabel[]).map((l) => (
          <span key={l} className={cn("truncate text-center", l === label && "text-foreground")}>
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

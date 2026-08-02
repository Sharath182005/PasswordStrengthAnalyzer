import { useEffect, useState } from "react";
import { Activity, AlertTriangle, Repeat2, ShieldCheck } from "lucide-react";
import { GlassCard } from "@/components/GlassCard";
import { getStats, type Stats } from "@/services/historyService";

const cards = [
  { key: "checked", label: "Passwords Checked", icon: Activity, color: "var(--accent)" },
  { key: "strong", label: "Strong Passwords", icon: ShieldCheck, color: "var(--success)" },
  { key: "weak", label: "Weak Passwords", icon: AlertTriangle, color: "var(--destructive)" },
  { key: "repeated", label: "Repeated Attempts", icon: Repeat2, color: "var(--warning)" },
] as const;

export function DashboardStats() {
  const [stats, setStats] = useState<Stats>({ checked: 0, strong: 0, weak: 0, repeated: 0 });

  useEffect(() => {
    const sync = () => setStats(getStats());
    sync();
    window.addEventListener("psa-history-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("psa-history-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(({ key, label, icon: Icon, color }, i) => (
        <GlassCard
          key={key}
          hover
          className="fade-up p-5 sm:p-6"
          // eslint-disable-next-line react/forbid-dom-props
        >
          <div
            className="flex items-center justify-between gap-3"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <div className="min-w-0">
              <p className="truncate text-sm text-muted-foreground">{label}</p>
              <p className="mt-1 font-display text-3xl font-bold tabular-nums" style={{ color }}>
                {stats[key]}
              </p>
            </div>
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl"
              style={{ background: `color-mix(in oklab, ${color} 16%, transparent)`, color }}
            >
              <Icon className="h-5 w-5" />
            </span>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}

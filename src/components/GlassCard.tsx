import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function GlassCard({
  children,
  className,
  strong = false,
  hover = false,
}: {
  children: ReactNode;
  className?: string;
  strong?: boolean;
  hover?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl p-6 sm:p-8",
        strong ? "glass-strong" : "glass",
        hover && "card-hover",
        className,
      )}
    >
      {children}
    </div>
  );
}

import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Tone = "primary" | "green" | "danger" | "warn" | "safe" | "neutral";

const tones: Record<Tone, string> = {
  primary: "bg-primary-soft text-primary-strong",
  green: "bg-green-soft text-green-strong",
  danger: "bg-danger-soft text-danger",
  warn: "bg-warn-soft text-warn",
  safe: "bg-safe-soft text-safe",
  neutral: "bg-surface2 text-muted",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill px-3 py-1 text-sm font-semibold",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
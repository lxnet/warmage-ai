"use client";

import { Glasses } from "lucide-react";
import { useElderMode } from "@/context/elder-mode";
import { cn } from "@/lib/utils";

export function ElderToggle({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const { elder, toggle } = useElderMode();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={elder}
      title={elder ? "关闭爷爷奶奶模式" : "开启爷爷奶奶模式：字更大、按钮更大"}
      className={cn(
        "tap-target inline-flex items-center justify-center gap-2 rounded-pill border font-semibold transition-all active:scale-[0.97]",
        elder
          ? "border-primary bg-primary-soft text-primary-strong"
          : "border-line bg-surface text-ink hover:bg-surface2",
        compact ? "px-3" : "px-4",
        className,
      )}
    >
      <Glasses className="size-5 shrink-0" aria-hidden />
      <span className={cn(compact && "sr-only sm:not-sr-only")}>
        {elder ? "长辈模式·开" : "长辈模式"}
      </span>
      <span
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-pill transition-colors",
          elder ? "bg-primary-strong" : "bg-line",
        )}
        aria-hidden
      >
        <span
          className={cn(
            "absolute top-0.5 size-4 rounded-full bg-white shadow transition-all",
            elder ? "left-[1.15rem]" : "left-0.5",
          )}
        />
      </span>
    </button>
  );
}
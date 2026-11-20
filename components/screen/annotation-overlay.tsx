"use client";

import { Pointer } from "lucide-react";
import { clampRegion, type Region } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AnnotationOverlay({
  src,
  alt,
  regions,
  activeIndex,
  className,
}: {
  src: string;
  alt: string;
  regions: Region[];
  activeIndex?: number;
  className?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl border border-line bg-surface2", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="block h-auto w-full" />
      {regions.map((raw, i) => {
        if (activeIndex != null && i !== activeIndex) return null;
        const r = clampRegion(raw);
        const style = {
          left: `${r.x * 100}%`,
          top: `${r.y * 100}%`,
          width: `${r.w * 100}%`,
          height: `${r.h * 100}%`,
        };
        return (
          <div
            key={`${r.label}-${i}`}
            style={style}
            className="absolute rounded-xl border-[3px] border-primary-strong bg-primary/15"
          >
            <span className="absolute -top-3 left-2 max-w-[90%] truncate rounded-pill bg-primary-strong px-2.5 py-0.5 text-xs font-bold text-white shadow-soft">
              {i + 1} · {r.label}
            </span>
            {(activeIndex == null ? i === 0 : i === activeIndex) ? (
              <Pointer
                className="animate-tap absolute -bottom-5 -right-3 size-9 text-primary-strong drop-shadow"
                aria-hidden
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
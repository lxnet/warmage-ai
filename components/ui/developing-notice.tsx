"use client";

import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";

export function DevelopingNotice({
  feature,
  children,
}: {
  feature: string;
  children?: ReactNode;
}) {
  return (
    <div className="animate-fade-up surface-card flex flex-col gap-3 border-primary/30 bg-primary-soft/50 p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-white">
          <Sparkles className="size-6" aria-hidden />
        </span>
        <div>
          <p className="text-lg font-bold text-ink">
            「{feature}」的本领还在学习中
          </p>
          <p className="mt-0.5 text-sm text-muted">
            很快就能真正帮您了。现在您可以先看一个例子，熟悉一下怎么用。
          </p>
        </div>
      </div>
      {children ? <div className="flex flex-wrap gap-2">{children}</div> : null}
    </div>
  );
}
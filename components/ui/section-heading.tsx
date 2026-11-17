import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-3",
        className,
      )}
    >
      <div>
        {eyebrow ? (
          <p className="mb-1 text-sm font-bold uppercase tracking-wide text-primary-strong">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="text-2xl font-bold text-ink">{title}</h2>
        {description ? (
          <p className="mt-1 max-w-xl text-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
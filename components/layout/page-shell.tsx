import type { ReactNode } from "react";
import { navItem } from "@/lib/nav";
import { cn } from "@/lib/utils";

export function PageShell({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const item = navItem(href);
  const Icon = item?.icon;
  return (
    <div className="container-page animate-fade-up py-8 md:py-12">
      <div className="mb-8 flex items-center gap-4">
        {Icon ? (
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary-strong shadow-soft">
            <Icon className="size-7" aria-hidden />
          </span>
        ) : null}
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">
            {item?.label}
          </h1>
          <p className="mt-0.5 text-muted">{item?.tagline}</p>
        </div>
      </div>
      <div className={cn(className)}>{children}</div>
    </div>
  );
}
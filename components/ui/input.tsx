import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "min-h-[var(--tap)] w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink",
      "placeholder:text-muted/70 transition-colors",
      "focus:border-primary-strong focus:outline-none focus:ring-2 focus:ring-primary/30",
      "disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";
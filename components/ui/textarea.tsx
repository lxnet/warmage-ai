import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full rounded-2xl border border-line bg-surface px-4 py-3 text-base text-ink leading-relaxed",
      "placeholder:text-muted/70 transition-colors resize-none",
      "focus:border-primary-strong focus:outline-none focus:ring-2 focus:ring-primary/30",
      "disabled:opacity-50",
      className,
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
"use client";

import { Slot } from "@radix-ui/react-slot";
import { Loader2 } from "lucide-react";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "soft" | "ghost" | "danger" | "green";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary-strong text-white shadow-soft hover:brightness-110 active:brightness-95",
  secondary:
    "bg-surface text-ink border border-line hover:bg-surface2 active:bg-primary-soft",
  soft: "bg-primary-soft text-primary-strong hover:bg-primary/25 active:bg-primary/35",
  ghost: "text-ink hover:bg-surface2 active:bg-primary-soft",
  danger: "bg-danger text-white shadow-soft hover:brightness-110",
  green:
    "bg-green-strong text-white shadow-soft hover:brightness-110 active:brightness-95",
};

const sizes: Record<Size, string> = {
  sm: "min-h-10 px-4 text-sm gap-1.5 rounded-xl",
  md: "min-h-[var(--tap)] px-5 text-base gap-2 rounded-2xl",
  lg: "min-h-[calc(var(--tap)+0.5rem)] px-7 text-lg gap-2.5 rounded-2xl",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      loading = false,
      asChild = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(
          "inline-flex select-none items-center justify-center font-semibold transition-all duration-150",
          "active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
          variants[variant],
          sizes[size],
          className,
        )}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {loading ? (
          <>
            <Loader2 className="size-5 animate-spin" aria-hidden />
            <span>处理中…</span>
          </>
        ) : (
          children
        )}
      </Comp>
    );
  },
);
Button.displayName = "Button";
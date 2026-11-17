import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("size-9", className)}
      role="img"
      aria-label="暖龄AI"
    >
      <g stroke="#F4A261" strokeWidth="3" strokeLinecap="round">
        <line x1="24" y1="3" x2="24" y2="8" />
        <line x1="24" y1="40" x2="24" y2="45" />
        <line x1="3" y1="24" x2="8" y2="24" />
        <line x1="40" y1="24" x2="45" y2="24" />
        <line x1="9" y1="9" x2="12.5" y2="12.5" />
        <line x1="35.5" y1="35.5" x2="39" y2="39" />
        <line x1="39" y1="9" x2="35.5" y2="12.5" />
        <line x1="12.5" y1="35.5" x2="9" y2="39" />
      </g>
      <circle cx="24" cy="24" r="14" fill="#F4A261" />
      <circle cx="24" cy="24" r="14" fill="url(#warm)" />
      <path
        d="M24 31.5c-.6 0-6.8-4.2-6.8-9a3.9 3.9 0 0 1 6.8-2.6 3.9 3.9 0 0 1 6.8 2.6c0 4.8-6.2 9-6.8 9z"
        fill="#FFF9F0"
      />
      <defs>
        <linearGradient id="warm" x1="10" y1="10" x2="38" y2="38">
          <stop offset="0" stopColor="#F6B27C" />
          <stop offset="1" stopColor="#E07B39" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Brand({
  className,
  withText = true,
}: {
  className?: string;
  withText?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark />
      {withText ? (
        <span className="flex flex-col leading-none">
          <span className="text-xl font-extrabold tracking-tight text-ink">
            暖龄<span className="text-primary-strong">AI</span>
          </span>
          <span className="mt-0.5 text-[0.65rem] font-medium text-muted">
            让科技有温度
          </span>
        </span>
      ) : null}
    </span>
  );
}
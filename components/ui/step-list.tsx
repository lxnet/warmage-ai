import type { Step } from "@/lib/types";

export function StepList({ steps }: { steps: Step[] }) {
  return (
    <ol className="flex flex-col gap-4">
      {steps.map((s) => (
        <li key={s.order} className="flex gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-strong text-base font-bold text-white">
            {s.order}
          </span>
          <div className="pt-1">
            <p className="text-lg font-bold text-ink">{s.title}</p>
            <p className="mt-0.5 leading-relaxed text-muted">{s.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
import { Info, ShieldAlert, Stethoscope } from "lucide-react";
import { cn } from "@/lib/utils";

const presets = {
  general: {
    icon: Info,
    text: "暖龄AI 的回答只供日常参考，重要的事请以官方信息为准。",
    className: "bg-surface2 text-muted border-line",
  },
  fraud: {
    icon: ShieldAlert,
    text: "我只能帮您看看有没有可疑的地方，不能保证认出所有诈骗。要转账、汇款前，请一定先打官方电话问清楚。",
    className: "bg-warn-soft text-warn border-warn/20",
  },
  medical: {
    icon: Stethoscope,
    text: "关于看病吃药的内容，我只能帮您解释字面意思，不能代替医生。该怎么吃药、怎么治，请听医生的。",
    className: "bg-green-soft text-green-strong border-green/25",
  },
} as const;

export function Disclaimer({
  variant = "general",
  className,
}: {
  variant?: keyof typeof presets;
  className?: string;
}) {
  const p = presets[variant];
  const Icon = p.icon;
  return (
    <p
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm leading-relaxed",
        p.className,
        className,
      )}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <span>{p.text}</span>
    </p>
  );
}
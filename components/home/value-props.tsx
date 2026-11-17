import { Glasses, Lock, ScanEye } from "lucide-react";

const VALUES = [
  {
    icon: ScanEye,
    title: "会看、会听、会读",
    desc: "拍照、说话、发文件，它都看得懂、听得懂。",
  },
  {
    icon: Glasses,
    title: "为长辈设计",
    desc: "字更大、按钮更大、颜色更清楚，一键切换爷爷奶奶模式。",
  },
  {
    icon: Lock,
    title: "您的隐私我守着",
    desc: "您的照片和文件只用这一次，家人的信息只留在您手机里。",
  },
];

export function ValueProps() {
  return (
    <section className="container-page py-6">
      <div className="grid gap-6 rounded-card border border-green/25 bg-green-soft/50 p-6 sm:grid-cols-3 md:p-8">
        {VALUES.map((v) => {
          const Icon = v.icon;
          return (
            <div key={v.title} className="flex gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface text-green-strong shadow-soft">
                <Icon className="size-6" aria-hidden />
              </span>
              <div>
                <p className="font-bold text-ink">{v.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-muted">
                  {v.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";

const QUESTIONS = [
  "怎么和子女打微信视频？",
  "手机字太小，怎么调大？",
  "这条短信是不是骗人的？",
  "医保报销要带什么材料？",
  "怎么在网上挂号看病？",
  "忘记支付密码怎么办？",
];

export function QuickQuestions() {
  return (
    <section className="container-page py-6">
      <SectionHeading
        eyebrow="不知道问什么？"
        title="试试这些常见问题"
        className="mb-4"
      />
      <div className="flex flex-wrap gap-2.5">
        {QUESTIONS.map((q) => (
          <Link
            key={q}
            href={`/chat?q=${encodeURIComponent(q)}`}
            className="tap-target inline-flex items-center rounded-pill border border-line bg-surface px-4 text-base font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-primary hover:bg-primary-soft hover:text-primary-strong"
          >
            {q}
          </Link>
        ))}
      </div>
    </section>
  );
}
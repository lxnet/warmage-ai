import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { SectionHeading } from "@/components/ui/section-heading";
import { NAV_ITEMS } from "@/lib/nav";
import { cn } from "@/lib/utils";

const META: Record<
  string,
  { desc: string; badge?: string; tone: string; featured?: boolean }
> = {
  "/screen": {
    desc: "把手机画面拍下来发给我，我看懂后，一步步告诉您点哪里，还会在图上标出来。",
    badge: "核心功能",
    tone: "bg-primary-soft text-primary-strong",
    featured: true,
  },
  "/fraud": {
    desc: "把短信或聊天内容发给我，我帮您看看是不是诈骗，告诉您该怎么办。",
    tone: "bg-danger-soft text-danger",
  },
  "/chat": {
    desc: "手机怎么用、生活怎么办，直接问。会听您说话，也会念给您听，回答都是大白话。",
    tone: "bg-green-soft text-green-strong",
  },
  "/doc": {
    desc: "社区通知、政府公告、看病须知，我帮您把重点挑出来，讲成大白话。",
    tone: "bg-warn-soft text-warn",
  },
  "/family": {
    desc: "把家人加进来、记下重要日子、收藏常用教程。信息只留在您手机里，分享前会先问您。",
    badge: "只存手机里",
    tone: "bg-green-soft text-green-strong",
  },
};

export function FeatureList() {
  const features = NAV_ITEMS.filter((i) => i.href !== "/");
  return (
    <section className="container-page py-6">
      <SectionHeading
        eyebrow="五大能力"
        title="我可以帮您做这些"
        description="挑一个您现在需要的，点进去就能用。"
        className="mb-5"
      />
      <div className="surface-card divide-y divide-line overflow-hidden">
        {features.map((item) => {
          const meta = META[item.href];
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-4 px-5 transition-colors hover:bg-surface2",
                meta.featured ? "py-6" : "py-4",
              )}
            >
              <span
                className={cn(
                  "flex shrink-0 items-center justify-center rounded-2xl",
                  meta.tone,
                  meta.featured ? "size-16" : "size-12",
                )}
              >
                <Icon className={meta.featured ? "size-8" : "size-6"} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "font-bold text-ink",
                      meta.featured ? "text-xl" : "text-lg",
                    )}
                  >
                    {item.label}
                  </span>
                  {meta.badge ? (
                    <span className="rounded-pill bg-primary px-2.5 py-0.5 text-xs font-bold text-white">
                      {meta.badge}
                    </span>
                  ) : null}
                </span>
                <span className="mt-0.5 block text-sm leading-relaxed text-muted">
                  {meta.desc}
                </span>
              </span>
              <ChevronRight
                className="size-6 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary-strong"
                aria-hidden
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
import Link from "next/link";
import { Brand } from "@/components/ui/brand";
import { NAV_ITEMS } from "@/lib/nav";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-surface/70">
      <div className="container-page flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Brand />
          <p className="mt-3 text-sm leading-relaxed text-muted">
            让科技有温度，让长辈不掉队。
            <br />
            有问题，拍给我看；有困难，说给我听。
          </p>
        </div>
        <nav aria-label="页脚导航" className="grid grid-cols-2 gap-x-10 gap-y-2 sm:grid-cols-3">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted transition-colors hover:text-primary-strong"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-1 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 暖龄AI · 2026 Qoder 高校创造力大赛 Hack4Good</span>
          <span>AI 回答仅供日常参考，重要事项请以官方信息为准</span>
        </div>
      </div>
    </footer>
  );
}
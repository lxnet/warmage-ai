"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Brand } from "@/components/ui/brand";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ElderToggle } from "@/components/layout/elder-toggle";
import { NAV_ITEMS } from "@/lib/nav";
import { cn } from "@/lib/utils";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/85 backdrop-blur-md">
      <div className="container-page flex h-[var(--tap)] items-center justify-between gap-3 py-2">
        <Link href="/" aria-label="暖龄AI 首页" className="shrink-0">
          <Brand />
        </Link>

        <nav aria-label="主导航" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-xl px-3.5 py-2 text-base font-semibold transition-colors",
                  active
                    ? "bg-primary-soft text-primary-strong"
                    : "text-muted hover:bg-surface2 hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ElderToggle compact />
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="tap-target inline-flex items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:bg-surface2 lg:hidden"
                aria-label="打开菜单"
              >
                <Menu className="size-6" aria-hidden />
              </button>
            </DialogTrigger>
            <DialogContent side="bottom" title="想去哪里？" description="选择一个功能开始">
              <ElderToggle className="w-full justify-between" />
              <nav aria-label="移动端导航" className="grid gap-2">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "tap-target flex items-center gap-3 rounded-2xl border px-4 font-semibold transition-colors",
                        active
                          ? "border-primary bg-primary-soft text-primary-strong"
                          : "border-line bg-surface text-ink hover:bg-surface2",
                      )}
                    >
                      <Icon className="size-6 shrink-0" aria-hidden />
                      <span className="flex flex-col leading-tight">
                        <span>{item.label}</span>
                        <span className="text-xs font-normal text-muted">
                          {item.tagline}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </nav>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}
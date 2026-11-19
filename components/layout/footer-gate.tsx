"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "./site-footer";

// 问答页使用整页聊天布局，隐藏页脚让聊天区撑满视口。
export function FooterGate() {
  const pathname = usePathname();
  if (pathname === "/chat") return null;
  return <SiteFooter />;
}

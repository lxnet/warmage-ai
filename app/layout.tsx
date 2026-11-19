import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { ElderModeProvider } from "@/context/elder-mode";
import { FooterGate } from "@/components/layout/footer-gate";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "暖龄AI · 让科技有温度，让长辈不掉队",
    template: "%s · 暖龄AI",
  },
  description:
    "暖龄AI 是面向老年群体的多模态 AI 数字生活助手：拍屏幕学操作、识别诈骗信息、通俗解读文件、语音问答，并提供爷爷奶奶模式。",
  applicationName: "暖龄AI",
  keywords: ["助老", "数字鸿沟", "多模态AI", "反诈", "Hack4Good"],
};

export const viewport: Viewport = {
  themeColor: "#FFF9F0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // elder-init.js 在水合前注入 data-elder，属有意差异，仅豁免 html 自身属性
  return (
    <html lang="zh-CN" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <script src="/elder-init.js" async />
        <ElderModeProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-primary-strong focus:px-4 focus:py-2 focus:text-white"
          >
            跳到主要内容
          </a>
          <SiteHeader />
          <main id="main" className="flex flex-1 flex-col pb-24 lg:pb-0">
            {children}
          </main>
          <FooterGate />
          <MobileNav />
          <Toaster
            position="top-center"
            richColors
            closeButton
            toastOptions={{ style: { fontSize: "1rem" } }}
          />
        </ElderModeProvider>
      </body>
    </html>
  );
}
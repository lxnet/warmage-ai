import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { DocWorkspace } from "@/components/doc/doc-workspace";

export const metadata: Metadata = { title: "AI文件翻译官" };

export default function DocPage() {
  return (
    <PageShell href="/doc">
      <Suspense fallback={<p role="status">正在打开文件翻译官…</p>}>
        <DocWorkspace />
      </Suspense>
    </PageShell>
  );
}
import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { DocWorkspace } from "@/components/doc/doc-workspace";

export const metadata: Metadata = { title: "AI文件翻译官" };

export default function DocPage() {
  return (
    <PageShell href="/doc">
      <DocWorkspace />
    </PageShell>
  );
}
import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ScreenWorkspace } from "@/components/screen/screen-workspace";

export const metadata: Metadata = { title: "AI看屏幕" };

export default function ScreenPage() {
  return (
    <PageShell href="/screen">
      <ScreenWorkspace />
    </PageShell>
  );
}
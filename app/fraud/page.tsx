import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { FraudWorkspace } from "@/components/fraud/fraud-workspace";

export const metadata: Metadata = { title: "AI反诈卫士" };

export default function FraudPage() {
  return (
    <PageShell href="/fraud">
      <Suspense fallback={<p role="status">正在打开反诈卫士…</p>}>
        <FraudWorkspace />
      </Suspense>
    </PageShell>
  );
}
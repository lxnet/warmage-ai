import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { FraudWorkspace } from "@/components/fraud/fraud-workspace";

export const metadata: Metadata = { title: "AI反诈卫士" };

export default function FraudPage() {
  return (
    <PageShell href="/fraud">
      <FraudWorkspace />
    </PageShell>
  );
}
import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import FamilyClient from "@/components/family/family-client";

export const metadata: Metadata = { title: "亲情守护" };

export default function FamilyPage() {
  return (
    <PageShell href="/family">
      <FamilyClient />
    </PageShell>
  );
}
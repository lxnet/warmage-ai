import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { ChatWorkspace } from "@/components/chat/chat-workspace";

export const metadata: Metadata = { title: "AI生活百事通" };

export default function ChatPage() {
  return (
    <PageShell href="/chat">
      <ChatWorkspace />
    </PageShell>
  );
}
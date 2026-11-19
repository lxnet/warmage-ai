import { handleChat } from "@/lib/analysis-handler";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return handleChat(request);
}
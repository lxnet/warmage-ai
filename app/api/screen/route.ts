import { handleAnalysis } from "@/lib/analysis-handler";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return handleAnalysis(request, "screen");
}

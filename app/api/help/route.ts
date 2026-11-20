import { handleHelp } from "@/lib/analysis-handler";

export const runtime = "nodejs";

export async function POST(request: Request) {
  return handleHelp(request);
}

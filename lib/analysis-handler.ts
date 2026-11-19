import "server-only";
import { analyzeWithAI } from "./ai";
import { FRAUD_PROMPT, SCREEN_PROMPT } from "./prompts";
import { AnalysisError, parseFraudReport, parseScreenGuide, readAnalysisRequest, validateImage } from "./validate";

export async function handleAnalysis(request: Request, feature: "screen" | "fraud") {
  const headers = { "Cache-Control": "no-store" };
  try {
    const body = await readAnalysisRequest(request);
    const image = body.image === undefined ? undefined : validateImage(body.image);
    let text = "";
    if (body.text !== undefined) {
      if (typeof body.text !== "string" || body.text.length > 2000) {
        throw new AnalysisError("文字请控制在 2000 字以内");
      }
      text = body.text.trim();
    }
    if (feature === "screen" && !image) throw new AnalysisError("请先上传截图");
    if (!image && !text) throw new AnalysisError("请上传照片或填写需要分析的文字");
    const prompt = feature === "screen" ? SCREEN_PROMPT : FRAUD_PROMPT;
    const instruction = text || (feature === "screen" ? "请解释这张截图，并教我下一步怎么操作。" : "请分析这张短信或聊天截图的诈骗风险。");
    const raw = await analyzeWithAI(prompt, instruction, image);
    const result = feature === "screen" ? parseScreenGuide(raw) : parseFraudReport(raw);
    return Response.json(result, { headers });
  } catch (error) {
    const known = error instanceof AnalysisError;
    return Response.json(
      { error: known ? error.message : "分析暂时遇到问题，请稍后重试" },
      { status: known ? error.status : 500, headers },
    );
  }
}

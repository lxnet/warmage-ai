import { analyzeWithAI } from "./ai.ts";
import { extractPdfText } from "./pdf.ts";
import { CHAT_PROMPT, DOC_PROMPT, FRAUD_PROMPT, HELP_ROUTE_PROMPT, SCREEN_PROMPT } from "./prompts.ts";
import {
  AnalysisError,
  parseChatReply,
  parseDocExplain,
  parseFraudReport,
  parseHelpRoute,
  parseScreenGuide,
  readAnalysisRequest,
  validateImage,
  validatePdf,
} from "./validate.ts";

const HEADERS = { "Cache-Control": "no-store" };

function failure(error: unknown) {
  const known = error instanceof AnalysisError;
  return Response.json(
    { error: known ? error.message : "分析暂时遇到问题，请稍后重试" },
    { status: known ? error.status : 500, headers: HEADERS },
  );
}

export async function handleAnalysis(request: Request, feature: "screen" | "fraud") {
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
    return Response.json(result, { headers: HEADERS });
  } catch (error) {
    return failure(error);
  }
}

export async function handleHelp(request: Request) {
  try {
    const body = await readAnalysisRequest(request);
    if (typeof body.text !== "string" || !body.text.trim() || body.text.length > 2000) {
      throw new AnalysisError("请说或写清楚您遇到的困难");
    }
    const image = body.image === undefined ? undefined : validateImage(body.image);
    const raw = await analyzeWithAI(HELP_ROUTE_PROMPT, body.text.trim(), image);
    return Response.json(parseHelpRoute(raw), { headers: HEADERS });
  } catch (error) {
    return failure(error);
  }
}

export async function handleChat(request: Request) {
  try {
    const body = await readAnalysisRequest(request);
    if (typeof body.text !== "string" || !body.text.trim() || body.text.length > 2000) {
      throw new AnalysisError("请把问题写在 2000 字以内");
    }
    const history: string[] = [];
    if (body.history !== undefined) {
      if (!Array.isArray(body.history) || body.history.length > 6) {
        throw new AnalysisError("对话太长了，请清空后重新问");
      }
      for (const item of body.history) {
        if (!item || typeof item !== "object") throw new AnalysisError("对话内容有误，请清空后重新问");
        const { role, text } = item as { role?: unknown; text?: unknown };
        if (
          (role !== "user" && role !== "assistant") ||
          typeof text !== "string" ||
          text.length > (role === "assistant" ? 4000 : 2000)
        ) {
          throw new AnalysisError("对话内容有误，请清空后重新问");
        }
        history.push(`${role === "user" ? "长辈" : "助手"}：${text.trim()}`);
      }
    }
    const question = body.text.trim();
    const instruction = history.length
      ? `下面是我们之前的对话，供参考上下文：\n${history.join("\n")}\n\n我现在的问题：${question}`
      : question;
    const raw = await analyzeWithAI(CHAT_PROMPT, instruction);
    return Response.json(parseChatReply(raw), { headers: HEADERS });
  } catch (error) {
    return failure(error);
  }
}

export async function handleDoc(request: Request) {
  try {
    const body = await readAnalysisRequest(request);
    const image = body.image === undefined ? undefined : validateImage(body.image);
    const pdf = body.pdf === undefined ? undefined : validatePdf(body.pdf);
    if (body.text !== undefined && (typeof body.text !== "string" || body.text.length > 12000)) {
      throw new AnalysisError("文件文字请控制在 12000 字以内");
    }
    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (image && pdf) throw new AnalysisError("一次请只发一个文件");
    if (!image && !pdf && !text) throw new AnalysisError("请上传文件、照片或填写文件文字");
    let raw: unknown;
    if (pdf) {
      const bytes = Uint8Array.from(atob(pdf.slice(pdf.indexOf(",") + 1)), (c) => c.charCodeAt(0));
      let extracted: string;
      try {
        extracted = await extractPdfText(bytes);
      } catch {
        throw new AnalysisError("这份 PDF 读不出来，请换一个文件，或把纸张拍成照片发给我", 422);
      }
      const clean = extracted.trim();
      if (!clean) {
        throw new AnalysisError("这份 PDF 是扫描图片版，提不出文字。请把纸张拍成照片发给我", 422);
      }
      if (clean.length > 12000) {
        throw new AnalysisError("这份 PDF 的正文太长，请拆成几份后分别上传", 422);
      }
      raw = await analyzeWithAI(DOC_PROMPT, `以下是从文件中提取的文字：\n${clean}${text ? `\n\n补充说明：${text}` : ""}`);
    } else if (image) {
      raw = await analyzeWithAI(DOC_PROMPT, text ? `请把这张文件照片讲成大白话。\n补充说明：${text}` : "请把这张文件照片讲成大白话。", image);
    } else {
      raw = await analyzeWithAI(DOC_PROMPT, `请把下面的文件文字讲成大白话：\n${text}`);
    }
    return Response.json(parseDocExplain(raw), { headers: HEADERS });
  } catch (error) {
    return failure(error);
  }
}
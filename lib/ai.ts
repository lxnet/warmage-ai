import "server-only";
import { AnalysisError } from "./validate";

// 每个服务进程最多同时处理两个模型请求，避免重复点击耗尽额度。
let activeRequests = 0;

function getProviderConfig(modelType: "VISION_MODEL" | "TEXT_MODEL") {
  for (const prefix of ["OPENAI", "DEEPSEEK"]) {
    const key = process.env[`${prefix}_API_KEY`]?.trim();
    const base = process.env[`${prefix}_BASE_URL`]?.trim();
    const model = process.env[`${prefix}_${modelType}`]?.trim();
    if (key && base && model) return { key, base, model };
  }
  throw new AnalysisError("AI 服务还未配置，请联系管理员填写服务地址、密钥和模型名称", 503);
}

export async function analyzeWithAI(prompt: string, text: string, image?: string): Promise<unknown> {
  const { key, base, model } = getProviderConfig(image ? "VISION_MODEL" : "TEXT_MODEL");
  if (activeRequests >= 2) throw new AnalysisError("正在处理其他请求，请稍后再试", 429);
  let endpoint: URL;
  try {
    endpoint = new URL(base);
    const localHttp = endpoint.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname);
    if (endpoint.protocol !== "https:" && !localHttp) throw new Error();
    if (endpoint.username || endpoint.password || endpoint.search || endpoint.hash) throw new Error();
    endpoint.pathname = endpoint.pathname.replace(/\/+$/, "") + "/chat/completions";
  } catch {
    throw new AnalysisError("AI 服务地址配置有误，请联系管理员", 503);
  }
  activeRequests++;
  try {
    const content = image
      ? [{ type: "text", text }, { type: "image_url", image_url: { url: image } }]
      : text;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: prompt }, { role: "user", content }],
        response_format: { type: "json_object" },
        max_tokens: 2500,
      }),
      signal: AbortSignal.timeout(45000),
      cache: "no-store",
      redirect: "error",
    });
    if (!response.ok) {
      if (response.status === 429) throw new AnalysisError("AI 服务繁忙，请稍后重试", 429);
      if ([401, 403].includes(response.status)) throw new AnalysisError("AI 服务认证失败，请联系管理员检查密钥", 503);
      throw new AnalysisError("AI 服务暂时无法分析，请稍后重试或联系管理员检查模型配置", 502);
    }
    const data = await response.json();
    const result = data?.choices?.[0]?.message?.content;
    if (typeof result !== "string") throw new Error("Invalid model response");
    return JSON.parse(result.trim().replace(/^\x60\x60\x60(?:json)?\s*|\s*\x60\x60\x60$/g, ""));
  } catch (error) {
    if (error instanceof AnalysisError) throw error;
    if (error instanceof Error && ["TimeoutError", "AbortError"].includes(error.name)) {
      throw new AnalysisError("分析用时较长，请稍后再试", 504);
    }
    throw new AnalysisError("暂时无法取得分析结果，请检查网络后重试", 502);
  } finally {
    activeRequests--;
  }
}

export type HelpKind = "chat" | "screen" | "fraud" | "doc";
export type HelpRoute = { kind: HelpKind; reply?: string };

export class AnalysisError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new AnalysisError("分析结果格式有误，请再试一次", 502);
  }
  return value as Record<string, unknown>;
}

function text(value: unknown): string {
  if (typeof value !== "string" || !value.trim() || value.length > 4000) {
    throw new AnalysisError("分析结果文字不完整，请再试一次", 502);
  }
  return value.trim();
}

function list(value: unknown, min = 1): unknown[] {
  if (!Array.isArray(value) || value.length < min || value.length > 20) {
    throw new AnalysisError("分析结果列表不完整，请再试一次", 502);
  }
  return value;
}

export function parseScreenGuide(value: unknown) {
  const data = object(value);
  return {
    summary: text(data.summary),
    steps: list(data.steps).map((item, index) => {
      const step = object(item);
      return { order: index + 1, title: text(step.title), detail: text(step.detail) };
    }),
    highlights: list(data.highlights, 0).map((item) => {
      const region = object(item);
      const coordinates = [region.x, region.y, region.w, region.h];
      if (!coordinates.every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 1)) {
        throw new AnalysisError("分析结果的位置有误，请再试一次", 502);
      }
      const { x, y, w, h } = region as { x: number; y: number; w: number; h: number };
      if (w <= 0 || h <= 0 || x + w > 1.001 || y + h > 1.001) {
        throw new AnalysisError("分析结果的位置超出图片，请再试一次", 502);
      }
      return { label: text(region.label), x, y, w, h };
    }),
  };
}

export function parseFraudReport(value: unknown) {
  const data = object(value);
  const level = data.riskLevel;
  if (level !== "low" && level !== "medium" && level !== "high") {
    throw new AnalysisError("分析结果缺少风险等级，请再试一次", 502);
  }
  return {
    riskLevel: level,
    reasons: list(data.reasons).map(text),
    suggestions: list(data.suggestions).map(text),
    recommendedAction: text(data.recommendedAction),
  };
}

export function parseChatReply(value: unknown) {
  return { text: text(object(value).text) };
}

export function parseHelpRoute(value: unknown): HelpRoute {
  const data = object(value);
  const kind = data.kind;
  if (!["chat", "screen", "fraud", "doc"].includes(kind as string)) {
    throw new AnalysisError("分析结果缺少处理方式，请再试一次", 502);
  }
  const reply = data.reply === undefined ? undefined : text(data.reply);
  return { kind: kind as HelpKind, reply };
}

export function parseDocExplain(value: unknown) {
  const data = object(value);
  return {
    simple: text(data.simple),
    keyPoints: list(data.keyPoints).map(text),
    steps: list(data.steps, 0).map(text),
    dates: list(data.dates, 0).map(text),
  };
}

export function maxUploadBytes() {
  const size = Number(Deno.env.get("MAX_UPLOAD_MB") || 10);
  return (Number.isFinite(size) && size > 0 ? Math.min(size, 10) : 10) * 1024 * 1024;
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function ascii(bytes: Uint8Array, start: number, end: number): string {
  let s = "";
  for (let i = start; i < end; i++) s += String.fromCharCode(bytes[i]);
  return s;
}

export function validateImage(value: unknown): string {
  if (typeof value !== "string") throw new AnalysisError("请先选择图片");
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match || match[2].length % 4 !== 0) {
    throw new AnalysisError("请上传 JPG、PNG 或 WebP 图片");
  }
  const bytes = base64ToBytes(match[2]);
  if (!bytes.length || bytes.length > maxUploadBytes()) {
    throw new AnalysisError("图片太大或为空，请选择较小的图片", 413);
  }
  const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
  const png = pngSignature.every((b, i) => bytes[i] === b);
  const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  const webp = ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP";
  const valid = { "image/png": png, "image/jpeg": jpeg, "image/webp": webp };
  if (!valid[match[1] as keyof typeof valid]) throw new AnalysisError("图片内容与格式不符，请重新选择图片");
  return value;
}

export function validatePdf(value: unknown): string {
  if (typeof value !== "string") throw new AnalysisError("请先选择 PDF 文件");
  const match = /^data:application\/pdf;base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match || match[1].length % 4 !== 0) {
    throw new AnalysisError("请上传 PDF 文件");
  }
  const bytes = base64ToBytes(match[1]);
  if (!bytes.length || bytes.length > maxUploadBytes()) {
    throw new AnalysisError("文件太大或为空，请选择较小的文件", 413);
  }
  if (ascii(bytes, 0, 5) !== "%PDF-") {
    throw new AnalysisError("文件内容不是 PDF，请重新选择");
  }
  return value;
}

export async function readAnalysisRequest(request: Request): Promise<Record<string, unknown>> {
  const limit = Math.ceil(maxUploadBytes() * 4 / 3) + 16384;
  if (!request.headers.get("content-type")?.includes("application/json")) {
    throw new AnalysisError("请使用 JSON 提交内容", 415);
  }
  if (Number(request.headers.get("content-length")) > limit) {
    throw new AnalysisError("上传内容太大了", 413);
  }
  const reader = request.body?.getReader();
  if (!reader) throw new AnalysisError("请先选择图片或填写文字");
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw new AnalysisError("上传内容太大了", 413);
      }
      chunks.push(value);
    }
    const total = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      total.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const data: unknown = JSON.parse(new TextDecoder().decode(total));
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      throw new AnalysisError("提交内容必须是 JSON 对象");
    }
    return data as Record<string, unknown>;
  } catch (error) {
    if (error instanceof AnalysisError) throw error;
    throw new AnalysisError("提交内容无法读取，请重新提交");
  } finally {
    reader.releaseLock();
  }
}
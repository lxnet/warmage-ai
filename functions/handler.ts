import { handleAnalysis, handleChat, handleDoc, handleHelp } from "./analysis.ts";

// 网关会把函数名段替换为物理名，只按路径末段路由。
export async function handler(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return Response.json({ error: "方法不允许" }, { status: 405 });
  }
  const feature = new URL(request.url).pathname.split("/").filter(Boolean).pop() ?? "";
  switch (feature) {
    case "screen":
    case "fraud":
      return handleAnalysis(request, feature);
    case "chat":
      return handleChat(request);
    case "help":
      return handleHelp(request);
    case "doc":
      return handleDoc(request);
    default:
      return Response.json({ error: "未知接口" }, { status: 404 });
  }
}
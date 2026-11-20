"use client";

export function imageDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("照片无法读取，请重新选择"));
    reader.readAsDataURL(file);
  });
}

export type ChatHistoryItem = { role: "user" | "assistant"; text: string };

// Node 部署走 /api；Qoder Sites 静态版走平台 Function 入口。
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "/api";

export async function requestAnalysis<T>(
  feature: "screen" | "fraud" | "chat" | "doc" | "help",
  body: { image?: string; text?: string; pdf?: string; history?: ChatHistoryItem[] },
  signal: AbortSignal,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/${feature}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new Error("暂时连不上服务，请检查网络后重试");
  }
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("服务暂时无法返回分析结果，请稍后重试");
  }
  if (!response.ok) throw new Error(data.error || "分析失败，请稍后重试");
  return data as T;
}

export type Step = { order: number; title: string; detail: string };

/** 相对坐标（0~1），x/y 为区域左上角，前端按百分比定位标注框 */
export type Region = {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type ScreenGuide = {
  summary: string;
  steps: Step[];
  highlights: Region[];
};

export type RiskLevel = "low" | "medium" | "high";

export type FraudReport = {
  riskLevel: RiskLevel;
  reasons: string[];
  suggestions: string[];
  recommendedAction: string;
};

export type ChatReply = { text: string };

export type HelpKind = "chat" | "screen" | "fraud" | "doc";
export type HelpRoute = { kind: HelpKind; reply?: string };

export type DocExplain = {
  simple: string;
  keyPoints: string[];
  steps: string[];
  dates: string[];
};

export function clampRegion(r: Region): Region {
  const clamp = (n: number) => Math.min(1, Math.max(0, n));
  const x = clamp(r.x);
  const y = clamp(r.y);
  return {
    label: r.label,
    x,
    y,
    w: clamp(Math.min(r.w, 1 - x)),
    h: clamp(Math.min(r.h, 1 - y)),
  };
}
// Qoder Sites 的 Edge 运行时缺少浏览器专有的 DOMMatrix 全局，
// 而 vendor/pdf.mjs 在模块顶层就执行 `new DOMMatrix()`（仅供 SVG 渲染）。
// 文本提取走 getTextContent，不触发渲染路径，提供最小可构造桩即可让模块加载。
const g = globalThis as unknown as Record<string, unknown>;
if (typeof g.DOMMatrix === "undefined") {
  class DOMMatrix {
    constructor(_init?: unknown) {}
    multiply(_other?: unknown): unknown { return this; }
    preMultiplySelf(_other?: unknown): unknown { return this; }
    invertSelf(): unknown { return this; }
    multiplySelf(_other?: unknown): unknown { return this; }
    translate(_x?: number, _y?: number): unknown { return this; }
    scale(_x?: number, _y?: number): unknown { return this; }
  }
  g.DOMMatrix = DOMMatrix;
}

export {};

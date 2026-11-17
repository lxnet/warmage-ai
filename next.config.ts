import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 静态导出：部署到 Qoder Sites（纯静态托管）。后续接入 AI 需后端时再切换。
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

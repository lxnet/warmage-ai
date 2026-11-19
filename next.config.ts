import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AI 接口需要 Node.js 服务端；Qoder Sites 静态版用 NEXT_OUTPUT=export 构建（需移除 app/api）。
  output: process.env.NEXT_OUTPUT === "export" ? "export" : "standalone",
  // pdf-parse 依赖旧版 pdfjs，保持 Node 原生 require，避免打包问题。
  serverExternalPackages: ["pdf-parse"],
  outputFileTracingIncludes: {
    "/api/doc": [
      "./node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs",
      "./node_modules/@napi-rs/canvas/**/*",
      "./node_modules/@napi-rs/canvas-*/**/*",
    ],
  },
  images: { unoptimized: true },
  // 保留 Webpack 构建入口，供无法运行 Turbopack CSS 子进程的环境使用。
  webpack(config) {
    config.module.rules.push({
      oneOf: [{
        test: /\.css$/,
        enforce: "pre",
        use: ["@tailwindcss/turbopack"],
      }],
    });
    return config;
  },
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

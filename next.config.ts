import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // AI 接口需要 Node.js 服务端。
  output: "standalone",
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

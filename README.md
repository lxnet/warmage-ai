# 暖龄AI（WarmAge AI）

让科技有温度，让长辈不掉队。面向老年群体的多模态 AI 数字生活助手。
2026 Qoder 高校创造力大赛 · Hack4Good（技术向善）赛道。

## 快速开始

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 生产构建（standalone 产物在 .next/standalone）
npm run lint
npx tsc --noEmit
```

## 环境变量

复制 `.env.example` 为 `.env.local` 并填入密钥。`.env.local` 已被 gitignore，密钥仅服务端使用，绝不加 `NEXT_PUBLIC_` 前缀。
第一阶段（UI 外壳）不依赖任何 AI 密钥；`AI_MOCK=1` 可供后续模块无密钥开发。

## 技术栈

Next.js 16（App Router）· TypeScript 严格模式 · Tailwind CSS v4 · Radix UI 无障碍原语 · lucide 图标 · sonner 提示。

## 爷爷奶奶模式

根布局挂 `ElderModeProvider`，通过 `<html data-elder="true">` 切换一组 CSS 变量（字号 / 按钮 / 间距 / 对比度），
所有页面继承，组件内不写判断逻辑；`localStorage` 持久化，`public/elder-init.js` 防首帧闪烁；尊重 `prefers-reduced-motion`。

## 目录结构

```
app/            首页 + screen/fraud/chat/doc/family 五个功能页
components/
  layout/       顶栏、移动底栏、菜单抽屉、页脚、PageShell、长辈开关
  ui/           Button/Input/Textarea/Tabs/Dialog/Badge/Upload/EmptyState/Disclaimer/StepList 等
  home/         首页插画、功能列表、常见问题、价值带
  screen|fraud|chat|doc|family/  各页交互工作区
context/        elder-mode.tsx
lib/            utils / nav / storage / types / demo / speech
public/demo/    演示截图（挂号页、社区通知）
```

## 阶段状态

- 第一阶段（已完成）：工程初始化、设计系统、首页、全局导航、五页基础布局、爷爷奶奶模式、响应式。
  所有按钮均有真实交互；AI 能力未接入处显示诚实的「开发中」反馈，不做静态假结果。
- 后续阶段：逐个接入 AI看屏幕 / 反诈 / 问答 / 文件解读（DeepSeek 多模态，OpenAI 兼容封装）。

## 部署（自有服务器）

`next.config.ts` 已设 `output: "standalone"`。构建后将 `.next/standalone`、`.next/static`、`public` 部署到服务器，
`node server.js` 启动（默认 3000 端口），前置 nginx 反代即可。环境变量在服务器侧配置。
# 暖龄AI（WarmAge AI）

让科技有温度，让长辈不掉队。面向老年群体的多模态 AI 数字生活助手。
2026 Qoder 高校创造力大赛 · Hack4Good（技术向善）赛道。

## 快速开始

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 生产构建（standalone 产物在 .next/standalone）
npm run build -- --webpack # Webpack 构建入口
npm run lint
npx tsc --noEmit
```

## 环境变量

复制 `.env.example` 为 `.env.local` 并填入密钥。`.env.local` 已被 gitignore，密钥仅服务端使用，绝不加 `NEXT_PUBLIC_` 前缀。
首页和预设示例可无密钥体验。AI看屏幕与反诈分析需要配置真实模型。
模板已填写 DeepSeek 的官方服务地址和 `deepseek-flash` 模型。在 `.env.local` 中填入 `DEEPSEEK_API_KEY` 即可分析截图和文字。
如使用其他 OpenAI Chat Completions 兼容服务，填写 `OPENAI_API_KEY`、`OPENAI_BASE_URL`、
`OPENAI_VISION_MODEL` 和 `OPENAI_TEXT_MODEL`。视觉模型须支持图片输入，两个模型均须支持 JSON 对象输出。
远程服务请使用 HTTPS 根地址，并保留服务商要求的 `/v1` 等路径。客户端会追加 `/chat/completions`。
每次请求使用同一组的密钥、服务地址和对应模型。当两组均配置完整时优先使用 `OPENAI_*`。
配置修改后重启服务。未配置密钥时接口返回 503，页面提示联系管理员。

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
- 模块一、二已补齐服务端调用与前端结果展示，真实模型验收需配置服务后执行。
- AI看屏幕：上传截图 → 点击「帮我看看」→ 总结、步骤、位置标注。无法确定位置时使用文字步骤。
- AI反诈卫士：粘贴文字或上传截图 → 点击「帮我看看」→ 风险等级、原因、安全建议、推荐操作与免责提示。
- 上传接口限制 JPG/PNG/WebP 和 10MB 以内文件，校验 MIME 与文件头。分析内容只用于当次调用。
- 模型等待上限 45 秒，每进程最多两个并行调用。失败后可重试，切换内容会取消当前浏览器请求并清除旧结果。
- 问答与文件解读继续使用现有交互流程。

## 部署（自有服务器）

`next.config.ts` 已设 `output: "standalone"`。构建后将 `.next/standalone`、`.next/static`、`public` 部署到服务器，
`node server.js` 启动（默认 3000 端口），前置 nginx 反代即可。环境变量在服务器侧配置。
AI 接口依赖 Node.js 服务端，托管平台需支持服务端运行。单纯静态托管无法处理这两个接口。

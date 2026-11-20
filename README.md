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
首页和预设示例可无密钥体验。首页求助和各功能的实时分析需要配置模型服务。
模板已填写 DeepSeek 的官方服务地址和 `deepseek-flash` 模型。在 `.env.local` 中填入 `DEEPSEEK_API_KEY` 即可分析截图和文字。
如使用其他 OpenAI Chat Completions 兼容服务，填写 `OPENAI_API_KEY`、`OPENAI_BASE_URL`、
`OPENAI_VISION_MODEL` 和 `OPENAI_TEXT_MODEL`。视觉模型须支持图片输入，两个模型均须支持 JSON 对象输出。
远程服务请使用 HTTPS 根地址，并保留服务商要求的 `/v1` 等路径。客户端会追加 `/chat/completions`。
每次请求使用同一组的密钥、服务地址和对应模型。当两组均配置完整时优先使用 `OPENAI_*`。
`MAX_UPLOAD_MB` 控制单文件上限（默认 10，封顶 10）。配置修改后重启服务。

## 技术栈

Next.js 16（App Router）· TypeScript 严格模式 · Tailwind CSS v4 · Radix UI 无障碍原语 · lucide 图标 · sonner 提示 · pdf-parse（服务端 PDF 文字提取）。

## 爷爷奶奶模式

根布局挂 `ElderModeProvider`，通过 `<html data-elder="true">` 切换一组 CSS 变量（字号 / 按钮 / 间距 / 对比度），
所有页面继承，组件内不写判断逻辑；`localStorage` 持久化，`public/elder-init.js` 防首帧闪烁；尊重 `prefers-reduced-motion`。

## 目录结构

```
app/            首页 + screen/fraud/chat/doc 四个功能页
app/api/        help/screen/fraud/chat/doc 接口（Node.js）
functions/      Qoder Sites 的 Deno 接口
components/
  layout/       顶栏、移动底栏、菜单抽屉、页脚、PageShell、长辈开关
  ui/           Button/Input/Textarea/Tabs/Dialog/Badge/Upload/EmptyState/Disclaimer/StepList 等
  home/         首页插画、功能列表、常见问题、价值带
  screen|fraud|chat|doc/  各页交互工作区
context/        elder-mode.tsx
lib/            ai（模型调用）/ analysis-handler（接口处理）/ analysis-client（前端请求）
                validate（上传与结果校验）/ prompts / pdf / types / demo / speech / nav / utils
public/demo/    演示截图（挂号页、社区通知）
```

## 功能状态

- 首页一键求助：打字或通过浏览器语音识别填入问题。一般问题在首页回答，需看截图、反诈或解读文件时打开对应功能，反诈和文件页会预填文字。可以继续追问或点「问一件新事情」重新分流。
- AI看屏幕：上传截图后，每次展示一个步骤并圈出对应位置。卡住时可以追问，也可以查看全部步骤。标注和步骤数不同时保留全部标注。
- AI反诈卫士：粘贴文字或上传截图 → 点击「帮我看看」→ 风险等级（低/中/高）、可疑原因、安全建议、推荐操作与免责提示。
- AI生活百事通：真实多轮对话，携带最近 6 条上下文；中文输入法组合期间 Enter 不误发送；失败可「再问一次」；回答可朗读，支持语音输入。
- AI文件翻译官：可粘贴文字、上传 PDF 提取文字，或上传照片由视觉模型解读。解读包含简单易懂版、重点事项、办理步骤和重要日期，支持朗读。
  扫描版 PDF 提不出文字时提示改拍照片；正文超 12000 字提示拆分上传。

服务端通用约束：

- 上传限 JPG/PNG/WebP 图片与 PDF，单文件 10MB 以内，校验 MIME 与文件头；分析内容只用于当次调用。
- 模型等待上限 45 秒，每进程最多两个并行调用；模型输出经严格结构校验后才展示。
- 失败后可重试，切换内容会取消当前浏览器请求并清除旧结果。

## 部署（自有服务器）

`next.config.ts` 已设 `output: "standalone"`。构建后将 `.next/standalone`、`.next/static`、`public` 部署到服务器，
`node server.js` 启动（默认 3000 端口），前置 nginx 反代即可。环境变量在服务器侧配置。
Qoder Sites 静态部署需要在构建副本中移出 `app/api`，设置 `NEXT_OUTPUT=export` 和 `NEXT_PUBLIC_API_BASE=/functions/v1/app`，再构建并运行 `node dev/make-sites-dist.mjs out`。同时将 `functions/index.ts` 作为 Deno 函数入口，并在函数侧配置模型环境变量。
`pdf-parse` 已列入 `serverExternalPackages`，PDF worker 与原生依赖通过 `outputFileTracingIncludes` 随 standalone 产物携带，无需手动补文件。

## 协同约定

仓库统一 LF 换行符；功能开发走分支 + Pull Request 合并到 main。

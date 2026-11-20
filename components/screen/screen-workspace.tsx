"use client";

import { Image as ImageIcon, ListChecks, Pointer, ScanEye } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { AnnotationOverlay } from "@/components/screen/annotation-overlay";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Disclaimer } from "@/components/ui/disclaimer";
import { StepList } from "@/components/ui/step-list";
import { UploadDropzone } from "@/components/ui/upload-dropzone";
import { imageDataUrl, requestAnalysis } from "@/lib/analysis-client";
import type { ChatReply, ScreenGuide } from "@/lib/types";
import { DEMO_SCREEN } from "@/lib/demo";

const HOW = [
  { icon: ImageIcon, title: "看图", desc: "把您手机上的画面拍下来或截图" },
  { icon: ScanEye, title: "看懂", desc: "看懂上面的字、按钮和每个位置" },
  { icon: Pointer, title: "圈出来", desc: "在图里圈出您下一步要点的位置" },
  { icon: ListChecks, title: "手把手教", desc: "用大白话一步步告诉您怎么做" },
];

export function ScreenWorkspace() {
  const [file, setFile] = useState<File | null>(null);
  const [demo, setDemo] = useState(false);
  const [example, setExample] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<ScreenGuide | null>(null);
  const [error, setError] = useState("");
  const [coachIndex, setCoachIndex] = useState(0);
  const [allSteps, setAllSteps] = useState(false);
  const [coachReasons, setCoachReasons] = useState(false);
  const [asking, setAsking] = useState(false);
  const [coachHint, setCoachHint] = useState("");
  const [coachError, setCoachError] = useState("");
  const pending = useRef<AbortController | null>(null);
  const coachPending = useRef<AbortController | null>(null);
  useEffect(() => () => {
    pending.current?.abort();
    coachPending.current?.abort();
  }, []);

  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const imageUrl = demo ? "/demo/hospital.png" : previewUrl;
  const hasImage = Boolean(imageUrl);

  function resetCoach() {
    coachPending.current?.abort();
    setCoachIndex(0);
    setAllSteps(false);
    setCoachReasons(false);
    setAsking(false);
    setCoachHint("");
    setCoachError("");
  }

  function onFile(f: File) {
    setFile(f);
    setDemo(false);
    setExample(false);
    pending.current?.abort();
    resetCoach();
    setAnalyzing(false);
    setResult(null);
    setError("");
    toast.success("照片选好了", { description: f.name });
  }

  function loadExample() {
    setFile(null);
    setDemo(true);
    setExample(true);
    pending.current?.abort();
    resetCoach();
    setAnalyzing(false);
    setResult(null);
    setError("");
    toast("先看一个例子", { description: "这是预设示例，也可以点击「帮我看看」进行实时分析" });
  }

  function clear() {
    setFile(null);
    setDemo(false);
    setExample(false);
    pending.current?.abort();
    resetCoach();
    setAnalyzing(false);
    setResult(null);
    setError("");
  }

  async function analyze() {
    if (!hasImage || analyzing) return;
    const controller = new AbortController();
    pending.current?.abort();
    pending.current = controller;
    resetCoach();
    setAnalyzing(true);
    setError("");
    setResult(null);
    setExample(false);
    try {
      const image = file
        ? await imageDataUrl(file)
        : await imageDataUrl(await (await fetch("/demo/hospital.png", { signal: controller.signal })).blob());
      if (controller.signal.aborted) return;
      const guide = await requestAnalysis<ScreenGuide>("screen", { image }, controller.signal);
      if (!controller.signal.aborted) setResult(guide);
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "分析失败，请稍后重试");
    } finally {
      if (pending.current === controller) setAnalyzing(false);
    }
  }

  const guide = example ? DEMO_SCREEN : result;
  const coachDone = guide ? coachIndex >= guide.steps.length : false;

  function nextStep() {
    if (!guide) return;
    setCoachIndex((index) => Math.min(index + 1, guide.steps.length));
    setCoachReasons(false);
    setCoachHint("");
    setCoachError("");
  }

  async function askCoach(reason: "没找到" | "不敢点") {
    const step = guide?.steps[coachIndex];
    if (!step || asking) return;
    const controller = new AbortController();
    coachPending.current?.abort();
    coachPending.current = controller;
    setAsking(true);
    setCoachReasons(false);
    setCoachHint("");
    setCoachError("");
    try {
      const reply = await requestAnalysis<ChatReply>("chat", {
        text: `页面：${guide?.summary.slice(0, 400)}\n第 ${coachIndex + 1} 步「${step.title.slice(0, 200)}」：${step.detail.slice(0, 800)}\n我${reason}。请根据已有信息给我一个更具体的下一步。无法确定位置或后果时，请先让我核对页面。`,
      }, controller.signal);
      if (!controller.signal.aborted) setCoachHint(reply.text);
    } catch (error) {
      if (!controller.signal.aborted) {
        setCoachError(error instanceof Error ? error.message : "没问成功，请再试一次");
        setCoachReasons(true);
      }
    } finally {
      if (coachPending.current === controller) setAsking(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col gap-4">
        {!hasImage ? (
          <>
            <UploadDropzone
              accept="image"
              onFile={onFile}
              label="点一下这里，选择您手机里的截图"
              hint="选好后，我帮您看懂它"
            />
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="soft" onClick={loadExample}>
                <ImageIcon className="size-5" aria-hidden />
                先看一个例子
              </Button>
              <span className="text-sm text-muted">
                手边没有截图？先看一个挂号页面的例子。
              </span>
            </div>
          </>
        ) : (
          <div className="surface-card flex flex-col gap-4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="truncate font-semibold text-ink">
                {demo ? "示例照片 · 医院预约挂号" : file?.name}
              </p>
              {example ? <Badge tone="warn">演示例子 · 不是真的分析</Badge> : null}
            </div>
            {/* 数量不匹配时只做文字分步，保留已经验证过的全量高亮。 */}
            <AnnotationOverlay
              src={imageUrl!}
              alt={demo ? "医院预约挂号页面示例" : "您选的照片"}
              regions={guide?.highlights ?? []}
              activeIndex={guide && !allSteps && guide.highlights.length === guide.steps.length ? coachIndex : undefined}
            />
            {guide ? (
              <div className="rounded-2xl bg-surface2 p-4">
                <p className="mb-4 leading-relaxed text-ink">{guide.summary}</p>
                {allSteps ? (
                  <StepList steps={guide.steps} />
                ) : coachDone ? (
                  <div role="status" className="rounded-2xl bg-primary-soft p-5 text-center">
                    <p className="text-2xl font-bold text-primary-strong">都做完啦</p>
                    <p className="mt-2 text-muted">如果页面还没变化，可以换一张照片再让我看看。</p>
                  </div>
                ) : (
                  <div>
                    <p className="mb-3 font-semibold text-primary-strong">
                      第 {coachIndex + 1} 步，共 {guide.steps.length} 步
                    </p>
                    <StepList steps={[guide.steps[coachIndex]]} />
                  </div>
                )}
                {!allSteps && !coachDone ? (
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <Button size="lg" onClick={nextStep} disabled={asking}>
                      {coachIndex === guide.steps.length - 1 ? "我做好了，完成" : "我做好了，下一步"}
                    </Button>
                    <Button
                      size="lg"
                      variant="secondary"
                      onClick={() => {
                        setCoachReasons((visible) => !visible);
                        setCoachError("");
                      }}
                      disabled={asking}
                      aria-expanded={coachReasons}
                    >
                      没找到 / 不敢点
                    </Button>
                  </div>
                ) : null}
                {coachReasons && !coachDone && !allSteps ? (
                  <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
                    <p className="font-semibold text-ink">您遇到的是哪种情况？</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <Button variant="soft" onClick={() => askCoach("没找到")} disabled={asking}>没找到</Button>
                      <Button variant="soft" onClick={() => askCoach("不敢点")} disabled={asking}>不敢点</Button>
                    </div>
                  </div>
                ) : null}
                {asking && !allSteps ? <p role="status" className="mt-4 text-muted">正在为您问得更细一些，请稍候…</p> : null}
                {coachHint && !allSteps ? (
                  <div role="status" className="mt-4 rounded-2xl bg-surface p-4">
                    <p className="font-bold text-ink">再给您说得细一点</p>
                    <p className="mt-1 whitespace-pre-line leading-relaxed text-ink">{coachHint}</p>
                  </div>
                ) : null}
                {coachError && !allSteps ? <p role="alert" className="mt-4 text-danger">{coachError}</p> : null}
                <Button
                  size="lg"
                  variant="soft"
                  className="mt-5 w-full"
                  onClick={() => {
                    setAllSteps((visible) => !visible);
                    setCoachReasons(false);
                  }}
                >
                  {allSteps ? "回到一步一教" : "把全部步骤给我看"}
                </Button>
              </div>
            ) : null}
            <div className="flex flex-wrap gap-3">
              <Button onClick={analyze} loading={analyzing}>
                <ScanEye className="size-5" aria-hidden />
                帮我看看
              </Button>
              <Button variant="secondary" onClick={clear}>
                换一张 / 不要了
              </Button>
            </div>
            {analyzing ? <p role="status">正在看图，请稍候…</p> : null}
            {error ? <p role="alert" className="text-danger">{error}，您可以再点一次「帮我看看」。</p> : null}
            {result && !result.highlights.length ? <p className="text-sm text-muted">图片位置暂时无法准确圈出，请按文字步骤操作。</p> : null}
          </div>
        )}
      </div>

      <aside className="flex flex-col gap-4">
        <div className="surface-card p-5">
          <h2 className="mb-4 text-lg font-bold text-ink">它会怎么帮您</h2>
          <ol className="flex flex-col gap-4">
            {HOW.map((h, i) => {
              const Icon = h.icon;
              return (
                <li key={h.title} className="flex gap-3">
                  <span className="relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-strong">
                    <Icon className="size-5" aria-hidden />
                    {i < HOW.length - 1 ? (
                      <span className="absolute -bottom-4 left-1/2 h-4 w-px bg-line" aria-hidden />
                    ) : null}
                  </span>
                  <div>
                    <p className="font-bold text-ink">{h.title}</p>
                    <p className="text-sm text-muted">{h.desc}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <Disclaimer variant="general" />
      </aside>
    </div>
  );
}

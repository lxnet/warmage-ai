"use client";

import {
  BookOpen,
  CalendarDays,
  FileText,
  Footprints,
  ListChecks,
  ScanEye,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Disclaimer } from "@/components/ui/disclaimer";
import { Textarea } from "@/components/ui/textarea";
import { UploadDropzone } from "@/components/ui/upload-dropzone";
import { imageDataUrl, requestAnalysis } from "@/lib/analysis-client";
import { DEMO_DOC } from "@/lib/demo";
import { speak, stopSpeaking } from "@/lib/speech";
import type { DocExplain } from "@/lib/types";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { icon: BookOpen, title: "简单易懂版", key: "simple", hint: "把整份文件讲成一段大白话", tone: "text-ink", mark: "text-primary-strong" },
  { icon: ListChecks, title: "重点事项", key: "keyPoints", hint: "您需要记住的关键信息", tone: "text-primary-strong", mark: "text-primary-strong" },
  { icon: Footprints, title: "办理步骤", key: "steps", hint: "先做什么、再做什么", tone: "text-green-strong", mark: "text-green-strong" },
  { icon: CalendarDays, title: "重要日期", key: "dates", hint: "截止时间、办理时间", tone: "text-danger", mark: "text-danger" },
] as const;

type SectionKey = (typeof SECTIONS)[number]["key"];

function sectionSpeech(g: DocExplain, key: SectionKey): string {
  switch (key) {
    case "simple":
      return g.simple;
    case "keyPoints":
      return g.keyPoints.length ? `重点事项：${g.keyPoints.join("；")}` : "";
    case "steps":
      return g.steps.length ? `办理步骤：${g.steps.map((s, i) => `第${i + 1}步，${s}`).join("；")}` : "";
    case "dates":
      return g.dates.length ? `重要日期：${g.dates.join("；")}` : "";
  }
}

function allSpeech(g: DocExplain) {
  return SECTIONS.map((s) => sectionSpeech(g, s.key)).filter(Boolean).join("。");
}

export function DocWorkspace() {
  const searchParams = useSearchParams();
  const [text, setText] = useState(() => (searchParams.get("q") ?? "").slice(0, 12000));
  const [file, setFile] = useState<File | null>(null);
  const [demo, setDemo] = useState(false);
  const [example, setExample] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DocExplain | null>(null);
  const [error, setError] = useState("");
  const [speaking, setSpeaking] = useState<"all" | SectionKey | null>(null);
  const pending = useRef<AbortController | null>(null);

  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => () => stopSpeaking(), []);

  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const isPdf = file?.type === "application/pdf" || /\.pdf$/i.test(file?.name ?? "");
  const imageUrl = demo ? "/demo/notice.png" : !isPdf ? previewUrl : null;
  const hasFile = Boolean(file) || demo;
  const ready = hasFile || Boolean(text.trim());
  const guide = example ? DEMO_DOC : result;

  function reset() {
    pending.current?.abort();
    setAnalyzing(false);
    setResult(null);
    setError("");
    setExample(false);
    stopSpeaking();
    setSpeaking(null);
  }

  function onFile(f: File) {
    reset();
    setFile(f);
    setDemo(false);
    toast.success("文件选好了", { description: f.name });
  }

  function loadExample() {
    reset();
    setFile(null);
    setDemo(true);
    setExample(true);
    toast("先看一个例子", { description: "这是预设示例，也可以点击「帮我讲明白」进行实时分析" });
  }

  function clear() {
    reset();
    setFile(null);
    setDemo(false);
  }

  async function analyze() {
    if (!ready || analyzing) return;
    const controller = new AbortController();
    pending.current?.abort();
    pending.current = controller;
    setAnalyzing(true);
    setError("");
    setResult(null);
    setExample(false);
    stopSpeaking();
    setSpeaking(null);
    try {
      let body: { image?: string; pdf?: string; text?: string };
      if (!hasFile) {
        body = { text: text.trim() };
      } else {
        const dataUrl = file
          ? await imageDataUrl(file)
          : await imageDataUrl(await (await fetch("/demo/notice.png", { signal: controller.signal })).blob());
        if (controller.signal.aborted) return;
        body = file && isPdf ? { pdf: dataUrl } : { image: dataUrl };
        if (text.trim()) body.text = text.trim();
      }
      const explain = await requestAnalysis<DocExplain>("doc", body, controller.signal);
      if (!controller.signal.aborted) setResult(explain);
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "分析失败，请稍后重试");
    } finally {
      if (pending.current === controller) setAnalyzing(false);
    }
  }

  function toggleSpeak(key: "all" | SectionKey) {
    if (speaking === key) {
      stopSpeaking();
      setSpeaking(null);
      return;
    }
    if (!guide) return;
    const text = key === "all" ? allSpeech(guide) : sectionSpeech(guide, key);
    if (!text) return;
    const ok = speak(text, () => setSpeaking(null));
    if (!ok) {
      toast.error("您的浏览器还不支持朗读", { description: "可以换用 Chrome 浏览器再试" });
      return;
    }
    setSpeaking(key);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-4">
        <div className="surface-card p-4">
          <label htmlFor="doc-text" className="font-bold text-ink">通知或文件里的文字</label>
          <Textarea
            id="doc-text"
            rows={4}
            value={text}
            maxLength={12000}
            onChange={(event) => {
              reset();
              setText(event.target.value);
            }}
            placeholder="把通知、单据上的文字贴到这里，也可以选下方照片或 PDF…"
            aria-label="通知或文件文字"
            className="mt-2"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            {!hasFile ? (
              <Button onClick={analyze} loading={analyzing} disabled={!ready}>
                <ScanEye className="size-5" aria-hidden />
                帮我讲明白
              </Button>
            ) : <span className="text-sm text-muted">也可以补充说明，和文件一起发给我。</span>}
            {!hasFile && guide ? (
              <Button variant="secondary" onClick={() => toggleSpeak("all")} aria-pressed={speaking === "all"}>
                {speaking === "all" ? "停止朗读" : "读给我听"}
              </Button>
            ) : null}
            <span className="text-sm text-muted">{text.length} 字</span>
          </div>
          {!hasFile && analyzing ? <p role="status" className="mt-3">正在读文字，请稍候…</p> : null}
          {!hasFile && error ? <p role="alert" className="mt-3 text-danger">{error}，您可以再试一次。</p> : null}
        </div>
        {!hasFile ? (
          <>
            <UploadDropzone
              accept="file"
              onFile={onFile}
              label="点一下这里，选择文件或通知照片"
              hint="我帮您把难懂的内容讲明白"
            />
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="soft" onClick={loadExample}>
                <FileText className="size-5" aria-hidden />
                先看一个例子
              </Button>
              <span className="text-sm text-muted">先看一份社区通知的例子。</span>
            </div>
          </>
        ) : (
          <div className="surface-card flex flex-col gap-4 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="truncate font-semibold text-ink">
                {demo ? "例子 · 社区体检通知" : file?.name}
              </p>
              {example ? <Badge tone="warn">演示例子 · 不是真的分析</Badge> : null}
            </div>
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl}
                alt={demo ? "社区体检通知示例" : "您选的文件"}
                className="max-h-96 w-full rounded-2xl border border-line bg-surface2 object-contain"
              />
            ) : (
              <div className="flex items-center gap-4 rounded-2xl border border-line bg-surface2 p-5">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-danger-soft text-danger">
                  <FileText className="size-7" aria-hidden />
                </span>
                <div>
                  <p className="font-bold text-ink">{file?.name}</p>
                  <p className="text-sm text-muted">PDF 文件已选好</p>
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <Button onClick={analyze} loading={analyzing}>
                <ScanEye className="size-5" aria-hidden />
                帮我讲明白
              </Button>
              <Button
                variant="secondary"
                onClick={() => toggleSpeak("all")}
                disabled={!guide}
                aria-pressed={speaking === "all"}
              >
                {speaking === "all" ? <VolumeX className="size-5" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
                {speaking === "all" ? "停止朗读" : "读给我听"}
              </Button>
              <Button variant="secondary" onClick={clear}>
                换一个 / 不要了
              </Button>
            </div>
            {analyzing ? <p role="status">正在读文件，请稍候…</p> : null}
            {error ? <p role="alert" className="text-danger">{error}，您可以再点一次「帮我讲明白」。</p> : null}
          </div>
        )}
        <Disclaimer variant="medical" />
      </div>

      <aside className="flex flex-col gap-3">
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          const value = guide ? guide[s.key] : null;
          const hasValue = value !== null && (typeof value === "string" || value.length > 0);
          return (
            <div key={s.title} className="surface-card p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-bold text-ink">
                  <Icon className={cn("size-5", s.mark)} aria-hidden />
                  {s.title}
                </p>
                {hasValue ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleSpeak(s.key)}
                    aria-pressed={speaking === s.key}
                    title={`朗读${s.title}`}
                  >
                    {speaking === s.key ? <VolumeX className="size-5" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
                    <span className="sr-only">朗读{s.title}</span>
                  </Button>
                ) : null}
              </div>
              {value === null ? (
                <p className="mt-2 rounded-xl border border-dashed border-line bg-surface2/60 px-3 py-3 text-sm text-muted">
                  {s.hint} · 讲好后，会写在这里
                </p>
              ) : typeof value === "string" ? (
                <p className={cn("mt-2 text-lg leading-relaxed", s.tone)}>{value}</p>
              ) : value.length ? (
                <ul className="mt-2 flex flex-col gap-2">
                  {value.map((item, i) => (
                    <li key={i} className={cn("flex gap-2 text-lg leading-relaxed", s.tone)}>
                      <span className={cn("shrink-0 font-bold", s.mark)}>
                        {s.key === "steps" ? `${i + 1}.` : "·"}
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted">文件里没提到这一项。</p>
              )}
            </div>
          );
        })}
      </aside>
    </div>
  );
}

"use client";

import { ShieldAlert, ShieldCheck, ShieldQuestion } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Disclaimer } from "@/components/ui/disclaimer";
import { EmptyState } from "@/components/ui/empty-state";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { UploadDropzone } from "@/components/ui/upload-dropzone";
import { imageDataUrl, requestAnalysis } from "@/lib/analysis-client";
import type { FraudReport } from "@/lib/types";
import { DEMO_FRAUD_TEXT } from "@/lib/demo";

const LEGEND = [
  { tone: "bg-safe", label: "低风险", desc: "看起来不像诈骗，但还是要留个心" },
  { tone: "bg-warn", label: "中风险", desc: "有些可疑，最好打官方电话问清楚" },
  { tone: "bg-danger", label: "高风险", desc: "很可能是诈骗，千万别点、别转账" },
];

const TIPS = [
  "不点击短信里的陌生链接",
  "不向任何人提供验证码",
  "不向陌生账户转账汇款",
  "涉及钱财，先打官方电话核实",
];

export function FraudWorkspace() {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState("text");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState(() => (searchParams.get("q") ?? "").slice(0, 2000));
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<FraudReport | null>(null);
  const [error, setError] = useState("");
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);

  function resetAnalysis() {
    pending.current?.abort();
    setAnalyzing(false);
    setResult(null);
    setError("");
  }

  const previewUrl = useMemo(
    () => (file ? URL.createObjectURL(file) : null),
    [file],
  );
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const ready = tab === "image" ? Boolean(file) : text.trim().length > 0;

  async function analyze() {
    if (!ready || analyzing) return;
    const controller = new AbortController();
    pending.current?.abort();
    pending.current = controller;
    setAnalyzing(true);
    setError("");
    setResult(null);
    try {
      const body = tab === "image" && file
        ? { image: await imageDataUrl(file) }
        : { text: text.trim() };
      if (controller.signal.aborted) return;
      const report = await requestAnalysis<FraudReport>("fraud", body, controller.signal);
      if (!controller.signal.aborted) setResult(report);
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : "分析失败，请稍后重试");
    } finally {
      if (pending.current === controller) setAnalyzing(false);
    }
  }

  function useExample() {
    setTab("text");
    setText(DEMO_FRAUD_TEXT);
    resetAnalysis();
    toast("已填入一条例子短信", { description: "这是一条骗子的短信，您看看像不像您收到的" });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="flex flex-col gap-4">
        <div className="surface-card p-4">
          <Tabs value={tab} onValueChange={(value) => { resetAnalysis(); setTab(value); }}>
            <TabsList>
              <TabsTrigger value="image">发照片</TabsTrigger>
              <TabsTrigger value="text">贴文字</TabsTrigger>
            </TabsList>
            <TabsContent value="image">
              {file && previewUrl ? (
                <div className="flex flex-col gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="您发的短信照片"
                    className="max-h-80 w-full rounded-2xl border border-line object-contain bg-surface2"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm text-muted">
                      {file.name}
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => { resetAnalysis(); setFile(null); }}>
                      不要这张
                    </Button>
                  </div>
                </div>
              ) : (
                <UploadDropzone
                  accept="image"
                  onFile={(file) => { resetAnalysis(); setFile(file); }}
                  label="点一下这里，选择您收到的短信照片"
                  hint="我帮您看看是不是骗人的"
                />
              )}
            </TabsContent>
            <TabsContent value="text">
              <Textarea
                rows={6}
                value={text}
                maxLength={2000}
                onChange={(e) => { resetAnalysis(); setText(e.target.value); }}
                placeholder="把收到的短信或聊天内容贴到这里…"
                aria-label="短信或聊天文字"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <Button variant="soft" size="sm" onClick={useExample}>
                  先看一条例子
                </Button>
                <span className="text-sm text-muted">{text.length} 字</span>
              </div>
            </TabsContent>
          </Tabs>
          <div className="mt-4">
            <Button onClick={analyze} loading={analyzing} disabled={!ready} className="w-full sm:w-auto">
              <ShieldQuestion className="size-5" aria-hidden />
              帮我看看
            </Button>
            {!ready ? (
              <p className="mt-2 text-sm text-muted">
                请先发一张照片，或把文字贴进来，我再帮您看。
              </p>
            ) : null}
          </div>
        </div>

        {analyzing ? <p role="status">正在分析，请稍候…</p> : null}
        {error ? <p role="alert" className="surface-card p-4 text-danger">{error}，您可以再次点击「帮我看看」。</p> : null}
        {result ? (
          <section className="surface-card flex flex-col gap-4 p-5" aria-label="风险分析结果" aria-live="polite">
            <h2 className="text-lg font-bold">分析结果</h2>
            <Badge tone={result.riskLevel === "high" ? "danger" : result.riskLevel === "medium" ? "warn" : "safe"}>
              {{ low: "低风险", medium: "中风险", high: "高风险" }[result.riskLevel]}
            </Badge>
            <h3 className="font-bold">哪里需要留心</h3>
            <ul className="list-disc pl-5">{result.reasons.map((reason, i) => <li key={i}>{reason}</li>)}</ul>
            <h3 className="font-bold">安全建议</h3>
            <ul className="list-disc pl-5">{result.suggestions.map((suggestion, i) => <li key={i}>{suggestion}</li>)}</ul>
            <div className="rounded-2xl bg-surface2 p-4">
              <h3 className="font-bold">现在这样做</h3>
              <p>{result.recommendedAction}</p>
            </div>
          </section>
        ) : !analyzing && !error ? (
          <EmptyState icon={ShieldAlert} title="发照片，或贴一段文字" description="我会帮您看看是不是诈骗，告诉您哪里可疑、该怎么办。" />
        ) : null}
        <Disclaimer variant="fraud" />
      </div>

      <aside className="flex flex-col gap-4">
        <div className="surface-card p-5">
          <h2 className="mb-3 text-lg font-bold text-ink">风险说明</h2>
          <ul className="flex flex-col gap-3">
            {LEGEND.map((l) => (
              <li key={l.label} className="flex items-start gap-3">
                <span className={`mt-1.5 size-3 shrink-0 rounded-full ${l.tone}`} aria-hidden />
                <div>
                  <p className="font-bold text-ink">{l.label}</p>
                  <p className="text-sm text-muted">{l.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="surface-card p-5">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-ink">
            <ShieldCheck className="size-5 text-green-strong" aria-hidden />
            防骗四不要
          </h2>
          <ul className="flex flex-col gap-2">
            {TIPS.map((t) => (
              <li key={t} className="flex items-start gap-2 text-sm text-muted">
                <Badge tone="green" className="mt-0.5 px-2 py-0 text-xs">
                  ✓
                </Badge>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}

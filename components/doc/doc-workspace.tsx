"use client";

import {
  BookOpen,
  CalendarDays,
  FileText,
  Footprints,
  ListChecks,
  ScanEye,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DevelopingNotice } from "@/components/ui/developing-notice";
import { Disclaimer } from "@/components/ui/disclaimer";
import { UploadDropzone } from "@/components/ui/upload-dropzone";

const SECTIONS = [
  { icon: BookOpen, title: "简单易懂版", hint: "把整份文件讲成一段大白话" },
  { icon: ListChecks, title: "重点事项", hint: "您需要记住的关键信息" },
  { icon: Footprints, title: "办理步骤", hint: "先做什么、再做什么" },
  { icon: CalendarDays, title: "重要日期", hint: "截止时间、办理时间" },
];

export function DocWorkspace() {
  const [file, setFile] = useState<File | null>(null);
  const [demo, setDemo] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showNotice, setShowNotice] = useState(false);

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

  function onFile(f: File) {
    setFile(f);
    setDemo(false);
    setShowNotice(false);
    toast.success("文件选好了", { description: f.name });
  }

  function loadExample() {
    setFile(null);
    setDemo(true);
    setShowNotice(false);
    toast("先看一个例子", { description: "一份社区体检通知" });
  }

  function clear() {
    setFile(null);
    setDemo(false);
    setShowNotice(false);
  }

  function analyze() {
    if (!hasFile || analyzing) return;
    setAnalyzing(true);
    window.setTimeout(() => {
      setAnalyzing(false);
      setShowNotice(true);
    }, 700);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-4">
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
              {demo ? <Badge tone="warn">演示例子</Badge> : null}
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
                  <p className="text-sm text-muted">文件已选好</p>
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <Button onClick={analyze} loading={analyzing}>
                <ScanEye className="size-5" aria-hidden />
                帮我讲明白
              </Button>
              <Button variant="secondary" onClick={clear}>
                换一个 / 不要了
              </Button>
            </div>
            {showNotice ? (
              <DevelopingNotice feature="AI文件翻译官">
                <Button variant="soft" size="sm" onClick={loadExample}>
                  先看一个例子
                </Button>
              </DevelopingNotice>
            ) : null}
          </div>
        )}
        <Disclaimer variant="medical" />
      </div>

      <aside className="flex flex-col gap-3">
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.title} className="surface-card p-4">
              <p className="flex items-center gap-2 font-bold text-ink">
                <Icon className="size-5 text-primary-strong" aria-hidden />
                {s.title}
              </p>
              <p className="mt-2 rounded-xl border border-dashed border-line bg-surface2/60 px-3 py-3 text-sm text-muted">
                {s.hint} · 讲好后，会写在这里
              </p>
            </div>
          );
        })}
      </aside>
    </div>
  );
}
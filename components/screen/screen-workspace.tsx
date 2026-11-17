"use client";

import { Image as ImageIcon, ListChecks, Pointer, ScanEye } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AnnotationOverlay } from "@/components/screen/annotation-overlay";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DevelopingNotice } from "@/components/ui/developing-notice";
import { Disclaimer } from "@/components/ui/disclaimer";
import { StepList } from "@/components/ui/step-list";
import { UploadDropzone } from "@/components/ui/upload-dropzone";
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

  const imageUrl = demo ? "/demo/hospital.png" : previewUrl;
  const hasImage = Boolean(imageUrl);

  function onFile(f: File) {
    setFile(f);
    setDemo(false);
    setExample(false);
    setShowNotice(false);
    toast.success("照片选好了", { description: f.name });
  }

  function loadExample() {
    setFile(null);
    setDemo(true);
    setExample(true);
    setShowNotice(false);
    toast("先看一个例子", { description: "这是演示用的例子，真正的分析还在准备中" });
  }

  function clear() {
    setFile(null);
    setDemo(false);
    setExample(false);
    setShowNotice(false);
  }

  function analyze() {
    if (!hasImage || analyzing) return;
    setAnalyzing(true);
    window.setTimeout(() => {
      setAnalyzing(false);
      setShowNotice(true);
    }, 700);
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
            <AnnotationOverlay
              src={imageUrl!}
              alt={demo ? "医院预约挂号页面示例" : "您选的照片"}
              regions={example ? DEMO_SCREEN.highlights : []}
            />
            {example ? (
              <div className="rounded-2xl bg-surface2 p-4">
                <p className="mb-3 leading-relaxed text-ink">
                  {DEMO_SCREEN.summary}
                </p>
                <StepList steps={DEMO_SCREEN.steps} />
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
            {showNotice ? (
              <DevelopingNotice feature="AI看屏幕">
                <Button variant="soft" size="sm" onClick={loadExample}>
                  先看一个例子
                </Button>
                <Button variant="ghost" size="sm" onClick={clear}>
                  重新选一张
                </Button>
              </DevelopingNotice>
            ) : null}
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
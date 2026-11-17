"use client";

import { UploadCloud } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const PDF_TYPES = ["application/pdf"];

export function UploadDropzone({
  accept = "image",
  maxSizeMB = 10,
  onFile,
  label = "点一下这里，选择照片或文件",
  hint,
  className,
}: {
  accept?: "image" | "file";
  maxSizeMB?: number;
  onFile: (file: File) => void;
  label?: string;
  hint?: string;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const allowed = accept === "image" ? IMAGE_TYPES : [...IMAGE_TYPES, ...PDF_TYPES];
  const acceptAttr =
    accept === "image" ? "image/jpeg,image/png,image/webp" : "image/jpeg,image/png,image/webp,application/pdf";

  function validate(file: File) {
    const okType =
      allowed.includes(file.type) ||
      (accept === "file" && /\.pdf$/i.test(file.name));
    if (!okType) {
      toast.error("这种文件我暂时看不了", {
        description:
          accept === "image"
            ? "请选一张手机里的照片（截图或拍照都行）"
            : "请选照片，或 PDF 文件",
      });
      return false;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      toast.error("文件太大了", {
        description: `请选一个不超过 ${maxSizeMB}MB 的文件`,
      });
      return false;
    }
    return true;
  }

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (file && validate(file)) onFile(file);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-card border-2 border-dashed px-6 py-10 text-center transition-all",
        dragging
          ? "border-primary-strong bg-primary-soft scale-[1.01]"
          : "border-line bg-surface hover:border-primary hover:bg-surface2",
        className,
      )}
    >
      <span
        className={cn(
          "flex size-16 items-center justify-center rounded-full transition-colors",
          dragging ? "bg-primary text-white" : "bg-primary-soft text-primary-strong",
        )}
      >
        <UploadCloud className="size-8" aria-hidden />
      </span>
      <p className="text-base font-bold text-ink">{label}</p>
      <p className="text-sm text-muted">
        {hint ??
          (accept === "image"
            ? `手机里的照片、截图都可以，不超过 ${maxSizeMB}MB`
            : `照片或文件都可以，不超过 ${maxSizeMB}MB`)}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={acceptAttr}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
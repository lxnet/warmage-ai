"use client";

import { Mic, MicOff, RotateCw, Send, Trash2, Volume2, VolumeX } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { BrandMark } from "@/components/ui/brand";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Disclaimer } from "@/components/ui/disclaimer";
import { Textarea } from "@/components/ui/textarea";
import { requestAnalysis, type ChatHistoryItem } from "@/lib/analysis-client";
import { QUICK_QUESTIONS } from "@/lib/demo";
import { getRecognition, speak, stopSpeaking } from "@/lib/speech";
import type { ChatReply } from "@/lib/types";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  status?: "pending" | "error";
};

const GREETING: Message = {
  id: "greeting",
  role: "assistant",
  text: "您好！我是暖龄助手。手机怎么用、生活怎么办，都可以问我，我用大白话讲给您听。",
};

let seq = 0;
const nextId = () => `m${Date.now()}-${seq++}`;

export function ChatWorkspace() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [pending, setPending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<ReturnType<typeof getRecognition>>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q")?.slice(0, 2000);
    const initialSend = q ? window.setTimeout(() => send(q), 0) : undefined;
    return () => {
      window.clearTimeout(initialSend);
      abortRef.current?.abort();
      const rec = recRef.current;
      recRef.current = null;
      rec?.stop();
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function send(text: string, context = messages) {
    const t = text.trim();
    if (!t || abortRef.current || recRef.current) return;
    stopSpeaking();
    setSpeaking(false);
    const history: ChatHistoryItem[] = context
      .filter((m) => m.id !== "greeting" && !m.status)
      .slice(-6)
      .map(({ role, text }) => ({ role, text }));
    const replyId = nextId();
    setMessages((prev) => [
      ...prev,
      { id: nextId(), role: "user", text: t },
      { id: replyId, role: "assistant", text: "正在想，请稍等…", status: "pending" },
    ]);
    setInput("");
    setPending(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const reply = await requestAnalysis<ChatReply>("chat", { text: t, history }, controller.signal);
      if (!controller.signal.aborted) {
        setMessages((prev) =>
          prev.map((m) => (m.id === replyId ? { id: m.id, role: m.role, text: reply.text } : m)),
        );
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        const message = error instanceof Error ? error.message : "没回答上来，请再试一次";
        setMessages((prev) =>
          prev.map((m) => (m.id === replyId ? { ...m, text: message, status: "error" } : m)),
        );
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setPending(false);
      }
    }
  }

  function retry(messageId: string) {
    const index = messages.findIndex((m) => m.id === messageId);
    const question = index > 0 ? messages[index - 1] : null;
    if (!question || question.role !== "user" || abortRef.current || recRef.current) return;
    setMessages((prev) => prev.filter((m) => m.id !== messageId && m.id !== question.id));
    send(question.text, messages.slice(0, index - 1));
  }

  function toggleListen() {
    if (recRef.current) {
      recRef.current.stop();
      return;
    }
    const rec = getRecognition();
    if (!rec) {
      toast.error("您的浏览器还不支持说话", {
        description: "您先打字问我，或换用 Chrome 浏览器再试",
      });
      return;
    }
    recRef.current = rec;
    rec.onresult = (e) => {
      if (recRef.current !== rec) return;
      const transcript = Array.from(e.results)
        .slice(e.resultIndex ?? 0)
        .map((r) => r[0]?.transcript ?? "")
        .join("").trim();
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript).slice(0, 2000));
      }
    };
    const finish = () => {
      if (recRef.current !== rec) return;
      recRef.current = null;
      setListening(false);
    };
    const fail = () => {
      if (recRef.current !== rec) return;
      finish();
      toast.error("刚才没听清", { description: "请再说一遍，或直接打字" });
    };
    rec.onerror = fail;
    rec.onend = finish;
    setListening(true);
    try {
      rec.start();
    } catch {
      fail();
    }
  }

  function toggleSpeak() {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    const last = [...messages].reverse().find((m) => m.role === "assistant" && !m.status);
    if (!last) return;
    const ok = speak(last.text, () => setSpeaking(false));
    if (!ok) {
      toast.error("您的浏览器还不支持朗读", {
        description: "可以换用 Chrome 浏览器再试",
      });
      return;
    }
    setSpeaking(true);
  }

  function clearAll() {
    abortRef.current?.abort();
    abortRef.current = null;
    setPending(false);
    stopSpeaking();
    setSpeaking(false);
    setMessages([GREETING]);
    toast("聊天已清空");
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
          <p className="font-bold text-ink">和暖龄助手对话</p>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleSpeak}
              aria-pressed={speaking}
              title="把最新回答读给您听"
            >
              {speaking ? <VolumeX className="size-5" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}
              <span className="hidden sm:inline">{speaking ? "停止" : "朗读"}</span>
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" title="清空对话">
                  <Trash2 className="size-5" aria-hidden />
                  <span className="hidden sm:inline">清空</span>
                </Button>
              </DialogTrigger>
              <DialogContent title="清空聊天？" description="现在的聊天内容会被删掉。">
                <div className="flex justify-end gap-2">
                  <DialogClose asChild>
                    <Button variant="secondary">取消</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button variant="danger" onClick={clearAll}>
                      清空
                    </Button>
                  </DialogClose>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
          <div className="flex flex-col gap-3">
            {messages.map((m) => (
              <Fragment key={m.id}>
                <div
                  className={cn("flex gap-2", m.role === "user" ? "justify-end" : "justify-start")}
                >
                  {m.role === "assistant" ? (
                    <BrandMark className="mt-1 size-8 shrink-0" />
                  ) : null}
                  <div
                    className={cn(
                      "max-w-[80%] whitespace-pre-line rounded-2xl px-4 py-2.5 leading-relaxed",
                      m.role === "user"
                        ? "bg-primary-strong text-white"
                        : "bg-surface2 text-ink",
                      m.status === "pending" && "animate-pulse text-muted",
                      m.status === "error" && "text-danger",
                    )}
                  >
                    {m.text}
                    {m.status === "error" ? (
                      <Button
                        variant="soft"
                        size="sm"
                        className="mt-2"
                        onClick={() => retry(m.id)}
                        disabled={pending}
                      >
                        <RotateCw className="size-4" aria-hidden />
                        再问一次
                      </Button>
                    ) : null}
                  </div>
                </div>
                {m.id === "greeting" && messages.length === 1 ? (
                  <div className="ml-10 flex flex-col gap-2">
                    <p className="text-sm text-muted">您可以先问问我：</p>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_QUESTIONS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => send(q)}
                          disabled={pending}
                          className="rounded-pill border border-line bg-surface px-3 py-1.5 text-sm text-muted transition-colors hover:border-primary hover:text-primary-strong disabled:opacity-50"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </Fragment>
            ))}
            <div ref={endRef} />
          </div>
        </div>

        <div className="border-t border-line px-4 py-3">
          <div className="flex items-end gap-2">
            <Button
              variant={listening ? "danger" : "secondary"}
              onClick={toggleListen}
              aria-pressed={listening}
              title={listening ? "停止语音输入" : "语音输入"}
              className={cn("shrink-0", listening && "animate-pulse")}
            >
              {listening ? <MicOff className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}
            </Button>
            <Textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                  e.preventDefault();
                  send(input);
                }
              }}
              placeholder={listening ? "正在听您说话…" : "在这里写下您想问的"}
              aria-label="输入您的问题"
              className="flex-1"
            />
            <Button
              onClick={() => send(input)}
              disabled={!input.trim() || pending}
              title="发送"
              className="shrink-0"
            >
              <Send className="size-5" aria-hidden />
            </Button>
          </div>
        </div>
      <div className="px-4 pb-4 pt-2">
        <Disclaimer variant="general" />
      </div>
    </div>
  );
}

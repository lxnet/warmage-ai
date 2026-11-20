"use client";

import { Mic, MicOff, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { requestAnalysis, type ChatHistoryItem } from "@/lib/analysis-client";
import { getRecognition } from "@/lib/speech";
import type { ChatReply, HelpRoute } from "@/lib/types";
import { cn } from "@/lib/utils";

type HelpMessage = { id: number; role: "user" | "assistant"; text: string };

export function HelpEntry() {
  const router = useRouter();
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [replying, setReplying] = useState(false);
  const [chatMode, setChatMode] = useState(false);
  const [messages, setMessages] = useState<HelpMessage[]>([]);
  const [error, setError] = useState("");
  const nextId = useRef(0);
  const pending = useRef<AbortController | null>(null);
  const recognition = useRef<ReturnType<typeof getRecognition>>(null);

  useEffect(() => () => {
    pending.current?.abort();
    const rec = recognition.current;
    recognition.current = null;
    rec?.stop();
  }, []);

  async function send() {
    const question = input.trim();
    if (!question || pending.current || recognition.current) return;
    const history: ChatHistoryItem[] = messages.slice(-6).map(({ role, text }) => ({ role, text }));
    const userMessageId = ++nextId.current;
    const controller = new AbortController();
    pending.current = controller;
    setMessages((current) => [...current, { id: userMessageId, role: "user", text: question }]);
    setInput("");
    setError("");
    setReplying(true);
    try {
      if (chatMode) {
        const reply = await requestAnalysis<ChatReply>("chat", { text: question, history }, controller.signal);
        if (!controller.signal.aborted) {
          const message: HelpMessage = { id: ++nextId.current, role: "assistant", text: reply.text };
          setMessages((current) => [...current, message]);
        }
      } else {
        const route = await requestAnalysis<HelpRoute>("help", { text: question }, controller.signal);
        if (controller.signal.aborted) return;
        if (route.kind !== "chat") {
          router.push(`/${route.kind}?q=${encodeURIComponent(question)}`);
          return;
        }
        setChatMode(true);
        const message: HelpMessage = {
          id: ++nextId.current,
          role: "assistant",
          text: route.reply ?? "我在，您再把想做的事情说得具体一点。",
        };
        setMessages((current) => [...current, message]);
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        setMessages((current) => current.filter((message) => message.id !== userMessageId));
        setInput((current) => current.trim() ? current : question);
        setError(cause instanceof Error ? cause.message : "暂时没帮到您，请再试一次");
      }
    } finally {
      if (pending.current === controller) {
        pending.current = null;
        setReplying(false);
      }
    }
  }

  function startOver() {
    setMessages([]);
    setChatMode(false);
    setInput("");
    setError("");
  }

  function toggleListen() {
    if (recognition.current) {
      recognition.current.stop();
      return;
    }
    const rec = getRecognition();
    if (!rec) {
      toast.error("您的浏览器还不支持说话", {
        description: "您先打字告诉我，或换用 Chrome 浏览器再试",
      });
      return;
    }
    recognition.current = rec;
    rec.onresult = (event) => {
      if (recognition.current !== rec) return;
      const transcript = Array.from(event.results)
        .slice(event.resultIndex ?? 0)
        .map((result) => result[0]?.transcript ?? "")
        .join("").trim();
      if (transcript) {
        setInput((current) => (current ? `${current} ${transcript}` : transcript).slice(0, 2000));
      }
    };
    const finish = () => {
      if (recognition.current !== rec) return;
      recognition.current = null;
      setListening(false);
    };
    const fail = () => {
      if (recognition.current !== rec) return;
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

  return (
    <section className="container-page py-6" aria-labelledby="help-entry-title">
      <div className="surface-card mx-auto max-w-4xl p-5 md:p-7">
        <div className="mb-4 text-center">
          <h2 id="help-entry-title" className="text-2xl font-extrabold text-ink md:text-3xl">有困难，说一句就行</h2>
          <p className="mt-2 text-muted">可以打字，也可以点「说话」。我来判断怎么帮您。</p>
        </div>
        {messages.length ? (
          <div className="mb-4 flex flex-col gap-3" aria-live="polite" aria-label="求助对话">
            {messages.map((message) => (
              <div key={message.id} className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}>
                <p className={cn(
                  "max-w-[88%] whitespace-pre-line wrap-anywhere rounded-2xl px-4 py-3 text-lg leading-relaxed",
                  message.role === "user" ? "bg-primary-strong text-white" : "bg-surface2 text-ink",
                )}>
                  {message.text}
                </p>
              </div>
            ))}
          </div>
        ) : null}
        {replying ? <p role="status" className="mb-3 text-center text-muted">正在想办法，请稍候…</p> : null}
        {error ? <p role="alert" className="mb-3 text-danger">{error}</p> : null}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <Textarea
            rows={3}
            value={input}
            maxLength={2000}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
                event.preventDefault();
                send();
              }
            }}
            placeholder={listening ? "正在听您说话…" : chatMode ? "接着问，我记得刚才说的话…" : "比如：手机字太小怎么调大？"}
            aria-label="说出或写下您遇到的困难"
            className="min-h-28 flex-1 text-lg"
          />
          <div className="flex gap-3">
            <Button
              size="lg"
              variant={listening ? "danger" : "secondary"}
              onClick={toggleListen}
              disabled={replying}
              aria-pressed={listening}
              className={cn(listening && "animate-pulse")}
            >
              {listening ? <MicOff className="size-6" aria-hidden /> : <Mic className="size-6" aria-hidden />}
              {listening ? "停止" : "说话"}
            </Button>
            <Button size="lg" onClick={send} disabled={!input.trim() || replying || listening} aria-label="发送求助">
              <Send className="size-5" aria-hidden />
              帮我看看
            </Button>
          </div>
        </div>
        {chatMode ? (
          <Button className="mt-3" variant="soft" onClick={startOver} disabled={replying || listening}>
            问一件新事情
          </Button>
        ) : null}
      </div>
    </section>
  );
}

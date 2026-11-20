export type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export type RecognitionEventLike = {
  resultIndex?: number;
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type RecognitionCtor = new () => RecognitionLike;

export function getRecognition(): RecognitionLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = "zh-CN";
  rec.continuous = false;
  rec.interimResults = false;
  return rec;
}

export function speechOutputSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function pickVoice() {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === "zh-CN") ?? voices.find((v) => v.lang.startsWith("zh")) ?? null;
}

// 部分浏览器长朗读会中途静音，按句切成短段排队读
function chunkText(text: string): string[] {
  const sentences = text.match(/[^。！？；\n]+[。！？；\n]?/g) ?? [text];
  const chunks: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if (cur && cur.length + s.length > 60) {
      chunks.push(cur);
      cur = s;
    } else {
      cur += s;
    }
    while (cur.length > 60) {
      chunks.push(cur.slice(0, 60));
      cur = cur.slice(60);
    }
  }
  if (cur.trim()) chunks.push(cur);
  return chunks.filter((c) => c.trim());
}

export function speak(text: string, onEnd?: () => void): boolean {
  if (!speechOutputSupported()) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    const voice = pickVoice();
    const chunks = chunkText(text);
    chunks.forEach((chunk, i) => {
      const u = new SpeechSynthesisUtterance(chunk);
      u.lang = "zh-CN";
      if (voice) u.voice = voice;
      u.rate = 0.95;
      if (i === chunks.length - 1) {
        u.onend = () => onEnd?.();
        u.onerror = () => onEnd?.();
      }
      synth.speak(u);
    });
  };
  if (synth.getVoices().length) {
    start();
  } else {
    // 语音列表异步加载，首次点击时可能还没就绪
    const timer = window.setTimeout(start, 300);
    synth.addEventListener("voiceschanged", () => {
      window.clearTimeout(timer);
      start();
    }, { once: true });
  }
  return true;
}

export function stopSpeaking() {
  if (speechOutputSupported()) window.speechSynthesis.cancel();
}
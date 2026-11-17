"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

const STORAGE_KEY = "warmage-elder";

// 浏览器侧在绘制前同步，避免开关状态闪一帧；SSR 侧退化为 useEffect 以免警告
const usePrePaintEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type ElderModeValue = {
  elder: boolean;
  toggle: () => void;
  setElder: (v: boolean) => void;
};

const ElderModeContext = createContext<ElderModeValue | null>(null);

export function ElderModeProvider({ children }: { children: ReactNode }) {
  // 首帧与服务端保持一致（false），水合后再从 DOM 同步，避免 hydration mismatch
  const [elder, setElderState] = useState(false);
  const [synced, setSynced] = useState(false);

  usePrePaintEffect(() => {
    setElderState(
      document.documentElement.getAttribute("data-elder") === "true",
    );
    setSynced(true);
  }, []);

  useEffect(() => {
    if (!synced) return;
    document.documentElement.setAttribute("data-elder", String(elder));
    try {
      window.localStorage.setItem(STORAGE_KEY, String(elder));
    } catch {
      /* 忽略存储失败 */
    }
  }, [elder, synced]);

  const setElder = useCallback((v: boolean) => setElderState(v), []);

  const toggle = useCallback(() => {
    const next = !elder;
    setElderState(next);
    toast(next ? "已开启爷爷奶奶模式" : "已回到标准模式", {
      description: next
        ? "字更大、按钮更大、看得更清楚"
        : "恢复默认字号与布局",
    });
  }, [elder]);

  return (
    <ElderModeContext.Provider value={{ elder, toggle, setElder }}>
      {children}
    </ElderModeContext.Provider>
  );
}

export function useElderMode() {
  const ctx = useContext(ElderModeContext);
  if (!ctx) throw new Error("useElderMode 必须在 ElderModeProvider 内使用");
  return ctx;
}
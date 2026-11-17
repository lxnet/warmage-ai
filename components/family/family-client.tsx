"use client";

import dynamic from "next/dynamic";

/** 家庭数据仅存本机，无需 SSR，避免 hydration 读取 localStorage 不一致 */
const FamilyWorkspace = dynamic(
  () => import("./family-workspace").then((m) => m.FamilyWorkspace),
  {
    ssr: false,
    loading: () => (
      <div className="surface-card shimmer h-64 w-full" aria-label="加载中" />
    ),
  },
);

export default function FamilyClient() {
  return <FamilyWorkspace />;
}
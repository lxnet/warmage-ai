"use client";

import {
  Bell,
  CalendarDays,
  HeartHandshake,
  Lock,
  Plus,
  Trash2,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { readLocal, writeLocal } from "@/lib/storage";

type Member = { id: string; name: string; relation: string };
type Reminder = { id: string; text: string; date: string };

const RELATIONS = ["子女", "配偶", "孙辈", "亲友", "其他"];
const MEM_KEY = "warmage-family";
const REM_KEY = "warmage-reminders";

const TUTORIALS = [
  { label: "怎么和子女打微信视频？", href: "/chat?q=怎么和子女打微信视频？" },
  { label: "手机字太小，怎么调大？", href: "/chat?q=手机字太小，怎么调大？" },
  { label: "怎么在网上挂号看病？", href: "/chat?q=怎么在网上挂号看病？" },
  { label: "看不懂手机界面？拍给 AI 看", href: "/screen" },
];

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function FamilyWorkspace() {
  const [members, setMembers] = useState<Member[]>(() =>
    readLocal<Member[]>(MEM_KEY, []),
  );
  const [reminders, setReminders] = useState<Reminder[]>(() =>
    readLocal<Reminder[]>(REM_KEY, []),
  );
  const [name, setName] = useState("");
  const [relation, setRelation] = useState(RELATIONS[0]);
  const [remText, setRemText] = useState("");
  const [remDate, setRemDate] = useState("");

  function saveMembers(next: Member[]) {
    setMembers(next);
    writeLocal(MEM_KEY, next);
  }
  function saveReminders(next: Reminder[]) {
    setReminders(next);
    writeLocal(REM_KEY, next);
  }

  function addMember() {
    const n = name.trim();
    if (!n) {
      toast.error("请填写家人称呼", { description: "例如：大女儿、老伴" });
      return;
    }
    saveMembers([...members, { id: uid(), name: n, relation }]);
    setName("");
    toast.success("已添加家人", { description: `${n} · ${relation}` });
  }

  function addReminder() {
    const t = remText.trim();
    if (!t) {
      toast.error("请写下要记住的事", { description: "例如：12 月 5 日去体检" });
      return;
    }
    saveReminders([...reminders, { id: uid(), text: t, date: remDate }]);
    setRemText("");
    setRemDate("");
    toast.success("已记下提醒");
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="flex items-start gap-2.5 rounded-2xl border border-green/25 bg-green-soft/60 px-4 py-3 text-sm text-green-strong">
        <Lock className="mt-0.5 size-5 shrink-0" aria-hidden />
        家人的信息只会存在您的手机或电脑里，不会发到别处。要分享给家人前，会先问您。
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="surface-card flex flex-col gap-4 p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
            <UserPlus className="size-5 text-primary-strong" aria-hidden />
            我的家人
          </h2>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="家人称呼，如：大女儿"
              aria-label="家人称呼"
              className="flex-1"
            />
            <select
              value={relation}
              onChange={(e) => setRelation(e.target.value)}
              aria-label="关系"
              className="min-h-[var(--tap)] rounded-2xl border border-line bg-surface px-3 text-base text-ink focus:border-primary-strong focus:outline-none"
            >
              {RELATIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <Button onClick={addMember} className="shrink-0">
              <Plus className="size-5" aria-hidden />
              添加
            </Button>
          </div>
          {members.length === 0 ? (
            <EmptyState
              icon={HeartHandshake}
              title="还没有添加家人"
              description="添加后，遇到难处可以请他们一起帮您。"
              className="py-8"
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {members.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-surface2/60 px-3 py-2.5"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-base font-bold text-primary-strong">
                    {m.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-semibold text-ink">
                    {m.name}
                  </span>
                  <Badge tone="green">{m.relation}</Badge>
                  <button
                    type="button"
                    onClick={() => {
                      saveMembers(members.filter((x) => x.id !== m.id));
                      toast("已移除", { description: m.name });
                    }}
                    aria-label={`移除 ${m.name}`}
                    className="tap-target inline-flex items-center justify-center rounded-xl text-muted transition-colors hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash2 className="size-5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface-card flex flex-col gap-4 p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-ink">
            <Bell className="size-5 text-primary-strong" aria-hidden />
            重要事项提醒
          </h2>
          <div className="flex flex-col gap-2">
            <Input
              value={remText}
              onChange={(e) => setRemText(e.target.value)}
              placeholder="要记住的事，如：去社区体检"
              aria-label="提醒内容"
            />
            <div className="flex gap-2">
              <Input
                type="date"
                value={remDate}
                onChange={(e) => setRemDate(e.target.value)}
                aria-label="提醒日期（可选）"
                className="flex-1"
              />
              <Button onClick={addReminder} className="shrink-0">
                <Plus className="size-5" aria-hidden />
                记下
              </Button>
            </div>
          </div>
          {reminders.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="还没有提醒"
              description="把体检、缴费、复诊等重要日子记在这里。"
              className="py-8"
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {reminders.map((r) => (
                <li
                  key={r.id}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-surface2/60 px-3 py-2.5"
                >
                  <CalendarDays className="size-5 shrink-0 text-warn" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{r.text}</span>
                    {r.date ? <span className="text-sm text-muted">{r.date}</span> : null}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      saveReminders(reminders.filter((x) => x.id !== r.id));
                      toast("已删除提醒");
                    }}
                    aria-label={`删除提醒 ${r.text}`}
                    className="tap-target inline-flex items-center justify-center rounded-xl text-muted transition-colors hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash2 className="size-5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="surface-card p-5">
        <h2 className="mb-3 text-lg font-bold text-ink">常用教程</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          {TUTORIALS.map((t) => (
            <Link
              key={t.label}
              href={t.href}
              className="tap-target flex items-center justify-between gap-2 rounded-2xl border border-line bg-surface2/60 px-4 font-medium text-ink transition-colors hover:border-primary hover:bg-primary-soft hover:text-primary-strong"
            >
              {t.label}
              <span aria-hidden>→</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
import Link from "next/link";

import { GoalForm } from "./goal-form";

export default function NewGoalPage() {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#f7f5ff] via-white to-[#e9f0ff] px-6 py-12 text-zinc-900">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.08),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(34,197,235,0.1),transparent_30%)]" />
      <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="inline-flex rounded-full bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600 shadow-sm ring-1 ring-black/5">
              新規ゴール
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-zinc-950">
              目標を登録する
            </h1>
            <p className="mt-1 text-sm text-zinc-700">
              内容を200文字以内で入力してください。
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="rounded-lg border border-zinc-200 bg-white/80 px-4 py-2 text-sm font-semibold text-zinc-800 shadow-sm transition hover:border-zinc-300 hover:bg-white"
            >
              ホームへ
            </Link>
            <Link
              href="/goals"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold uppercase tracking-[0.08em] text-white shadow-sm transition hover:bg-zinc-800"
            >
              一覧を見る
            </Link>
          </div>
        </div>

        <GoalForm />
      </div>
    </div>
  );
}

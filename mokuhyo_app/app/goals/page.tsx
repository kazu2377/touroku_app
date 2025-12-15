import Link from "next/link";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

type Goal = {
  id: string;
  content: string;
  created_at: string | null;
};

export default async function GoalsPage() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/");
  }

  const { data } = await supabase
    .from("goals")
    .select("id, content, created_at")
    // .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .single();

  console.log(profileData);

  if (profileError || !profileData) {
    redirect("/"); // または別ページ
  }

  if (profileData.role === "admin") {
    // 管理者画面を表示
    console.log("Admin access granted");
  }

  const goals: Goal[] = data ?? [];

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#f7f5ff] via-white to-[#e9f0ff] px-6 py-12 text-zinc-900">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.08),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(34,197,235,0.1),transparent_30%)]" />
      <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="inline-flex rounded-full bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600 shadow-sm ring-1 ring-black/5">
              ゴール一覧
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-zinc-950">登録した目標</h1>
            <p className="mt-1 text-sm text-zinc-700">
              新規登録や編集を行うと、自動で最新の一覧に更新されます。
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
              href="/goals/new"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold uppercase tracking-[0.08em] text-white shadow-sm transition hover:bg-emerald-500"
            >
              新規作成
            </Link>
          </div>
        </div>

        <div className="grid gap-4">
          {goals.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-200 bg-white/70 p-8 text-sm text-zinc-600 shadow-sm">
              まだ目標がありません。右上の「新規作成」から追加しましょう。
            </div>
          ) : (
            goals.map((goal) => (
              <div
                key={goal.id}
                className="rounded-2xl border border-zinc-200 bg-white/80 p-5 shadow-sm backdrop-blur"
              >
                <p className="text-base text-zinc-900">{goal.content}</p>
                {goal.created_at ? (
                  <p className="mt-2 text-xs text-zinc-500">
                    作成日: {new Date(goal.created_at).toLocaleString("ja-JP")}
                  </p>
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

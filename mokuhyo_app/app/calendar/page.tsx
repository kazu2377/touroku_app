import Link from "next/link";
import { redirect } from "next/navigation";

import CalendarView from "./calendar-view";
import { createClient } from "@/lib/supabase/server";

type EventRow = {
  id: string;
  title: string;
  date: string;
  time: string | null;
};

export default async function CalendarPage() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/");
  }

  const { data } = await supabase
    .from("events")
    .select("id, title, date, time")
    .order("date", { ascending: true })
    .order("time", { ascending: true, nullsFirst: false });

  const initialEvents = (data as EventRow[] | null)?.map((event) => ({
    ...event,
    time: event.time ? event.time.slice(0, 5) : undefined,
  })) ?? [];

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[#f7f5ff] via-white to-[#e9f0ff] px-4 py-8 text-zinc-900 sm:px-6 sm:py-12">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.08),transparent_35%),radial-gradient(circle_at_80%_0%,rgba(34,197,235,0.1),transparent_30%)]" />
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="inline-flex rounded-full bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600 shadow-sm ring-1 ring-black/5">
              カレンダー
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-zinc-950">予定管理</h1>
            <p className="mt-1 text-sm text-zinc-700">
              予定を追加し、時間も設定できます。ドラッグ＆ドロップで日付を変更可能です（DB未接続）。
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <Link
              href="/"
              className="rounded-lg border border-zinc-200 bg-white/80 px-4 py-2 text-sm font-semibold text-zinc-800 shadow-sm transition hover:border-zinc-300 hover:bg-white"
            >
              ホームへ
            </Link>
          </div>
        </div>

        <CalendarView initialEvents={initialEvents} />
      </div>
    </div>
  );
}

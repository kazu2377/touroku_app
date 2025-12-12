"use client";

import { createGoalAction, type GoalActionState } from "@/app/actions/goals";
import { useActionState, useState } from "react";

const initialState: GoalActionState = { message: "" };

function Child() {
  console.log("Child render");
  return <div>子の値</div>;
}

export function GoalForm() {
  const [state, formAction, pending] = useActionState(createGoalAction, initialState);

  const [count, setCount] = useState(0);

  console.log("Parent render");

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white/80 p-8 shadow-sm backdrop-blur">
      <button onClick={() => setCount(count + 1)}> +1 </button>
      <Child />

      <form action={formAction} className="space-y-6">
        <label className="block space-y-2">
          <span className="text-sm font-medium text-zinc-800">目標の内容</span>
          <textarea
            name="content"
            required
            minLength={1}
            maxLength={200}
            placeholder="例：毎日30分英語を勉強する"
            className="h-32 w-full resize-none rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base text-zinc-900 shadow-inner focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-200"
          />
          <p className="text-xs text-zinc-500">1〜200文字で入力してください。</p>
        </label>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-emerald-600 text-sm font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
        >
          {pending ? "保存中…" : "登録する"}
        </button>
      </form>

      {state?.message ? (
        <p
          className={`mt-4 rounded-xl px-4 py-3 text-sm ${
            state.success ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"
          }`}
        >
          {state.message}
        </p>
      ) : null}
    </div>
  );
}

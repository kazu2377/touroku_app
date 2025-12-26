"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type GoalActionState = {
  message: string;
  success?: boolean;
};

function validateContent(raw: string | null): string | null {
  if (!raw) return null;
  const content = raw.trim();
  if (content.length < 1 || content.length > 200) return null;
  return content;
}

export async function createGoalAction(
  _prevState: GoalActionState | undefined,
  formData: FormData
): Promise<GoalActionState> {
  const content = validateContent(formData.get("content") as string | null);
  if (!content) {
    return { message: "内容を1〜200文字で入力してください。" };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/");
  }

  const { error } = await supabase
    .from("goals")
    .insert({ content, user_id: user.id });

  if (error) {
    return { message: `保存に失敗しました: ${error.message}` };
  }

  revalidatePath("/");
  revalidatePath("/goals");
  redirect("/goals");
}

"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export type EventRow = {
  id: string;
  title: string;
  date: string;
  time: string | null;
  created_at: string;
};

export async function createEventAction(input: {
  title: string;
  date: string;
  time?: string | null;
}): Promise<{ data?: EventRow; error?: string }> {
  const title = input.title.trim();
  if (!title) return { error: "タイトルを入力してください。" };

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) redirect("/");

  const { data, error } = await supabase
    .from("events")
    .insert({
      title,
      date: input.date,
      time: input.time ?? null,
      user_id: user.id,
    })
    .select("id, title, date, time, created_at")
    .single();

  if (error) return { error: error.message };
  return { data: data as EventRow };
}

export async function moveEventAction(input: {
  id: string;
  date: string;
}): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) redirect("/");

  const { error } = await supabase
    .from("events")
    .update({ date: input.date })
    .eq("id", input.id);

  if (error) return { error: error.message };
  return {};
}

export async function updateEventAction(input: {
  id: string;
  title?: string;
  date?: string;
  time?: string | null;
}): Promise<{ data?: EventRow; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user) redirect("/");

  const update: Record<string, unknown> = {};
  if (input.title !== undefined) update.title = input.title.trim();
  if (input.date !== undefined) update.date = input.date;
  if (input.time !== undefined) update.time = input.time;

  const { data, error } = await supabase
    .from("events")
    .update(update)
    .eq("id", input.id)
    .select("id, title, date, time, created_at")
    .single();

  if (error) return { error: error.message };
  return { data: data as EventRow };
}

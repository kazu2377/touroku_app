"use client";

import { useMemo, useState, useTransition } from "react";

import { WEEKDAYS_JA, addMonths, getMonthGrid, isSameDay, startOfMonth, toYmd } from "./calendar-utils";
import { createEventAction, moveEventAction, updateEventAction } from "@/app/actions/events";

type CalendarEvent = {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:MM (optional)
};

function isValidTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export default function CalendarView({ initialEvents = [] }: { initialEvents?: CalendarEvent[] }) {
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()));
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState("");
  const [dragOverDate, setDragOverDate] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");

  const days = useMemo(() => getMonthGrid(currentMonth), [currentMonth]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const event of events) {
      if (!map.has(event.date)) map.set(event.date, []);
      map.get(event.date)!.push(event);
    }
    for (const [date, list] of map) {
      list.sort((a, b) => {
        const ta = a.time ?? "99:99";
        const tb = b.time ?? "99:99";
        return ta.localeCompare(tb);
      });
      map.set(date, list);
    }
    return map;
  }, [events]);

  function openAddDialog(date: string) {
    setSelectedDate(date);
    setNewTitle("");
    setNewTime("");
  }

  function addEvent() {
    if (!selectedDate) return;
    const title = newTitle.trim();
    if (!title) return;
    const time = newTime.trim();
    const normalizedTime = time && isValidTime(time) ? time : undefined;
    startTransition(async () => {
      const { data, error } = await createEventAction({
        title,
        date: selectedDate,
        time: normalizedTime ?? null,
      });
      if (error || !data) {
        alert(`保存に失敗しました: ${error ?? "unknown error"}`);
        return;
      }
      setEvents((prev) => [
        ...prev,
        {
          id: data.id,
          title: data.title,
          date: data.date,
          time: data.time ?? undefined,
        },
      ]);
      setSelectedDate(null);
      setNewTitle("");
      setNewTime("");
    });
  }

  function onDragStart(id: string) {
    return (ev: React.DragEvent) => {
      ev.dataTransfer.setData("text/plain", id);
      ev.dataTransfer.effectAllowed = "move";
    };
  }

  function onDrop(date: string) {
    return (ev: React.DragEvent) => {
      ev.preventDefault();
      const id = ev.dataTransfer.getData("text/plain");
      if (!id) return;
      setEvents((prev) =>
        prev.map((event) => (event.id === id ? { ...event, date } : event))
      );
      startTransition(async () => {
        const { error } = await moveEventAction({ id, date });
        if (error) {
          alert(`移動の保存に失敗しました: ${error}`);
        }
      });
      setDragOverDate(null);
    };
  }

  function onDragOver(date: string) {
    return (ev: React.DragEvent) => {
      ev.preventDefault();
      ev.dataTransfer.dropEffect = "move";
      setDragOverDate(date);
    };
  }

  function onDragLeave(date: string) {
    return () => {
      setDragOverDate((prev) => (prev === date ? null : prev));
    };
  }

  function openEditDialog(event: CalendarEvent) {
    setEditingEvent(event);
    setEditTitle(event.title);
    setEditDate(event.date);
    setEditTime(event.time ?? "");
  }

  function saveEdit() {
    if (!editingEvent) return;
    const title = editTitle.trim();
    if (!title) return;
    if (!editDate) return;
    const time = editTime.trim();
    const normalizedTime = time && isValidTime(time) ? time : undefined;
    const id = editingEvent.id;
    const prevEvent = editingEvent;

    setEvents((prev) =>
      prev.map((e) =>
        e.id === id ? { ...e, title, date: editDate, time: normalizedTime } : e
      )
    );

    startTransition(async () => {
      const { data, error } = await updateEventAction({
        id,
        title,
        date: editDate,
        time: normalizedTime ?? null,
      });
      if (error || !data) {
        alert(`更新に失敗しました: ${error ?? "unknown error"}`);
        setEvents((prev) =>
          prev.map((e) => (e.id === id ? prevEvent : e))
        );
        return;
      }
      setEvents((prev) =>
        prev.map((e) =>
          e.id === id
            ? {
                id: data.id,
                title: data.title,
                date: data.date,
                time: data.time ?? undefined,
              }
            : e
        )
      );
      setEditingEvent(null);
    });
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white/80 p-3 shadow-sm backdrop-blur sm:p-4">
      <header className="flex flex-col items-start justify-between gap-3 px-1 py-2 sm:flex-row sm:items-center sm:px-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCurrentMonth((m) => addMonths(m, -1))}
            className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-semibold text-zinc-800 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 sm:px-3 sm:py-1.5 sm:text-sm"
          >
            前月
          </button>
          <button
            onClick={() => setCurrentMonth((m) => addMonths(m, 1))}
            className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-semibold text-zinc-800 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 sm:px-3 sm:py-1.5 sm:text-sm"
          >
            次月
          </button>
        </div>
        <h2 className="text-base font-semibold text-zinc-950 sm:text-lg">
          {currentMonth.getFullYear()}年 {currentMonth.getMonth() + 1}月
        </h2>
        <button
          onClick={() => setCurrentMonth(startOfMonth(new Date()))}
          className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs font-semibold text-zinc-800 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 sm:px-3 sm:py-1.5 sm:text-sm"
        >
          今月
        </button>
      </header>

      <div className="sm:mx-0 sm:px-0">
        <div className="grid w-full min-w-0 grid-cols-7 gap-px overflow-hidden rounded-xl border border-zinc-200 bg-zinc-200">
          {WEEKDAYS_JA.map((weekday) => (
            <div
              key={weekday}
              className="bg-white px-0.5 py-1.5 text-center text-[9px] font-semibold text-zinc-600 sm:px-2 sm:py-2 sm:text-xs"
            >
              {weekday}
            </div>
          ))}

          {days.map((day) => {
            const ymd = toYmd(day);
            const isInMonth = day.getMonth() === currentMonth.getMonth();
            const isToday = isSameDay(day, new Date());
            const dayEvents = eventsByDate.get(ymd) ?? [];
            const isDragOver = dragOverDate === ymd;

            return (
              <div
                key={ymd}
                onDrop={onDrop(ymd)}
                onDragOver={onDragOver(ymd)}
                onDragLeave={onDragLeave(ymd)}
                className={[
                  "min-h-[84px] bg-white p-1 text-sm transition sm:min-h-[112px] sm:p-2",
                  isInMonth ? "text-zinc-900" : "text-zinc-400",
                  isDragOver ? "ring-2 ring-indigo-400 ring-inset" : "ring-0",
                ].join(" ")}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={[
                      "flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-semibold sm:h-7 sm:w-7 sm:text-xs",
                      isToday ? "bg-indigo-600 text-white" : "text-inherit",
                    ].join(" ")}
                  >
                    {day.getDate()}
                  </span>
                  <button
                    onClick={() => openAddDialog(ymd)}
                    className="rounded-md border border-zinc-200 bg-white px-1 py-0.5 text-[9px] font-semibold text-zinc-700 shadow-sm hover:bg-zinc-50 sm:px-2 sm:text-xs"
                    aria-label={`${ymd}に予定を追加`}
                  >
                    <span className="sm:hidden">+</span>
                    <span className="hidden sm:inline">追加</span>
                  </button>
                </div>

                <div className="mt-1.5 space-y-1 sm:mt-2">
                  {dayEvents.map((event) => (
                    <div
                      key={event.id}
                      draggable
                      onDragStart={onDragStart(event.id)}
                      onClick={() => openEditDialog(event)}
                      className="cursor-pointer truncate rounded-lg bg-indigo-50 px-1.5 py-1 text-[9px] text-indigo-900 shadow-sm active:cursor-grabbing sm:cursor-grab sm:px-2 sm:text-xs"
                      title="ドラッグして移動"
                    >
                      {event.time ? (
                        <span className="mr-1 font-semibold tabular-nums text-indigo-700">
                          {event.time}
                        </span>
                      ) : null}
                      {event.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedDate ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-zinc-950">
              {selectedDate} に予定を追加
            </h3>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="予定のタイトル"
              className="mt-3 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
            <label className="mt-3 block text-xs font-semibold text-zinc-600">
              時間（任意）
            </label>
            <input
              type="time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setSelectedDate(null)}
                className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                キャンセル
              </button>
              <button
                onClick={addEvent}
                disabled={isPending}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                {isPending ? "保存中..." : "追加"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {editingEvent ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-zinc-950">
              予定を編集
            </h3>
            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="予定のタイトル"
              className="mt-3 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
            <label className="mt-3 block text-xs font-semibold text-zinc-600">
              日付
            </label>
            <input
              type="date"
              value={editDate}
              onChange={(e) => setEditDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
            <label className="mt-3 block text-xs font-semibold text-zinc-600">
              時間（任意）
            </label>
            <input
              type="time"
              value={editTime}
              onChange={(e) => setEditTime(e.target.value)}
              className="mt-1 w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setEditingEvent(null)}
                className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                キャンセル
              </button>
              <button
                onClick={saveEdit}
                disabled={isPending}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
              >
                {isPending ? "保存中..." : "保存"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

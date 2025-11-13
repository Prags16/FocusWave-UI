import React, { useEffect, useMemo, useState } from "react";

const TASKS_KEY = "tasks";
const MARKS_KEY = "mood_marks";

const readLocal = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};
const writeLocal = (key, val) => localStorage.setItem(key, JSON.stringify(val));
const ymd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

export default function MiniCalendar() {
  const today = new Date();
  const [activeMonth, setActiveMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [marks, setMarks] = useState(readLocal(MARKS_KEY, {}));

  const taskCompletedDays = useMemo(() => {
    const tasks = readLocal(TASKS_KEY, []);
    const setDates = new Set();
    tasks.forEach((t) => {
      if (t.completedAt) setDates.add(ymd(new Date(t.completedAt)));
    });
    return setDates;
  }, []);

  const monthGrid = useMemo(() => {
    const year = activeMonth.getFullYear();
    const month = activeMonth.getMonth();
    const first = new Date(year, month, 1);
    const startDay = first.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const weeks = [];
    let dayCounter = 1 - startDay;
    for (let r = 0; r < 6; r++) {
      const row = [];
      for (let c = 0; c < 7; c++, dayCounter++) {
        const date = new Date(year, month, dayCounter);
        row.push({ date, inMonth: date.getMonth() === month });
      }
      weeks.push(row);
    }
    return weeks;
  }, [activeMonth]);

  const toggleMark = (d) => {
    const key = ymd(d);
    const next = { ...marks };
    next[key] ? delete next[key] : (next[key] = { manuallyMarkedAt: Date.now() });
    setMarks(next);
    writeLocal(MARKS_KEY, next);
  };

  return (
    <div className="bg-gradient-to-br from-white/80 via-pink-50 to-purple-50 backdrop-blur-md border border-white/60 rounded-3xl shadow-lg p-6 transition-all duration-500 hover:shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-500 via-pink-500 to-rose-400">
          Focus Calendar 🌿
        </h2>
        <div className="flex items-center gap-3 text-gray-600 text-sm font-medium">
          <button
            onClick={() =>
              setActiveMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1))
            }
            className="hover:text-purple-500 transition transform hover:-translate-x-0.5"
          >
            ◀
          </button>
          <div className="bg-white/70 px-3 py-1 rounded-lg shadow-sm backdrop-blur-sm text-purple-700 font-semibold">
            {activeMonth.toLocaleString(undefined, { month: "long", year: "numeric" })}
          </div>
          <button
            onClick={() =>
              setActiveMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1))
            }
            className="hover:text-purple-500 transition transform hover:translate-x-0.5"
          >
            ▶
          </button>
        </div>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 text-center text-xs text-gray-400 mb-2 font-medium">
        {["S", "M", "T", "W", "T", "F", "S"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      {/* Days */}
      <div className="grid grid-cols-7 gap-1.5">
        {monthGrid.flat().map(({ date, inMonth }, i) => {
          const key = ymd(date);
          const hasTask = taskCompletedDays.has(key);
          const manual = !!marks[key];
          const isToday = key === ymd(today);

          let bg = "bg-white/70";
          if (hasTask) bg = "bg-green-100";
          else if (manual) bg = "bg-blue-100";

          return (
            <button
              key={i}
              onClick={() => inMonth && toggleMark(date)}
              className={`h-10 w-10 flex items-center justify-center rounded-xl text-sm font-medium transition-all 
                ${!inMonth ? "text-gray-300" : "text-gray-700"}
                ${bg} 
                ${isToday ? "ring-2 ring-purple-400 shadow-md" : ""}
                ${inMonth ? "hover:scale-105 hover:shadow-md hover:bg-purple-50" : ""}
              `}
              style={{
                boxShadow: hasTask
                  ? "0 0 6px rgba(74, 222, 128, 0.6)"
                  : manual
                  ? "0 0 6px rgba(147, 197, 253, 0.6)"
                  : "",
              }}
            >
              {hasTask ? "🌱" : manual ? "💧" : date.getDate()}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-5 text-xs text-gray-500 flex items-center justify-between bg-white/60 rounded-xl p-2 px-4 backdrop-blur-sm border border-white/40">
        <span className="flex items-center gap-1">
          🌱 <span className="text-gray-600">Task done</span>
        </span>
        <span className="flex items-center gap-1">
          💧 <span className="text-gray-600">Marked</span>
        </span>
        <span className="italic text-gray-400">Click a date to toggle</span>
      </div>
    </div>
  );
}

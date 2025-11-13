import React, { useEffect, useRef, useState } from "react";
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTaskReq,
  pushPomodoroToTask,
  pushPomodoroGlobal,
  gamifyAction,
} from "../utils/api";

export default function TasksAndTimer() {
  const [tasks, setTasks] = useState([]);
  const [newTaskText, setNewTaskText] = useState("");
  const [timer, setTimer] = useState(25 * 60); // 25 minutes default
  const [isRunning, setIsRunning] = useState(false);

  const timerRef = useRef(null);
  const sessionStartRef = useRef(null);
  const currentTaskIdRef = useRef(null); // optional: which task we’re timing

  // Load tasks from backend on mount
  useEffect(() => {
    (async () => {
      try {
        const taskList = await fetchTasks();
        setTasks(Array.isArray(taskList) ? taskList : []);
      } catch (err) {
        console.error("Error fetching tasks:", err);
      }
    })();
  }, []);

  // Add new task
  const addTask = async () => {
    const text = newTaskText.trim();
    if (!text) return;
    try {
      const payload = { title: text };
      const created = await createTask(payload);
      setTasks((prev) => [created, ...prev]);
      setNewTaskText("");
    } catch (err) {
      console.error("Error creating task:", err);
    }
  };

  // Toggle completion
  const toggleTask = async (task) => {
    const newStatus = task.status === "completed" ? "pending" : "completed";
    try {
      const updated = await updateTask(task._id || task.id, {
        status: newStatus,
      });
      setTasks((prev) =>
        prev.map((t) => (t._id === updated._id ? updated : t))
      );

      if (newStatus === "completed") {
        await gamifyAction({ type: "point", value: 10, reason: "task_completed" });
      }
    } catch (err) {
      console.error("Error toggling task:", err);
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    try {
      await deleteTaskReq(id);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      console.error("Error deleting task:", err);
    }
  };

  // Timer logic
  const startTimer = (taskId = null) => {
    sessionStartRef.current = Date.now();
    currentTaskIdRef.current = taskId;
    setIsRunning(true);
  };

  const pauseTimer = () => {
    setIsRunning(false);
    clearInterval(timerRef.current);
  };

  const resetTimer = () => {
    setIsRunning(false);
    clearInterval(timerRef.current);
    setTimer(25 * 60);
    sessionStartRef.current = null;
    currentTaskIdRef.current = null;
  };

  // Countdown + pomodoro save on finish
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimer((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            (async () => {
              const end = Date.now();
              const duration = sessionStartRef.current
                ? Math.round((end - sessionStartRef.current) / 1000)
                : 25 * 60;
              const payload = {
                start: new Date(sessionStartRef.current).toISOString(),
                end: new Date(end).toISOString(),
                durationSec: duration,
              };

              try {
                if (currentTaskIdRef.current) {
                  await pushPomodoroToTask(currentTaskIdRef.current, payload);
                } else {
                  await pushPomodoroGlobal(payload);
                }
                await gamifyAction({
                  type: "point",
                  value: 5,
                  reason: "pomodoro_completed",
                });
              } catch (err) {
                console.error("Error recording pomodoro:", err);
              }
            })();
            sessionStartRef.current = null;
            currentTaskIdRef.current = null;
            return 25 * 60;
          }
          return Math.max(t - 1, 0);
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning]);

  // Time format (MM:SS)
  const formatTime = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${m}:${sec}`;
  };

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-lg p-4 min-h-[300px]">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-indigo-600">
          Tasks & Pomodoro
        </h2>
        <div className="text-sm text-gray-500">
          Points & streak update automatically
        </div>
      </div>

      {/* Add Task */}
      <div className="flex gap-2 mb-4">
        <input
          value={newTaskText}
          onChange={(e) => setNewTaskText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTask()}
          placeholder="New task (press Enter or click Add)"
          className="flex-1 p-2 border border-gray-200 rounded-md focus:ring-2 focus:ring-indigo-200"
        />
        <button
          onClick={addTask}
          className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded-md"
        >
          Add
        </button>
      </div>

      {/* Task list */}
      <div className="max-h-36 overflow-auto mb-4">
        {tasks.length === 0 ? (
          <div className="text-sm text-gray-400">
            No tasks yet — add your first task.
          </div>
        ) : (
          <ul className="space-y-2">
            {tasks.map((t) => (
              <li
                key={t._id || t.id}
                className="flex items-center justify-between border-b border-gray-100 pb-1"
              >
                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={t.status === "completed"}
                    onChange={() => toggleTask(t)}
                    className="h-5 w-5 accent-indigo-500"
                  />
                  <span
                    className={t.status === "completed" ? "line-through text-gray-400" : ""}
                  >
                    {t.title || t.text}
                  </span>
                </label>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  {t.status === "completed" && <span>Done</span>}
                  <button
                    onClick={() => startTimer(t._id)}
                    className="bg-indigo-100 px-2 py-1 rounded text-sm"
                  >
                    Focus
                  </button>
                  <button
                    onClick={() => deleteTask(t._id)}
                    className="text-red-500 hover:text-red-700 text-sm"
                    title="Delete task"
                  >
                    🗑️
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Timer */}
      <div className="flex items-center justify-between mt-3">
        <div className="text-3xl font-mono">{formatTime(timer)}</div>
        <div className="flex gap-2">
          <button
            onClick={() => (isRunning ? pauseTimer() : startTimer())}
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded-md"
          >
            {isRunning ? "Pause" : "Start"}
          </button>
          <button
            onClick={resetTimer}
            className="bg-gray-200 px-3 py-1 rounded-md"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

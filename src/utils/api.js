// src/utils/api.js
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";

function authHeaders() {
  const token = localStorage.getItem("token"); // set by your login flow
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleRes(res) {
  if (!res.ok) {
    const text = await res.text().catch(()=>null);
    let json;
    try { json = JSON.parse(text); } catch {}
    const msg = (json && json.message) || text || res.statusText;
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return null;
  return res.json();
}

// Tasks
export const fetchTasks = () => fetch(`${API_BASE}/tasks`, { headers: { "Content-Type":"application/json", ...authHeaders() } }).then(handleRes);
export const createTask = (payload) => fetch(`${API_BASE}/tasks`, { method: "POST", headers: { "Content-Type":"application/json", ...authHeaders() }, body: JSON.stringify(payload) }).then(handleRes);
export const updateTask = (id, payload) => fetch(`${API_BASE}/tasks/${id}`, { method: "PATCH", headers: { "Content-Type":"application/json", ...authHeaders() }, body: JSON.stringify(payload) }).then(handleRes);
export const deleteTaskReq = (id) => fetch(`${API_BASE}/tasks/${id}`, { method: "DELETE", headers: { ...authHeaders() } }).then(handleRes);

// Pomodoro (task-embedded)
export const pushPomodoroToTask = (taskId, payload) => fetch(`${API_BASE}/tasks/${taskId}/pomodoro`, { method: "POST", headers: { "Content-Type":"application/json", ...authHeaders() }, body: JSON.stringify(payload) }).then(handleRes);
export const pushPomodoroGlobal = (payload) => fetch(`${API_BASE}/pomodoro`, { method: "POST", headers: { "Content-Type":"application/json", ...authHeaders() }, body: JSON.stringify(payload) }).then(handleRes);

// Gamification
export const fetchGamification = () => fetch(`${API_BASE}/gamification`, { headers: { "Content-Type":"application/json", ...authHeaders() } }).then(handleRes);
export const gamifyAction = (payload) => fetch(`${API_BASE}/gamification/action`, { method: "POST", headers: { "Content-Type":"application/json", ...authHeaders() }, body: JSON.stringify(payload) }).then(handleRes);

// Auth helpers (if not present already)
export const loginReq = (payload) => fetch(`${API_BASE}/auth/login`, { method: "POST", headers: { "Content-Type":"application/json" }, body: JSON.stringify(payload) }).then(handleRes);
export const registerReq = (payload) => fetch(`${API_BASE}/auth/register`, { method: "POST", headers: { "Content-Type":"application/json" }, body: JSON.stringify(payload) }).then(handleRes);

export default {
  fetchTasks,
  createTask,
  updateTask,
  deleteTaskReq,
  pushPomodoroToTask,
  pushPomodoroGlobal,
  fetchGamification,
  gamifyAction,
  loginReq,
  registerReq,
};

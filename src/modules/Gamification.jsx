import React, { useEffect, useRef, useState } from "react";
import {
  getPoints,
  getBadges,
  addPoints,
  awardBadge as utilAwardBadge,
  doDailyCheckin,
  resetGamify,
  getStreak,
} from "../utils/gamify";

export let currentXP = 0;
export let currentStreak = 0;

const BADGES_DEFS = [
  { id: "first_task", name: "First Task", desc: "Complete your first task", pts: 25 },
  { id: "pomodoro_5", name: "Pomodoro 5", desc: "Finish 5 Pomodoro sessions", pts: 50 },
  { id: "streak_7", name: "7-Day Streak", desc: "Keep a 7-day streak", pts: 150 },
];

const XP_PER_LEVEL = 100;

export default function Gamification() {
  const [points, setPoints] = useState(getPoints());
  const [earnedBadges, setEarnedBadges] = useState(getBadges());
  const [streak, setStreak] = useState(getStreak());
  const [showConfetti, setShowConfetti] = useState(false);
  const [floating, setFloating] = useState(null);
  const confettiTimer = useRef(null);
  const prevLevelRef = useRef(Math.floor(getPoints() / XP_PER_LEVEL));

  useEffect(() => {
    currentXP = points;
    currentStreak = streak;
  }, [points, streak]);

  const level = Math.floor(points / XP_PER_LEVEL);
  const xpProgress = points % XP_PER_LEVEL;
  const progressPct = Math.round((xpProgress / XP_PER_LEVEL) * 100);
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progressPct / 100) * circumference;

  useEffect(() => {
    const handler = (e) => {
      const detail = e?.detail ?? {};
      const p = getPoints();
      setPoints(p);
      setEarnedBadges(getBadges());
      setStreak(getStreak());

      if (detail.type === "points" && typeof detail.delta === "number") {
        setFloating({ text: `+${detail.delta}`, key: Date.now(), color: "#8b5cf6" });
        setTimeout(() => setFloating(null), 900);
      }

      const prevLevel = prevLevelRef.current;
      const newLevel = Math.floor(p / XP_PER_LEVEL);
      if (newLevel > prevLevel) {
        setShowConfetti(true);
        clearTimeout(confettiTimer.current);
        confettiTimer.current = setTimeout(() => setShowConfetti(false), 2400);
      }
      prevLevelRef.current = newLevel;
    };

    window.addEventListener("gamify:updated", handler);
    return () => window.removeEventListener("gamify:updated", handler);
  }, []);

  const localAwardPoints = (n, reason) => {
    addPoints(n, reason);
    const colorMap = {
      complete_task: "#3b82f6",
      pomodoro_5: "#ec4899",
      quick_boost: "#facc15",
    };
    setFloating({ text: `+${n}`, key: Date.now(), color: colorMap[reason] || "#8b5cf6" });
    setTimeout(() => setFloating(null), 900);
  };

  const localAwardBadge = (id) => {
    const awarded = utilAwardBadge(id);
    if (awarded) {
      setFloating({ text: `🏅 Badge!`, key: Date.now(), color: "#fcd34d" });
      setTimeout(() => setFloating(null), 900);
    }
  };

  const handleCheckinClick = () => {
    const res = doDailyCheckin();
    if (res && !res.ok) alert(res.message || "Already checked in today");
    else if (res && res.ok) setStreak(res.streak);
  };

  return (
    <div className="bg-gradient-to-br from-white/90 via-pink-50 to-purple-50 backdrop-blur-md rounded-3xl shadow-xl p-10 md:p-12 transition-all duration-500 hover:shadow-2xl border border-white/40 w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-purple-500 via-pink-500 to-rose-400">
          Gamification
        </h3>
        <div className="text-sm bg-purple-100 text-purple-700 px-4 py-1.5 rounded-full font-semibold shadow-inner">
          Lv {level}
        </div>
      </div>

      {/* XP Circle + Buttons */}
      <div className="flex flex-col md:flex-row gap-8 items-center">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg width="120" height="120" className="transform -rotate-90">
            <circle cx="60" cy="60" r={radius} stroke="#e5e7eb" strokeWidth="10" fill="transparent" />
            <circle
              cx="60"
              cy="60"
              r={radius}
              stroke="url(#g1)"
              strokeWidth="10"
              strokeLinecap="round"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-700"
            />
            <defs>
              <linearGradient id="g1" x1="0" x2="1">
                <stop offset="0%" stopColor="#ff9aa2" />
                <stop offset="100%" stopColor="#c084fc" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute text-center">
            <div className="text-xs text-gray-500">XP</div>
            <div className="text-xl font-bold text-purple-600">{xpProgress} / 100</div>
          </div>
        </div>

        {/* Boost Buttons */}
        <div className="grid grid-cols-2 gap-4 flex-1">
          <BoostButton
            emoji="✅"
            label="Complete Task"
            xp={10}
            color="from-indigo-50 to-indigo-100"
            onClick={() => {
              localAwardPoints(10, "complete_task");
              localAwardBadge("first_task");
            }}
          />
          <BoostButton
            emoji="⏱️"
            label="Pomodoro 5"
            xp={20}
            color="from-pink-50 to-pink-100"
            onClick={() => {
              localAwardPoints(20, "pomodoro_5");
              localAwardBadge("pomodoro_5");
            }}
          />
          <BoostButton
            emoji="✨"
            label="Quick Boost"
            xp={5}
            color="from-yellow-50 to-yellow-100"
            onClick={() => localAwardPoints(5, "quick_boost")}
          />
          <BoostButton
            emoji="📅"
            label="Daily Check-in"
            subLabel={`Streak: ${streak} day(s)`}
            color="from-green-50 to-green-100"
            onClick={handleCheckinClick}
          />
        </div>
      </div>

      {/* XP Summary */}
      <div className="flex justify-around items-center mt-8 mb-6 bg-white/60 backdrop-blur-sm rounded-2xl py-4 border border-white/50 shadow-sm">
        <div className="flex flex-col items-center text-sm">
          <span className="text-purple-600 text-lg font-bold">{level}</span>
          <span className="text-gray-500">Level</span>
        </div>
        <div className="flex flex-col items-center text-sm">
          <span className="text-pink-600 text-lg font-bold">{points}</span>
          <span className="text-gray-500">Total XP</span>
        </div>
        <div className="flex flex-col items-center text-sm">
          <span className="text-indigo-600 text-lg font-bold">{streak}</span>
          <span className="text-gray-500">Day Streak</span>
        </div>
      </div>

      {/* Badges */}
      <h4 className="text-sm font-semibold text-gray-700 mb-2">Badges</h4>
      <div className="flex gap-4 flex-wrap">
        {BADGES_DEFS.map((b) => {
          const owned = earnedBadges.includes(b.id);
          return (
            <div
              key={b.id}
              className={`w-20 h-20 rounded-2xl flex flex-col items-center justify-center text-2xl shadow-md transition-all hover:scale-105 ${
                owned
                  ? "bg-gradient-to-br from-yellow-100 via-pink-100 to-purple-100"
                  : "bg-gray-100 opacity-70"
              }`}
            >
              <span>{owned ? "🏅" : "🔒"}</span>
              <span className="text-[11px] mt-1 text-gray-600 font-medium">{b.name}</span>
            </div>
          );
        })}
      </div>

      {/* Floating XP */}
      {floating && (
        <div
          key={floating.key}
          className="fixed bottom-40 right-8 z-40 animate-fadeup"
          style={{ backgroundColor: floating.color }}
        >
          <div className="px-3 py-1 rounded-full shadow-lg text-white font-semibold">
            {floating.text}
          </div>
        </div>
      )}

      {showConfetti && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-start justify-center">
          <div className="mt-24">
            <LevelUpToast level={level} />
          </div>
          <Confetti />
        </div>
      )}
    </div>
  );
}

function BoostButton({ emoji, label, xp, subLabel, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`bg-gradient-to-br ${color} border rounded-xl px-4 py-3 flex items-center gap-3 shadow-sm transition hover:shadow-md hover:-translate-y-0.5`}
    >
      <span className="text-lg">{emoji}</span>
      <div className="text-left text-sm">
        <div className="font-semibold">{label}</div>
        <div className="text-xs text-gray-500">{subLabel || `+${xp} XP`}</div>
      </div>
    </button>
  );
}

function Confetti() {
  const pieces = new Array(20).fill(0).map((_, i) => ({
    left: Math.random() * 100,
    bg: ["#FBCFE8", "#FDE68A", "#C4B5FD", "#BAE6FD"][i % 4],
    rot: Math.random() * 360,
    delay: Math.random() * 0.8,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden">
      {pieces.map((p, i) => (
        <div
          key={i}
          style={{
            left: `${p.left}%`,
            top: "-10%",
            transform: `rotate(${p.rot}deg)`,
            background: p.bg,
            animationDelay: `${p.delay}s`,
          }}
          className="w-2 h-4 absolute rounded-sm animate-confetti"
        />
      ))}
    </div>
  );
}

function LevelUpToast({ level }) {
  return (
    <div className="bg-white/90 rounded-2xl p-4 shadow-xl flex items-center gap-3 animate-pulse backdrop-blur-md border border-purple-100">
      <div className="text-3xl">🎉</div>
      <div>
        <div className="text-sm text-gray-500">Level Up!</div>
        <div className="text-lg font-bold text-purple-600">
          You reached Level {level} 🌟
        </div>
      </div>
    </div>
  );
}

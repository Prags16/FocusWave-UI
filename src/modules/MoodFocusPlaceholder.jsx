import React, { useEffect, useState } from "react";
import { getPoints, getStreak } from "../utils/gamify";

export default function MoodGarden() {
  const [xp, setXp] = useState(getPoints());
  const [streak, setStreak] = useState(getStreak());

  const STAGES = [
    { name: "Seed", min: 0, max: 100, emoji: "🌱", message: "Your focus is taking root." },
    { name: "Sprout", min: 100, max: 200, emoji: "🌿", message: "Keep going — growth has begun." },
    { name: "Young Plant", min: 200, max: 300, emoji: "🪴", message: "Nice growth — you're building focus." },
    { name: "Blooming", min: 300, max: 400, emoji: "🌸", message: "You’re thriving — focus is blooming!" },
    { name: "Full Growth", min: 400, max: 500, emoji: "🌳", message: "In full bloom — consistency mastered." },
  ];

  const currentStage = STAGES.find((s) => xp >= s.min && xp < s.max) || STAGES[STAGES.length - 1];
  const nextStageXp = currentStage.max;
  const progress = Math.min(((xp - currentStage.min) / (nextStageXp - currentStage.min)) * 100, 100);

  useEffect(() => {
    const handler = () => {
      setXp(getPoints());
      setStreak(getStreak());
    };
    window.addEventListener("gamify:updated", handler);
    return () => window.removeEventListener("gamify:updated", handler);
  }, []);

  const handleWater = () => {
    alert("🌊 You watered your plant — stay consistent!");
  };

  return (
    <div className="bg-gradient-to-br from-pink-50 via-white to-purple-50 rounded-3xl shadow-lg p-6 border border-white/60 backdrop-blur-sm transition hover:shadow-xl">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-lg font-semibold text-gray-700">Mood Garden</h2>
          <p className="text-xs text-gray-400">Stage {STAGES.indexOf(currentStage) + 1}/5</p>
        </div>
        <p className="text-sm text-gray-500">Streak: <span className="font-semibold text-purple-600">{streak} day{streak !== 1 ? "s" : ""}</span></p>
      </div>

      <div className="flex items-center gap-5 mt-3">
        {/* XP Progress Circle */}
        <div className="relative w-24 h-24">
          <svg width="100" height="100" className="transform -rotate-90">
            <circle cx="50" cy="50" r="40" stroke="#eee" strokeWidth="8" fill="transparent" />
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="url(#grad1)"
              strokeWidth="8"
              strokeLinecap="round"
              fill="transparent"
              strokeDasharray="251.2"
              strokeDashoffset={251.2 - (progress / 100) * 251.2}
              className="transition-all duration-700"
            />
            <defs>
              <linearGradient id="grad1" x1="0" x2="1">
                <stop offset="0%" stopColor="#ff80bf" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-3xl">{currentStage.emoji}</div>
        </div>

        {/* Info */}
        <div>
          <h3 className="text-xl font-semibold text-gray-800">{currentStage.name}</h3>
          <p className="text-sm text-gray-500 mb-1">
            {xp} XP <span className="text-gray-400">/ Next: {nextStageXp} XP</span>
          </p>
          <p className="text-sm text-gray-600 italic">{currentStage.message}</p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={handleWater}
          className="text-sm bg-white border border-purple-200 rounded-full px-3 py-1 shadow-sm hover:shadow-md transition flex items-center gap-1"
        >
          💧 Water
        </button>
        <div className="text-xs text-gray-400 italic">Your focus blossoms with every mindful task 🌸</div>
      </div>
    </div>
  );
}

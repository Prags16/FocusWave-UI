import React, { useEffect, useRef, useState } from "react";

export default function FocusWavePulse() {
  const canvasRef = useRef(null);
  const [xp, setXp] = useState(0);

  // 🧠 Fetch XP points from localStorage
  useEffect(() => {
    const fetchXP = () => {
      try {
        const stored = JSON.parse(localStorage.getItem("gamify_state"));
        if (stored?.points) setXp(stored.points);
      } catch (err) {
        console.error("Error reading XP from storage", err);
      }
    };

    fetchXP();
    // update XP whenever localStorage changes
    window.addEventListener("storage", fetchXP);
    return () => window.removeEventListener("storage", fetchXP);
  }, []);

  // 🌊 Draw animated wave based on XP
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);
    let frame = 0;

    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);

      // wave intensity depends on XP level
      const intensity = Math.min(xp / 500, 1); // 0–1 range
      const amplitude = 3 + intensity * 3; // wave height
      const speed = 150 - intensity * 90; // slower at low XP, faster when focused

      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, "#c084fc");
      gradient.addColorStop(0.5, "#f9a8d4");
      gradient.addColorStop(1, "#fde68a");

      ctx.beginPath();
      const frequency = 0.015;
      ctx.moveTo(0, height / 2);
      for (let x = 0; x <= width; x++) {
        const y = height / 2 + Math.sin(x * frequency + frame / speed) * amplitude;
        ctx.lineTo(x, y);
      }

      ctx.lineWidth = 6;
      ctx.strokeStyle = gradient;
      ctx.shadowBlur = 10 + intensity * 10;
      ctx.shadowColor = "rgba(168,85,247,0.3)";
      ctx.stroke();

      // floating orb
      const orbX = (frame * 0.6) % width;
      const orbY = height / 2 + Math.sin(orbX * frequency + frame / speed) * amplitude;
      ctx.beginPath();
      ctx.arc(orbX, orbY, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#a855f7";
      ctx.shadowBlur = 20;
      ctx.shadowColor = "#a855f7";
      ctx.fill();

      requestAnimationFrame(draw);
    };

    draw();

    const resize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [xp]);

  return (
    <div
      className="bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-5 relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, rgba(243,232,255,0.5), rgba(255,241,242,0.6))",
      }}
    >
      <div className="text-center mb-2">
        <h2 className="text-lg font-bold text-purple-700">Focus Rhythm</h2>
        <p className="text-sm text-gray-600 italic">
          {xp < 100
            ? "Find your flow — stay centered 🌱"
            : xp < 300
            ? "Your focus rhythm is growing 🌊"
            : "Your focus energy is in perfect sync 💫"}
        </p>
      </div>

      <canvas ref={canvasRef} className="w-full h-20 rounded-lg"></canvas>

      <div className="text-center mt-2 text-xs text-gray-500">
        XP Level: <span className="text-purple-600 font-semibold">{xp}</span>
      </div>
    </div>
  );
}

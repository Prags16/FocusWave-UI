// src/utils/gamify.js
import {
  fetchGamification,
  gamifyAction,
} from "./api";

/**
 * This module now syncs gamification data with the backend.
 * Points, badges, streaks, and daily check-ins are all stored in MongoDB
 * via the /api/gamification routes.
 */

// Cache to avoid refetching too often
let gamificationCache = null;

// Get full gamification data
export async function getGamification() {
  try {
    const data = await fetchGamification();
    gamificationCache = data;
    return data;
  } catch (err) {
    console.error("Error fetching gamification:", err);
    return gamificationCache || { points: 0, badges: [], streak: 0 };
  }
}

// Get only points (for quick display)
export async function getPoints() {
  const g = gamificationCache || (await getGamification());
  return g.points || 0;
}

// Get badges
export async function getBadges() {
  const g = gamificationCache || (await getGamification());
  return g.badges || [];
}

// Add points (e.g., task completed, pomodoro done)
export async function addPoints(amount = 0, reason = "") {
  try {
    const updated = await gamifyAction({
      type: "point",
      value: amount,
      reason,
    });
    gamificationCache = updated;
    dispatchUpdate({ type: "points", delta: amount, reason });
    return updated.points;
  } catch (err) {
    console.error("Error adding points:", err);
  }
}

// Award badge (e.g., after milestone)
export async function awardBadge(id) {
  try {
    const updated = await gamifyAction({
      type: "badge",
      id,
      reason: "badge_award",
    });
    gamificationCache = updated;
    dispatchUpdate({ type: "badge", id });
    return true;
  } catch (err) {
    console.error("Error awarding badge:", err);
    return false;
  }
}

// Get streak
export async function getStreak() {
  const g = gamificationCache || (await getGamification());
  return g.streakDays || g.streak || 0;
}

// Daily check-in (+5 points, streak++)
export async function doDailyCheckin() {
  try {
    const updated = await gamifyAction({ type: "checkin" });
    gamificationCache = updated;
    dispatchUpdate({ type: "checkin", streak: updated.streakDays });
    return { ok: true, streak: updated.streakDays };
  } catch (err) {
    console.error("Daily check-in failed:", err);
    return { ok: false, message: "Check-in failed" };
  }
}

// Reset user’s gamification data (use with caution!)
export async function resetGamify() {
  try {
    const updated = await gamifyAction({ type: "reset" });
    gamificationCache = updated;
    dispatchUpdate({ type: "reset" });
  } catch (err) {
    console.error("Error resetting gamification:", err);
  }
}

// Event broadcaster (same as before)
function dispatchUpdate(detail) {
  const event = new CustomEvent("gamify:updated", { detail });
  window.dispatchEvent(event);
}

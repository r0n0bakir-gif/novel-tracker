import { useState, useEffect } from "react";

const STREAK_KEY = "nt-streak";

function loadStreak() {
  try {
    const s = localStorage.getItem(STREAK_KEY);
    if (s) return JSON.parse(s);
  } catch {}
  return { lastActiveDate: "", currentStreak: 0, longestStreak: 0, todayChapters: 0, dailyGoal: 3 };
}

function saveStreak(data) {
  try { localStorage.setItem(STREAK_KEY, JSON.stringify(data)); } catch {}
}

// WHY: called every time a chapter is logged — handles streak increment/reset
// and today's chapter count in one place.
export function computeStreak(prev, chaptersAdded = 1) {
  const today = new Date().toISOString().split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  let { lastActiveDate, currentStreak, longestStreak, todayChapters, dailyGoal } = prev;

  if (lastActiveDate !== today) todayChapters = 0;
  todayChapters += chaptersAdded;
  lastActiveDate = today;

  if (prev.lastActiveDate === yesterday) {
    currentStreak += 1;
  } else if (prev.lastActiveDate !== today) {
    currentStreak = 1;
  }
  longestStreak = Math.max(longestStreak, currentStreak);

  return { lastActiveDate, currentStreak, longestStreak, todayChapters, dailyGoal };
}

export default function useReadingLog() {
  const [streak, setStreak] = useState(loadStreak);
  const [goalMet, setGoalMet] = useState(false);

  // Persist streak whenever it changes
  useEffect(() => { saveStreak(streak); }, [streak]);

  // Check for broken streak on mount (day changed since last visit)
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    if (
      streak.lastActiveDate &&
      streak.lastActiveDate !== today &&
      streak.lastActiveDate !== yesterday &&
      streak.currentStreak > 0
    ) {
      setStreak(s => ({ ...s, currentStreak: 0 }));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const logChapter = (delta = 1) => {
    if (delta <= 0) return;
    setStreak(prev => {
      const next = computeStreak(prev, delta);
      if (prev.todayChapters < next.dailyGoal && next.todayChapters >= next.dailyGoal) {
        setGoalMet(true);
        setTimeout(() => setGoalMet(false), 3000);
      }
      return next;
    });
  };

  return { streak, setStreak, goalMet };
}

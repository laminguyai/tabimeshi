import { COURSE_DAYS } from './stage.js';

const DAY_MS = 86400000;

export function daysBetween(previousDate, today) {
  return Math.round((new Date(today) - new Date(previousDate)) / DAY_MS);
}

export function streakAfterVisit(streak, previousDate, today) {
  const current = streak || 1;
  if (!previousDate || previousDate === today) return current;
  const diff = daysBetween(previousDate, today);
  if (diff === 1) return current + 1;
  if (diff > 1) return 1;
  return current;
}

export function advanceCurriculum(state) {
  const nextDay = Math.min(COURSE_DAYS, state.currentDay + 1);
  if (nextDay === state.currentDay) {
    return {
      currentDay: state.currentDay,
      streak: state.streak,
      dailyProgress: state.dailyProgress,
    };
  }
  return {
    currentDay: nextDay,
    streak: state.streak,
    dailyProgress: {
      ...state.dailyProgress,
      kataReviewed: 0,
      phrasePracticed: 0,
      quizAnswered: 0,
      bannerDismissed: false,
    },
  };
}

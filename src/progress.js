import { isValidDateKey } from "./date.js";
import { isValidLessonKey } from "./course-rules.js";

const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
const nonNegativeInteger = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.trunc(number))) : fallback;
};

export function awardLessonXP({ completedLessons, xp, lessonKey, points = 20 }) {
  const completed = isRecord(completedLessons) ? completedLessons : {};
  const currentXP = nonNegativeInteger(xp);
  if (!isValidLessonKey(lessonKey) || completed[lessonKey]) {
    return { completedLessons: completed, xp: currentXP, points: 0, awarded: false };
  }

  const reward = nonNegativeInteger(points, 20);
  return {
    completedLessons: { ...completed, [lessonKey]: true },
    xp: Math.min(Number.MAX_SAFE_INTEGER, currentXP + reward),
    points: reward,
    awarded: true,
  };
}

export function awardExerciseXP({
  awardedExercises,
  xp,
  language,
  score,
  questionCount = 5,
  pointsPerCorrect = 10,
}) {
  const awarded = isRecord(awardedExercises) ? awardedExercises : {};
  const currentXP = nonNegativeInteger(xp);
  if (!["en", "es", "it"].includes(language) || awarded[language]) {
    return { awardedExercises: awarded, xp: currentXP, points: 0, awarded: false };
  }

  const total = nonNegativeInteger(questionCount, 5) || 5;
  const correct = Math.min(total, nonNegativeInteger(score));
  const rewardPerAnswer = nonNegativeInteger(pointsPerCorrect, 10);
  const points = Math.min(Number.MAX_SAFE_INTEGER, correct * rewardPerAnswer);

  return {
    awardedExercises: { ...awarded, [language]: true },
    xp: Math.min(Number.MAX_SAFE_INTEGER, currentXP + points),
    points,
    awarded: true,
  };
}

export function recordActivityDay(activityDays, dayKey) {
  const days = Array.isArray(activityDays) ? activityDays : [];
  const normalizedDays = [...new Set(days.filter(day => isValidDateKey(day)))].sort();

  if (!isValidDateKey(dayKey) || normalizedDays.includes(dayKey)) {
    return normalizedDays.slice(-365);
  }

  return [...normalizedDays, dayKey].sort().slice(-365);
}

export function awardPracticeXP({ dailyAwards, xp, language, points, dayKey, dailyLimit = 50 }) {
  const ledger = isRecord(dailyAwards) ? dailyAwards : {};
  const currentXP = nonNegativeInteger(xp);
  if (!["en", "es", "it"].includes(language) || !isValidDateKey(dayKey)) {
    return { dailyAwards: ledger, xp: currentXP, points: 0, awarded: false };
  }

  // Keep the local reward ledger bounded so long-term daily practice cannot
  // grow one localStorage value forever. Date keys are ISO calendar dates.
  const boundedLedger = Object.fromEntries(
    Object.entries(ledger)
      .filter(([key, value]) => isValidDateKey(key) && isRecord(value))
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-365)
  );
  const limit = nonNegativeInteger(dailyLimit);
  const requested = nonNegativeInteger(points);
  const day = isRecord(boundedLedger[dayKey]) ? boundedLedger[dayKey] : {};
  const used = nonNegativeInteger(day[language]);
  const granted = Math.min(requested, Math.max(0, limit - used));
  if (granted === 0) {
    return { dailyAwards: boundedLedger, xp: currentXP, points: 0, awarded: false };
  }

  return {
    dailyAwards: {
      ...boundedLedger,
      [dayKey]: { ...day, [language]: used + granted },
    },
    xp: Math.min(Number.MAX_SAFE_INTEGER, currentXP + granted),
    points: granted,
    awarded: true,
  };
}

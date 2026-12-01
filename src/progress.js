import { isValidDateKey } from "./date.js";
import { isValidLessonKey } from "./course-rules.js";

const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
const nonNegativeInteger = (value, fallback = 0) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.trunc(number)) : fallback;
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
    xp: currentXP + reward,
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
  const points = correct * rewardPerAnswer;

  return {
    awardedExercises: { ...awarded, [language]: true },
    xp: currentXP + points,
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


const reviewIntervals = [1, 3, 7, 14, 30];
const reviewLanguages = ["en", "es", "it"];
const localDateKey = date => {
  const value = new Date(date);
  return value.getFullYear() + "-" + String(value.getMonth() + 1).padStart(2, "0") + "-" + String(value.getDate()).padStart(2, "0");
};
const addDays = (dayKey, days) => {
  const [year, month, day] = dayKey.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
};

export function enqueueReviewItem(queue, item, today = localDateKey(new Date())) {
  const current = Array.isArray(queue) ? queue : [];
  if (!item || !reviewLanguages.includes(item.language) ||
      typeof item.question !== "string" || !item.question.trim() ||
      !Array.isArray(item.options) || item.options.length < 2 ||
      !item.options.every(option => typeof option === "string") ||
      !Number.isInteger(item.correct) || item.correct < 0 || item.correct >= item.options.length) {
    return current;
  }

  const id = item.language + ":" + item.question.trim().toLowerCase();
  const existing = current.find(entry => entry.id === id);
  const next = {
    id,
    language: item.language,
    question: item.question.trim(),
    options: item.options.slice(0, 6),
    correct: item.correct,
    explanation: typeof item.explanation === "string" ? item.explanation.slice(0, 500) : "",
    source: typeof item.source === "string" ? item.source.slice(0, 80) : "Exercice",
    dueAt: today,
    intervalDays: 0,
    reviewCount: existing ? existing.reviewCount : 0,
  };
  return [...current.filter(entry => entry.id !== id), next].slice(-200);
}

export function gradeReviewItem(queue, id, correct, today = localDateKey(new Date())) {
  if (!Array.isArray(queue)) return [];
  return queue.map(item => {
    if (item.id !== id) return item;
    if (!correct) return { ...item, dueAt: addDays(today, 1), intervalDays: 0 };
    const reviewCount = Math.min(100, (Number.isInteger(item.reviewCount) ? item.reviewCount : 0) + 1);
    const intervalDays = reviewIntervals[Math.min(reviewCount - 1, reviewIntervals.length - 1)];
    return { ...item, reviewCount, intervalDays, dueAt: addDays(today, intervalDays) };
  });
}

export function getDueReviewItems(queue, today = localDateKey(new Date())) {
  if (!Array.isArray(queue)) return [];
  return queue
    .filter(item => item && typeof item.dueAt === "string" && item.dueAt <= today)
    .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
    .slice(0, 30);
}

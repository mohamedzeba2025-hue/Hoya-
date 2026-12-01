import { englishLessons } from "./english-course.js";
import { spanishLessons } from "./spanish-course.js";
import { italianLessons } from "./italian-course.js";

// Les exercices reprennent les mini-exercices des cinq premières leçons.
// Les contenus, titres et réponses proviennent ainsi d'une seule source.
const courseLessons = {
  en: englishLessons,
  es: spanishLessons,
  it: italianLessons,
};

export const exercises = Object.fromEntries(
  Object.entries(courseLessons).map(([language, lessons]) => [
    language,
    lessons.slice(0, 5).map(lesson => ({
      question: lesson.quiz.q,
      options: lesson.quiz.options,
      correct: lesson.quiz.correct,
      explanation: lesson.quiz.explanation,
      lessonDay: lesson.day,
      lessonTitle: lesson.title,
    })),
  ])
);

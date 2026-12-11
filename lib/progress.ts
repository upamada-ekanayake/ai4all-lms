import { LESSON_COUNT, QUIZ_PASS_MARK, ALL_LESSONS } from "./content";
import type { Language, TrackProgress } from "./types";
import { hasVerifiedCompletion } from "./watch";

export { WATCH_THRESHOLD } from "./watch";
export const LESSON_WEIGHT = 80;

export function emptyTrack(userId: string, courseId: string, language: Language): TrackProgress {
  return {
    userId,
    courseId,
    language,
    lessons: {},
    quizPassed: false,
    bestScore: null,
    lastLessonId: null,
    lastActiveAt: new Date().toISOString(),
  };
}

export function completedLessonCount(track?: TrackProgress | null): number {
  if (!track) return 0;
  return ALL_LESSONS.filter((l) => hasVerifiedCompletion(track.lessons[l.id])).length;
}

/** Progress for one language track: 80% for lessons, 20% for a passed quiz. */
export function computeProgress(track?: TrackProgress | null): number {
  if (!track) return 0;
  const done = completedLessonCount(track);
  const lessonPart = (done / LESSON_COUNT) * LESSON_WEIGHT;
  const quizPart = track.quizPassed ? 100 - LESSON_WEIGHT : 0;
  return Math.min(100, Math.round(lessonPart + quizPart));
}

export function isTrackComplete(track?: TrackProgress | null): boolean {
  if (!track) return false;
  return completedLessonCount(track) === LESSON_COUNT && track.quizPassed;
}

export function isEligibleForCertificate(track?: TrackProgress | null): boolean {
  if (!track || !track.quizPassed) return false;
  // Eligibility is recomputed from verified completion records, never from a
  // client-supplied flag or a pending request alone.
  const verified = ALL_LESSONS.every((lesson) => hasVerifiedCompletion(track.lessons[lesson.id]));
  return verified && computeProgress(track) === 100;
}

export function scoreQuiz(
  questions: { id: string; correct: number }[],
  answers: Record<string, number>,
): { correct: number; total: number; score: number; passed: boolean; details: { id: string; correct: boolean }[] } {
  const details = questions.map((q) => ({ id: q.id, correct: answers[q.id] === q.correct }));
  const correct = details.filter((d) => d.correct).length;
  const total = questions.length;
  const score = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { correct, total, score, passed: score >= QUIZ_PASS_MARK, details };
}

export function trackLanguageProgress(
  tracks: TrackProgress[],
  userId: string,
  courseId: string,
): Record<Language, number> {
  const result: Record<Language, number> = { en: 0, si: 0, ta: 0 };
  for (const code of ["en", "si", "ta"] as Language[]) {
    const t = tracks.find((x) => x.userId === userId && x.courseId === courseId && x.language === code);
    result[code] = computeProgress(t);
  }
  return result;
}

import { QUIZ_TIME_LIMIT_SECONDS, QUIZ_QUESTIONS } from "./content";
import type { DB, QuizAttempt } from "./types";

const GRACE_SECONDS = 60;

export function attemptExpired(attempt: QuizAttempt) {
  const elapsed = (Date.now() - new Date(attempt.startedAt).getTime()) / 1000;
  return elapsed > QUIZ_TIME_LIMIT_SECONDS + GRACE_SECONDS;
}

/** An attempt is active if it is open, not submitted and still inside the timer window. */
export function activeAttempt(db: DB, userId: string): QuizAttempt | null {
  return (
    db.attempts.find((a) => a.userId === userId && a.active && !a.submittedAt && !attemptExpired(a)) ?? null
  );
}

export function closeStaleAttempts(db: DB, userId: string) {
  db.attempts.forEach((a) => {
    if (a.userId === userId && a.active && (attemptExpired(a) || a.submittedAt)) a.active = false;
  });
}

export function questionsForClient() {
  return QUIZ_QUESTIONS.map(({ id, topic, question, options }) => ({ id, topic, question, options }));
}

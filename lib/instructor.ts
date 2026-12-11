import type { DB, User } from "./types";
import { activeLanguage, trackFor } from "./queries";
import { computeProgress, completedLessonCount } from "./progress";

export function assignedBatches(db: DB, instructorId: string) {
  return db.batches.filter((b) => b.instructorId === instructorId);
}

export function assignedStudents(db: DB, instructorId: string): User[] {
  const batches = assignedBatches(db, instructorId).map((b) => b.id);
  return db.users.filter((u) => u.role === "student" && u.batchId && batches.includes(u.batchId));
}

export function instructorStudentsWithProgress(db: DB, instructorId: string) {
  return assignedStudents(db, instructorId).map((s) => {
    const lang = activeLanguage(db, s.id, s.language);
    const track = trackFor(db, s.id, lang);
    const attempt = db.attempts
      .filter((a) => a.userId === s.id && a.submittedAt)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
    return {
      student: s,
      progress: computeProgress(track),
      lessonsDone: completedLessonCount(track),
      quizScore: track?.bestScore ?? attempt?.score ?? null,
      quizPassed: Boolean(track?.quizPassed),
      warnings: attempt?.warnings ?? 0,
      certificates: db.certificates.filter((c) => c.userId === s.id).length,
      batch: db.batches.find((b) => b.id === s.batchId)?.name ?? "No batch",
    };
  });
}

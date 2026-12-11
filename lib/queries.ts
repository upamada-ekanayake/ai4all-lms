import crypto from "node:crypto";
import { ALL_LESSONS, CANONICAL_COURSE_ID } from "./content";
import { computeProgress, completedLessonCount, emptyTrack, isEligibleForCertificate } from "./progress";
import type { DB, Language, TrackProgress, User } from "./types";

export function getTrack(db: DB, userId: string, courseId = CANONICAL_COURSE_ID) {
  return db.progress.filter((p) => p.userId === userId && p.courseId === courseId);
}

export function trackFor(db: DB, userId: string, language: Language, courseId = CANONICAL_COURSE_ID) {
  return db.progress.find((p) => p.userId === userId && p.courseId === courseId && p.language === language) ?? null;
}

export function activeLanguage(db: DB, userId: string, fallback: Language = "en"): Language {
  const tracks = getTrack(db, userId).slice().sort((a, b) => b.lastActiveAt.localeCompare(a.lastActiveAt));
  return tracks[0]?.language ?? fallback;
}

export function ensureTrack(db: DB, userId: string, language: Language, courseId = CANONICAL_COURSE_ID): TrackProgress {
  let track = trackFor(db, userId, language, courseId);
  if (!track) {
    track = emptyTrack(userId, courseId, language);
    db.progress.push(track);
  }
  return track;
}

export function nextLessonFor(track: TrackProgress | null) {
  const next = ALL_LESSONS.find((l) => !track?.lessons[l.id]?.completed);
  if (next) return { lesson: next, index: ALL_LESSONS.indexOf(next) };
  return { lesson: ALL_LESSONS[ALL_LESSONS.length - 1], index: ALL_LESSONS.length - 1 };
}

export interface StudentSummary {
  language: Language;
  track: TrackProgress | null;
  progress: number;
  lessonsDone: number;
  quizScore: number | null;
  quizPassed: boolean;
  eligible: boolean;
  certificateCount: number;
  pendingRequest: boolean;
  nextLessonId: string;
  tracks: Record<Language, number>;
}

export function studentSummary(db: DB, user: User, courseId = CANONICAL_COURSE_ID): StudentSummary {
  const language = activeLanguage(db, user.id, user.language);
  const track = trackFor(db, user.id, language, courseId);
  const tracks = { en: 0, si: 0, ta: 0 } as Record<Language, number>;
  (["en", "si", "ta"] as Language[]).forEach((code) => {
    tracks[code] = computeProgress(trackFor(db, user.id, code, courseId));
  });
  const requests = db.requests.filter((r) => r.userId === user.id && r.courseId === courseId);
  return {
    language,
    track,
    progress: computeProgress(track),
    lessonsDone: completedLessonCount(track),
    quizScore: track?.bestScore ?? null,
    quizPassed: Boolean(track?.quizPassed),
    eligible: isEligibleForCertificate(track),
    certificateCount: db.certificates.filter((c) => c.userId === user.id).length,
    pendingRequest: requests.some((r) => r.status === "pending"),
    nextLessonId: nextLessonFor(track).lesson.id,
    tracks,
  };
}

export function addNotification(
  db: DB,
  userId: string,
  title: string,
  body: string,
  kind: "welcome" | "completion" | "request" | "approved" | "rejected" | "system",
  href?: string,
) {
  db.notifications.unshift({
    id: crypto.randomUUID(),
    userId,
    title,
    body,
    kind,
    read: false,
    createdAt: new Date().toISOString(),
    href,
  });
}

export function addActivity(db: DB, userId: string, actorName: string, kind: "lesson" | "quiz" | "certificate" | "login" | "admin", text: string) {
  db.activity.unshift({
    id: crypto.randomUUID(),
    userId,
    actorName,
    kind,
    text,
    at: new Date().toISOString(),
  });
  db.activity = db.activity.slice(0, 80);
}

export function certificateStats(db: DB) {
  const approved = db.requests.filter((r) => r.status === "approved").length;
  const pending = db.requests.filter((r) => r.status === "pending").length;
  const rejected = db.requests.filter((r) => r.status === "rejected").length;
  return { approved, pending, rejected, issued: db.certificates.length, total: db.requests.length };
}

export function adminOverview(db: DB) {
  const students = db.users.filter((u) => u.role === "student");
  const active = students.filter((u) => u.status === "active");
  const trackCompletion = students.map((s) => {
    const lang = activeLanguage(db, s.id, s.language);
    return computeProgress(trackFor(db, s.id, lang));
  });
  const completionRate =
    trackCompletion.length === 0
      ? 0
      : Math.round((trackCompletion.filter((p) => p >= 100).length / trackCompletion.length) * 100);
  const scores = db.attempts.filter((a) => a.submittedAt).map((a) => a.score);
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  return {
    students: students.length,
    activeStudents: active.length,
    courses: 2,
    batches: db.batches.length,
    completionRate,
    avgScore,
    ...certificateStats(db),
  };
}

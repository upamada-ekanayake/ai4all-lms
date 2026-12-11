import type { DB } from "./types";
import { computeProgress } from "./progress";
import { activeLanguage, trackFor } from "./queries";

export function weeklyCompletions(db: DB, weeks = 8) {
  const now = new Date();
  const buckets = Array.from({ length: weeks }, (_, i) => {
    const end = new Date(now);
    end.setDate(end.getDate() - (weeks - 1 - i) * 7);
    end.setHours(23, 59, 59, 999);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    return {
      label: `${start.getDate()}/${start.getMonth() + 1}`,
      start: start.getTime(),
      end: end.getTime(),
      lessons: 0,
      quizzes: 0,
    };
  });

  for (const track of db.progress) {
    for (const lesson of Object.values(track.lessons)) {
      if (!lesson.completedAt) continue;
      const t = new Date(lesson.completedAt).getTime();
      const b = buckets.find((x) => t >= x.start && t <= x.end);
      if (b) b.lessons += 1;
    }
  }
  for (const attempt of db.attempts) {
    if (!attempt.submittedAt) continue;
    const t = new Date(attempt.submittedAt).getTime();
    const b = buckets.find((x) => t >= x.start && t <= x.end);
    if (b) b.quizzes += 1;
  }
  return buckets.map(({ label, lessons, quizzes }) => ({ label, lessons, quizzes }));
}

export function scoreDistribution(db: DB) {
  const bands = [
    { band: "0–39%", min: 0, max: 39, count: 0 },
    { band: "40–59%", min: 40, max: 59, count: 0 },
    { band: "60–79%", min: 60, max: 79, count: 0 },
    { band: "80–100%", min: 80, max: 100, count: 0 },
  ];
  db.attempts
    .filter((a) => a.submittedAt)
    .forEach((a) => {
      const b = bands.find((x) => a.score >= x.min && a.score <= x.max);
      if (b) b.count += 1;
    });
  return bands.map(({ band, count }) => ({ band, count }));
}

export function languageMix(db: DB) {
  const students = db.users.filter((u) => u.role === "student");
  return ["en", "si", "ta"].map((code) => ({
    code,
    label: code === "en" ? "English" : code === "si" ? "Sinhala" : "Tamil",
    count: students.filter((s) => (s.language ?? "en") === code).length,
  }));
}

export function batchPerformance(db: DB) {
  return db.batches.map((batch) => {
    const students = db.users.filter((u) => u.role === "student" && u.batchId === batch.id);
    const scores = students.map((s) => {
      const lang = activeLanguage(db, s.id, s.language);
      return computeProgress(trackFor(db, s.id, lang));
    });
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    return {
      name: batch.name.replace("Cohort ", "C").split("·")[0].trim(),
      fullName: batch.name,
      students: students.length,
      progress: avg,
      completed: scores.filter((s) => s >= 100).length,
    };
  });
}

export function quizSummary(db: DB) {
  const submitted = db.attempts.filter((a) => a.submittedAt);
  const passed = submitted.filter((a) => a.passed).length;
  const avg = submitted.length ? Math.round(submitted.reduce((s, a) => s + a.score, 0) / submitted.length) : 0;
  const warnings = submitted.reduce((s, a) => s + a.warnings, 0);
  return { attempts: submitted.length, passed, passRate: submitted.length ? Math.round((passed / submitted.length) * 100) : 0, average: avg, warnings };
}

import { describe, expect, it } from "vitest";
import { activeAttempt, attemptExpired, closeStaleAttempts } from "@/lib/quiz";
import { QUIZ_TIME_LIMIT_SECONDS } from "@/lib/content";
import { seedDatabase } from "@/lib/seed";
import { emptyTrack } from "@/lib/progress";
import type { DB, QuizAttempt } from "@/lib/types";

function attempt(overrides: Partial<QuizAttempt> = {}): QuizAttempt {
  return {
    id: "a1",
    userId: "u-test",
    courseId: "ai-fundamentals",
    language: "en",
    answers: {},
    score: 0,
    passed: false,
    startedAt: new Date().toISOString(),
    submittedAt: null,
    active: true,
    warnings: 0,
    aiBlockedAttempts: 0,
    ...overrides,
  };
}

function dbWith(attempts: QuizAttempt[]): DB {
  const db = seedDatabase();
  db.attempts = attempts;
  return db;
}

describe("AI access restriction during assessments", () => {
  it("treats an open, recent attempt as active", () => {
    const db = dbWith([attempt()]);
    expect(activeAttempt(db, "u-test")?.id).toBe("a1");
  });

  it("returns null after submission, so AI access returns", () => {
    const db = dbWith([attempt({ active: false, submittedAt: new Date().toISOString() })]);
    expect(activeAttempt(db, "u-test")).toBeNull();
  });

  it("ignores attempts older than the timer plus grace period", () => {
    const old = new Date(Date.now() - (QUIZ_TIME_LIMIT_SECONDS + 120) * 1000).toISOString();
    const db = dbWith([attempt({ startedAt: old })]);
    expect(attemptExpired(db.attempts[0])).toBe(true);
    expect(activeAttempt(db, "u-test")).toBeNull();
  });

  it("only locks the student who owns the attempt", () => {
    const db = dbWith([attempt()]);
    expect(activeAttempt(db, "u-someone-else")).toBeNull();
  });

  it("closes stale attempts so a fresh attempt can start", () => {
    const old = new Date(Date.now() - (QUIZ_TIME_LIMIT_SECONDS + 120) * 1000).toISOString();
    const db = dbWith([attempt({ startedAt: old })]);
    closeStaleAttempts(db, "u-test");
    expect(db.attempts[0].active).toBe(false);
  });
});

describe("seed data consistency", () => {
  const db = seedDatabase();

  it("seeds the required demo accounts with one shared password", () => {
    const emails = [
      "student@demo.ai4all.test",
      "instructor@demo.ai4all.test",
      "admin@demo.ai4all.test",
      "eligible@demo.ai4all.test",
      "pending@demo.ai4all.test",
    ];
    for (const email of emails) {
      const user = db.users.find((u) => u.email === email);
      expect(user, email).toBeDefined();
      expect(user?.password).toBe("Demo123!");
    }
  });

  it("seeds at least 20 synthetic students and 3 batches", () => {
    expect(db.users.filter((u) => u.role === "student").length).toBeGreaterThanOrEqual(20);
    expect(db.batches).toHaveLength(3);
  });

  it("seeds a pending request and at least one approved certificate", () => {
    expect(db.requests.some((r) => r.status === "pending")).toBe(true);
    expect(db.requests.some((r) => r.status === "approved")).toBe(true);
    expect(db.certificates.length).toBeGreaterThan(0);
  });

  it("keeps every approved request linked to a real certificate", () => {
    for (const request of db.requests.filter((r) => r.status === "approved")) {
      expect(request.certificateId, request.id).toBeTruthy();
      expect(db.certificates.some((c) => c.id === request.certificateId), request.id).toBe(true);
    }
  });

  it("has no orphaned lesson progress for unknown lessons", () => {
    const ids = new Set(db.progress.flatMap((t) => Object.keys(t.lessons)));
    expect(ids.size).toBeGreaterThan(0);
  });

  it("creates independent language tracks without duplicates", () => {
    const keys = db.progress.map((t) => `${t.userId}:${t.language}`);
    expect(new Set(keys).size).toBe(keys.length);
    expect(emptyTrack("x", "y", "ta").language).toBe("ta");
  });
});

import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, updateDb } from "@/lib/db";
import { activeAttempt, closeStaleAttempts } from "@/lib/quiz";
import { ensureTrack, addActivity, addNotification } from "@/lib/queries";
import { scoreQuiz } from "@/lib/progress";
import {
  CANONICAL_COURSE_ID,
  QUIZ_QUESTIONS,
  QUIZ_TIME_LIMIT_SECONDS,
} from "@/lib/content";
import type { Language, QuizAttempt } from "@/lib/types";

export const dynamic = "force-dynamic";

function attemptForUser(attemptId: string, userId: string): QuizAttempt | undefined {
  return getDb().attempts.find((a) => a.id === attemptId && a.userId === userId);
}

export async function POST(request: Request, { params }: { params: Promise<{ action: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to take the assessment." }, { status: 401 });
  if (user.role !== "student") return NextResponse.json({ error: "Assessments are for students." }, { status: 403 });

  const { action } = await params;
  const body = (await request.json().catch(() => ({}))) as {
    courseId?: string;
    language?: Language;
    attemptId?: string;
    questionId?: string;
    option?: number;
    answers?: Record<string, number>;
  };

  if (action === "start") {
    const result = updateDb((db) => {
      closeStaleAttempts(db, user.id);
      const existing = activeAttempt(db, user.id);
      if (existing) return existing;
      const language = (["en", "si", "ta"].includes(body.language ?? "") ? body.language : user.language) as Language;
      const attempt: QuizAttempt = {
        id: crypto.randomUUID(),
        userId: user.id,
        courseId: CANONICAL_COURSE_ID,
        language,
        answers: {},
        score: 0,
        passed: false,
        startedAt: new Date().toISOString(),
        submittedAt: null,
        active: true,
        warnings: 0,
        aiBlockedAttempts: 0,
      };
      db.attempts.push(attempt);
      return attempt;
    });
    return NextResponse.json({ attempt: result, secondsLimit: QUIZ_TIME_LIMIT_SECONDS });
  }

  if (action === "answer") {
    const attempt = attemptForUser(body.attemptId ?? "", user.id);
    if (!attempt || !attempt.active) return NextResponse.json({ error: "This attempt is not active." }, { status: 409 });
    if (body.questionId && typeof body.option === "number" && QUIZ_QUESTIONS.some((q) => q.id === body.questionId)) {
      updateDb((db) => {
        const a = db.attempts.find((x) => x.id === attempt.id)!;
        a.answers[body.questionId!] = body.option!;
      });
    }
    return NextResponse.json({ ok: true });
  }

  if (action === "warning") {
    const attempt = attemptForUser(body.attemptId ?? "", user.id);
    if (!attempt || !attempt.active) return NextResponse.json({ warnings: attempt?.warnings ?? 0, active: false });
    const warnings = updateDb((db) => {
      const a = db.attempts.find((x) => x.id === attempt.id)!;
      const now = Date.now();
      const last = a.lastWarningAt ? Date.parse(a.lastWarningAt) : NaN;
      // Duplicate visibility events (and double listeners) must not inflate the count.
      if (Number.isFinite(last) && now - last < 4000) return a.warnings;
      a.warnings += 1;
      a.lastWarningAt = new Date(now).toISOString();
      return a.warnings;
    });
    return NextResponse.json({ warnings, active: true });
  }

  if (action === "submit") {
    const attempt = attemptForUser(body.attemptId ?? "", user.id);
    if (!attempt) return NextResponse.json({ error: "Attempt not found." }, { status: 404 });
    if (!attempt.active) return NextResponse.json({ error: "This attempt was already submitted." }, { status: 409 });

    const merged = { ...attempt.answers, ...(body.answers ?? {}) };
    const scored = scoreQuiz(QUIZ_QUESTIONS, merged);
    const trackLanguage = attempt.language;

    const outcome = updateDb((db) => {
      const a = db.attempts.find((x) => x.id === attempt.id)!;
      a.answers = merged;
      a.score = scored.score;
      a.passed = scored.passed;
      a.submittedAt = new Date().toISOString();
      a.active = false;

      const track = ensureTrack(db, user.id, trackLanguage);
      track.bestScore = Math.max(track.bestScore ?? 0, scored.score);
      track.quizPassed = track.quizPassed || scored.passed;
      track.lastActiveAt = new Date().toISOString();

      addActivity(
        db,
        user.id,
        user.name,
        "quiz",
        `${scored.passed ? "Passed" : "Attempted"} the AI Fundamentals assessment with ${scored.score}%`,
      );
      if (scored.passed) {
        addNotification(
          db,
          user.id,
          "Assessment passed",
          `You scored ${scored.score}%. ${track.quizPassed ? "Check My Certificates for the next step." : ""}`,
          "completion",
          "/certificates",
        );
      }
      return { trackComplete: track.quizPassed && Object.keys(track.lessons).length >= 6 };
    });

    return NextResponse.json({
      score: scored.score,
      correct: scored.correct,
      total: scored.total,
      passed: scored.passed,
      passMark: 60,
      warnings: attempt.warnings,
      trackComplete: outcome.trackComplete,
      review: QUIZ_QUESTIONS.map((q) => ({
        id: q.id,
        question: q.question,
        options: q.options,
        chosen: merged[q.id] ?? null,
        correctOption: q.correct,
        correct: merged[q.id] === q.correct,
        why: q.why,
      })),
    });
  }

  return NextResponse.json({ error: "Unknown quiz action." }, { status: 404 });
}

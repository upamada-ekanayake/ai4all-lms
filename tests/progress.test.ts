import { describe, expect, it } from "vitest";
import {
  computeProgress,
  isEligibleForCertificate,
  isTrackComplete,
  scoreQuiz,
  trackLanguageProgress,
  WATCH_THRESHOLD,
  emptyTrack,
} from "@/lib/progress";
import { ALL_LESSONS, COURSE_MODULES, QUIZ_QUESTIONS } from "@/lib/content";
import type { Language, TrackProgress } from "@/lib/types";

function trackWith(completed: number, quizPassed = false, language: Language = "en"): TrackProgress {
  const track = emptyTrack("u-test", "ai-fundamentals", language);
  ALL_LESSONS.slice(0, completed).forEach((lesson) => {
    track.lessons[lesson.id] = { watched: 100, completed: true, completedAt: new Date().toISOString() };
  });
  track.quizPassed = quizPassed;
  track.bestScore = quizPassed ? 80 : null;
  return track;
}

describe("course progress", () => {
  it("starts at 0% with no track", () => {
    expect(computeProgress(null)).toBe(0);
  });

  it("weights six lessons at 80% and the quiz at 20%", () => {
    expect(computeProgress(trackWith(3))).toBe(40);
    expect(computeProgress(trackWith(6))).toBe(80);
    expect(computeProgress(trackWith(6, true))).toBe(100);
    expect(computeProgress(trackWith(3, true))).toBe(60);
  });

  it("is only complete when every lesson and the quiz are done", () => {
    expect(isTrackComplete(trackWith(5, true))).toBe(false);
    expect(isTrackComplete(trackWith(6, false))).toBe(false);
    expect(isTrackComplete(trackWith(6, true))).toBe(true);
  });

  it("grants certificate eligibility only at a complete 100% track", () => {
    expect(isEligibleForCertificate(trackWith(5, true))).toBe(false);
    expect(isEligibleForCertificate(trackWith(6, false))).toBe(false);
    expect(isEligibleForCertificate(trackWith(6, true))).toBe(true);
    expect(computeProgress(trackWith(6, true))).toBe(100);
  });

  it("keeps progress separate per language track", () => {
    const tracks = [trackWith(6, true, "en"), trackWith(2, false, "si")];
    const byLanguage = trackLanguageProgress(tracks, "u-test", "ai-fundamentals");
    expect(byLanguage.en).toBe(100);
    expect(byLanguage.si).toBe(27);
    expect(byLanguage.ta).toBe(0);
    expect(isEligibleForCertificate(tracks[0])).toBe(true);
    expect(isEligibleForCertificate(tracks[1])).toBe(false);
  });

  it("uses a 90% watch threshold", () => {
    expect(WATCH_THRESHOLD).toBe(90);
  });
});

describe("quiz scoring", () => {
  const answersFor = (correctCount: number) => {
    const answers: Record<string, number> = {};
    QUIZ_QUESTIONS.forEach((q, i) => {
      answers[q.id] = i < correctCount ? q.correct : (q.correct + 1) % q.options.length;
    });
    return answers;
  };

  it("awards 100% for all correct answers", () => {
    const result = scoreQuiz(QUIZ_QUESTIONS, answersFor(5));
    expect(result.score).toBe(100);
    expect(result.passed).toBe(true);
    expect(result.correct).toBe(5);
  });

  it("passes exactly at the 60% mark", () => {
    const result = scoreQuiz(QUIZ_QUESTIONS, answersFor(3));
    expect(result.score).toBe(60);
    expect(result.passed).toBe(true);
  });

  it("fails below the pass mark", () => {
    const result = scoreQuiz(QUIZ_QUESTIONS, answersFor(2));
    expect(result.score).toBe(40);
    expect(result.passed).toBe(false);
  });

  it("counts unanswered questions as incorrect", () => {
    const result = scoreQuiz(QUIZ_QUESTIONS, { q1: QUIZ_QUESTIONS[0].correct });
    expect(result.correct).toBe(1);
    expect(result.score).toBe(20);
    expect(result.passed).toBe(false);
  });
});

describe("course content integrity", () => {
  it("has three modules and six lessons", () => {
    expect(COURSE_MODULES).toHaveLength(3);
    expect(ALL_LESSONS).toHaveLength(6);
  });

  it("provides meaningful copy in all three languages", () => {
    for (const lesson of ALL_LESSONS) {
      for (const code of ["en", "si", "ta"] as Language[]) {
        const copy = lesson.copy[code];
        expect(copy.title.trim().length, `${lesson.id}-${code} title`).toBeGreaterThan(4);
        expect(copy.description.trim().length, `${lesson.id}-${code} description`).toBeGreaterThan(20);
        expect(copy.notes.length).toBeGreaterThanOrEqual(2);
        expect(copy.objectives.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("has a valid five-question quiz", () => {
    expect(QUIZ_QUESTIONS).toHaveLength(5);
    for (const q of QUIZ_QUESTIONS) {
      expect(q.options).toHaveLength(4);
      expect(q.correct).toBeGreaterThanOrEqual(0);
      expect(q.correct).toBeLessThan(q.options.length);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });
});

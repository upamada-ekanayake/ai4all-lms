import { describe, expect, it } from "vitest";
import {
  coveragePercent,
  hasVerifiedCompletion,
  mergeIntervals,
  migrateCoverage,
  validateWatchReport,
  WATCH_THRESHOLD,
} from "@/lib/watch";
import { isEligibleForCertificate } from "@/lib/progress";
import { emptyTrack } from "@/lib/progress";
import { ALL_LESSONS } from "@/lib/content";
import type { LessonProgress, TrackProgress } from "@/lib/types";

function entry(partial: Partial<LessonProgress>): LessonProgress {
  return { watched: 0, completed: false, ...partial };
}

const DURATION = 72;

describe("playback coverage", () => {
  it("merges overlapping and touching intervals", () => {
    expect(mergeIntervals([[10, 20], [0, 12], [18, 30], [50, 60]])).toEqual([
      [0, 30],
      [50, 60],
    ]);
  });

  it("does not double-count repeated playback", () => {
    expect(coveragePercent([[0, 30], [10, 30], [0, 30]])).toBe(30);
  });

  it("combines separate non-overlapping segments", () => {
    expect(coveragePercent([[0, 20], [40, 55], [80, 90]])).toBe(45);
  });

  it("treats pre-interval records as legacy coverage", () => {
    expect(migrateCoverage(entry({ watched: 42 })).coverage).toEqual([[0, 42]]);
    expect(hasVerifiedCompletion(entry({ watched: 89, completed: true }))).toBe(false);
    expect(hasVerifiedCompletion(entry({ watched: 90, completed: true }))).toBe(true);
  });

  it("keeps the 90% completion threshold", () => {
    expect(WATCH_THRESHOLD).toBe(90);
  });
});

describe("server-side watch report validation", () => {
  it("rejects an immediate jump to the end", () => {
    const result = validateWatchReport(undefined, {
      duration: DURATION,
      playedSeconds: 1,
      segments: [[0, 100]],
    });
    expect(result.ok).toBe(false);
  });

  it("accepts a plausible incremental report", () => {
    const result = validateWatchReport(undefined, {
      duration: DURATION,
      playedSeconds: 20,
      segments: [[0, 27.8]],
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.watched).toBe(28);
  });

  it("accepts a short incremental report within the elapsed time", () => {
    const now = Date.now();
    const result = validateWatchReport(
      entry({ watched: 50, completed: false, coverage: [[0, 50]], lastProgressAt: new Date(now - 4000).toISOString() }),
      { duration: DURATION, playedSeconds: 4, segments: [[50, 55.5]] },
      now,
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.watched).toBe(56);
  });

  it("rejects a report that claims more playback than the wall-clock gap allows", () => {
    const now = Date.now();
    const result = validateWatchReport(
      entry({ watched: 20, coverage: [[0, 20]], lastProgressAt: new Date(now - 2000).toISOString() }),
      { duration: DURATION, playedSeconds: 20, segments: [[20, 47]] },
      now,
    );
    expect(result.ok).toBe(false);
  });

  it("rejects malformed segments and impossible durations", () => {
    expect(validateWatchReport(undefined, { duration: 5, playedSeconds: 4, segments: [[0, 10]] }).ok).toBe(false);
    expect(validateWatchReport(undefined, { duration: DURATION, playedSeconds: 4, segments: [[50, 40]] }).ok).toBe(false);
    expect(validateWatchReport(undefined, { duration: DURATION, playedSeconds: 4, segments: [] }).ok).toBe(false);
  });

  it("does not complete on 89% but completes at 90%", () => {
    const at89 = entry({ watched: 89, completed: false, coverage: [[0, 89]] });
    const at90 = entry({ watched: 90, completed: true, coverage: [[0, 90]] });
    expect(hasVerifiedCompletion(at89)).toBe(false);
    expect(hasVerifiedCompletion(at90)).toBe(true);
  });
});

describe("certificate eligibility from verified records", () => {
  function trackWithCoverage(coverage: number[], completed: boolean): TrackProgress {
    const track = emptyTrack("u-test", "ai-fundamentals", "en");
    track.quizPassed = true;
    track.bestScore = 80;
    ALL_LESSONS.forEach((lesson) => {
      track.lessons[lesson.id] = {
        watched: Math.round(coverage.reduce((s, c) => s + c, 0)),
        completed,
        coverage: [[0, coverage[0]]],
      };
    });
    return track;
  }

  it("rejects forged completion flags without coverage", () => {
    expect(isEligibleForCertificate(trackWithCoverage([20], true))).toBe(false);
  });

  it("accepts a fully verified and passed track", () => {
    expect(isEligibleForCertificate(trackWithCoverage([100], true))).toBe(true);
  });
});

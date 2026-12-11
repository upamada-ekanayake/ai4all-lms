import type { CoverageInterval, LessonProgress } from "./types";

/** A lesson needs 90% verified, unique playback coverage. */
export const WATCH_THRESHOLD = 90;

/** One report may not claim more than this many seconds of playback. */
export const MAX_PLAYED_PER_REPORT = 20;
/** Tolerance for timer drift, rounding and short gaps between reports. */
export const COVERAGE_TOLERANCE = 2;
/** Reports closer together than this are treated as duplicates. */
export const MIN_REPORT_GAP_SECONDS = 1;

export function mergeIntervals(input: CoverageInterval[]): CoverageInterval[] {
  const cleaned = input
    .map(([start, end]): CoverageInterval => [Math.max(0, Math.min(100, start)), Math.max(0, Math.min(100, end))])
    .filter(([start, end]) => Number.isFinite(start) && Number.isFinite(end) && end - start > 0.01)
    .sort((a, b) => a[0] - b[0]);

  const merged: CoverageInterval[] = [];
  for (const [start, end] of cleaned) {
    const last = merged[merged.length - 1];
    if (!last || start > last[1] + 0.05) {
      merged.push([start, end]);
    } else {
      last[1] = Math.max(last[1], end);
    }
  }
  return merged;
}

export function coveragePercent(intervals: CoverageInterval[] | undefined): number {
  if (!intervals || intervals.length === 0) return 0;
  const total = mergeIntervals(intervals).reduce((sum, [start, end]) => sum + (end - start), 0);
  return Math.max(0, Math.min(100, Math.round(total)));
}

/** Coverage reported by older records without intervals is treated as legacy coverage. */
export function verifiedCoverage(entry: LessonProgress | undefined): number {
  if (!entry) return 0;
  if (entry.coverage && entry.coverage.length > 0) return coveragePercent(entry.coverage);
  return Math.max(0, Math.min(100, Math.round(entry.watched || 0)));
}

export function hasVerifiedCompletion(entry: LessonProgress | undefined): boolean {
  return Boolean(entry?.completed) && verifiedCoverage(entry) >= WATCH_THRESHOLD;
}

/** Add coverage to records created before interval tracking was introduced. */
export function migrateCoverage(entry: LessonProgress): LessonProgress {
  if (entry.coverage && entry.coverage.length > 0) return entry;
  const watched = Math.max(0, Math.min(100, Math.round(entry.watched || 0)));
  return { ...entry, coverage: watched > 0 ? [[0, watched]] : [] };
}

export interface WatchReport {
  duration: number;
  playedSeconds: number;
  segments: CoverageInterval[];
}

export type WatchValidation =
  | { ok: true; coverage: CoverageInterval[]; watched: number }
  | { ok: false; error: string };

function finite(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : NaN;
}

/**
 * Validate a short playback report. The client may only add coverage roughly
 * equal to the playback time it reports, at a plausible wall-clock rate.
 * This does not prove attention, but it blocks jump-to-end and bulk forgery.
 */
export function validateWatchReport(
  entry: LessonProgress | undefined,
  report: WatchReport,
  now = Date.now(),
): WatchValidation {
  const existing = mergeIntervals(entry?.coverage ?? []);
  const alreadyWatched = entry ? verifiedCoverage(entry) : 0;
  const duration = finite(report.duration);
  const playedSeconds = finite(report.playedSeconds);
  const segments = Array.isArray(report.segments) ? report.segments : [];

  if (!(duration >= 10 && duration <= 1200)) {
    return { ok: false, error: "This video has an unsupported duration." };
  }
  if (!(playedSeconds > 0 && playedSeconds <= MAX_PLAYED_PER_REPORT)) {
    return { ok: false, error: "Playback time is missing or too large for one report." };
  }
  if (segments.length < 1 || segments.length > 6) {
    return { ok: false, error: "A progress report must contain one to six played segments." };
  }

  const cleanSegments: CoverageInterval[] = [];
  for (const pair of segments) {
    if (!Array.isArray(pair) || pair.length !== 2) {
      return { ok: false, error: "A playback segment is malformed." };
    }
    const start = finite(pair[0]);
    const end = finite(pair[1]);
    if (!(start >= 0 && end <= 100 && end > start)) {
      return { ok: false, error: "A playback segment is outside the video." };
    }
    cleanSegments.push([start, end]);
  }

  const reportedSpan = cleanSegments.reduce((sum, [start, end]) => sum + (end - start), 0);
  const maxSpan = (playedSeconds / duration) * 100 + COVERAGE_TOLERANCE;
  if (reportedSpan > maxSpan) {
    return { ok: false, error: "Playback coverage does not match the reported playback time." };
  }

  const merged = mergeIntervals([...existing, ...cleanSegments]);
  const gained = coveragePercent(merged) - alreadyWatched;
  if (gained > maxSpan) {
    return { ok: false, error: "This coverage jump is not plausible. Keep playing the video normally." };
  }

  if (entry?.lastProgressAt) {
    const last = Date.parse(entry.lastProgressAt);
    const wallSeconds = Number.isFinite(last) ? (now - last) / 1000 : Infinity;
    if (wallSeconds >= 0 && wallSeconds < MIN_REPORT_GAP_SECONDS) {
      return { ok: false, error: "Progress reports are arriving too quickly." };
    }
    if (Number.isFinite(wallSeconds) && playedSeconds > wallSeconds * 1.5 + 3) {
      return { ok: false, error: "Playback time is not plausible for the elapsed time." };
    }
  }

  return { ok: true, coverage: merged, watched: coveragePercent(merged) };
}

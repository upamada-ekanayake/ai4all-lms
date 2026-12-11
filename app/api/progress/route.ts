import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { updateDb } from "@/lib/db";
import { ensureTrack, addActivity, addNotification } from "@/lib/queries";
import { computeProgress, isTrackComplete } from "@/lib/progress";
import { validateWatchReport, migrateCoverage, WATCH_THRESHOLD } from "@/lib/watch";
import { ALL_LESSONS, CANONICAL_COURSE_ID, lessonById } from "@/lib/content";
import type { CoverageInterval, Language, LessonProgress } from "@/lib/types";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (user.role !== "student") return NextResponse.json({ error: "Only students have learning progress" }, { status: 403 });

  const body = (await request.json().catch(() => ({}))) as {
    language?: Language;
    lessonId?: string;
    duration?: number;
    playedSeconds?: number;
    segments?: CoverageInterval[];
  };
  const language = (["en", "si", "ta"].includes(body.language ?? "") ? body.language : user.language) as Language;
  const lesson = lessonById(body.lessonId ?? "");
  if (!lesson) return NextResponse.json({ error: "Unknown lesson" }, { status: 400 });

  const now = Date.now();
  const outcome = updateDb((db) => {
    const track = ensureTrack(db, user.id, language, CANONICAL_COURSE_ID);
    const current: LessonProgress = migrateCoverage(
      track.lessons[lesson.id] ?? { watched: 0, completed: false, coverage: [] },
    );
    const validation = validateWatchReport(
      current,
      {
        duration: Number(body.duration),
        playedSeconds: Number(body.playedSeconds),
        segments: Array.isArray(body.segments) ? body.segments : [],
      },
      now,
    );

    if (!validation.ok) {
      return { rejected: validation.error } as const;
    }

    const wasComplete = current.completed;
    const entry: LessonProgress = {
      ...current,
      watched: validation.watched,
      coverage: validation.coverage,
      lastProgressAt: new Date(now).toISOString(),
      // Completion follows verified coverage only. It never trusts a flag or position.
      completed: validation.watched >= WATCH_THRESHOLD,
    };
    if (entry.completed && !entry.completedAt) entry.completedAt = new Date(now).toISOString();
    if (!entry.completed) delete entry.completedAt;
    track.lessons[lesson.id] = entry;
    track.lastLessonId = lesson.id;
    track.lastActiveAt = new Date(now).toISOString();

    const languageName = language === "si" ? "Sinhala" : language === "ta" ? "Tamil" : "English";
    if (entry.completed && !wasComplete) {
      addActivity(db, user.id, user.name, "lesson", `Completed “${lesson.copy[language].title}” in ${languageName}`);
      if (isTrackComplete(track) && track.quizPassed) {
        addNotification(
          db,
          user.id,
          "Course completed",
          `You finished ${languageName}. Open My Certificates to request your certificate.`,
          "completion",
          "/certificates",
        );
      }
    }

    return {
      completed: entry.completed,
      watched: entry.watched,
      progress: computeProgress(track),
      lessonsDone: ALL_LESSONS.filter((l) => track.lessons[l.id]?.completed).length,
    };
  });

  if ("rejected" in outcome) {
    return NextResponse.json({ error: outcome.rejected, code: "IMPLAUSIBLE_PROGRESS" }, { status: 422 });
  }
  return NextResponse.json(outcome);
}

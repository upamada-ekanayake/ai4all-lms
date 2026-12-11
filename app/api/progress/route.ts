import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { updateDb } from "@/lib/db";
import { ensureTrack, addActivity, addNotification } from "@/lib/queries";
import { WATCH_THRESHOLD, computeProgress, isTrackComplete } from "@/lib/progress";
import { ALL_LESSONS, CANONICAL_COURSE_ID, lessonById } from "@/lib/content";
import type { Language } from "@/lib/types";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (user.role !== "student") return NextResponse.json({ error: "Only students have learning progress" }, { status: 403 });

  const body = (await request.json().catch(() => ({}))) as {
    language?: Language;
    lessonId?: string;
    watched?: number;
    markComplete?: boolean;
  };
  const language = (["en", "si", "ta"].includes(body.language ?? "") ? body.language : user.language) as Language;
  const lesson = lessonById(body.lessonId ?? "");
  if (!lesson) return NextResponse.json({ error: "Unknown lesson" }, { status: 400 });

  const watched = Math.max(0, Math.min(100, Math.round(Number(body.watched) || 0)));

  const result = updateDb((db) => {
    const track = ensureTrack(db, user.id, language, CANONICAL_COURSE_ID);
    const entry = track.lessons[lesson.id] ?? { watched: 0, completed: false };
    const wasComplete = entry.completed;
    entry.watched = Math.max(entry.watched, watched);
    if ((watched >= WATCH_THRESHOLD || body.markComplete === true) && !entry.completed) {
      entry.completed = true;
      entry.completedAt = new Date().toISOString();
    }
    track.lessons[lesson.id] = entry;
    track.lastLessonId = lesson.id;
    track.lastActiveAt = new Date().toISOString();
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

  return NextResponse.json(result);
}

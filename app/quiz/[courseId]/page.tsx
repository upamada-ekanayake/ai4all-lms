import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui";
import { QuizRunner } from "@/components/quiz-runner";
import { requireUser } from "@/lib/server";
import { getDb } from "@/lib/db";
import { activeAttempt } from "@/lib/quiz";
import { trackFor, activeLanguage } from "@/lib/queries";
import { QUIZ_QUESTIONS, QUIZ_PASS_MARK, QUIZ_TIME_LIMIT_SECONDS, canonicalCourse } from "@/lib/content";
import { questionsForClient } from "@/lib/quiz";

export const dynamic = "force-dynamic";

export default async function QuizPage() {
  const user = await requireUser(["student"]);
  const db = getDb();
  const course = canonicalCourse();
  const lang = activeLanguage(db, user.id, user.language);
  const track = trackFor(db, user.id, lang);
  const active = activeAttempt(db, user.id);
  const attempts = db.attempts
    .filter((a) => a.userId === user.id && a.submittedAt)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));

  const initialAttempt = active
    ? { id: active.id, startedAt: active.startedAt, answers: active.answers, warnings: active.warnings }
    : null;

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-white/10 bg-navy-950">
        <div className="mx-auto flex h-16 max-w-[1100px] items-center gap-4 px-4 md:px-6">
          <Link href={`/learn/${course.canonicalId}`} className="flex items-center gap-2 text-white/70 hover:text-white">
            <ArrowLeft className="h-4 w-4" />
            <span className="text-[12px] font-medium">Back to course</span>
          </Link>
          <div className="h-5 w-px bg-white/15" />
          <div className="flex items-center gap-2">
            <Logo dark compact />
            <span className="text-[13px] font-medium text-white">AI Fundamentals assessment</span>
          </div>
          <div className="ml-auto hidden items-center gap-1.5 text-[11px] text-white/45 sm:flex">
            <ShieldCheck className="h-3.5 w-3.5" /> Monitored demonstration
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-4 py-8 md:px-6">
        <QuizRunner
          courseTitle={course.title}
          lessonBackHref={`/learn/${course.canonicalId}?lang=${lang}`}
          questions={questionsForClient()}
          passMark={QUIZ_PASS_MARK}
          timeLimit={QUIZ_TIME_LIMIT_SECONDS}
          language={lang}
          initialAttempt={initialAttempt}
          bestScore={track?.bestScore ?? null}
          quizPassed={Boolean(track?.quizPassed)}
          previousAttempts={attempts.length}
          lastWarnings={attempts[0]?.warnings ?? 0}
        />
      </main>
    </div>
  );
}

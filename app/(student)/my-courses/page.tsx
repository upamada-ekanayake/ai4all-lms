import Link from "next/link";
import { ArrowRight, Award, BookOpen, CheckCircle2, ClipboardCheck, Languages, PlayCircle } from "lucide-react";
import { Badge, Card, DemoTag, LinkButton, Progress } from "@/components/ui";
import { CourseArt } from "@/components/course-art";
import { getDb } from "@/lib/db";
import { requireUser, formatDate } from "@/lib/server";
import { COURSES, COURSE_MODULES, ALL_LESSONS, LANGUAGES, lessonById } from "@/lib/content";
import { studentSummary } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function MyCoursesPage() {
  const user = await requireUser(["student"]);
  const db = getDb();
  const summary = studentSummary(db, user);
  const lesson = lessonById(summary.nextLessonId) ?? ALL_LESSONS[0];
  const langMeta = LANGUAGES.find((l) => l.code === summary.language)!;
  const requests = db.requests.filter((r) => r.userId === user.id);
  const certs = db.certificates.filter((c) => c.userId === user.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">My courses</h2>
          <p className="mt-1 text-[13px] text-ink-subtle">One shared course, tracked in your selected language.</p>
        </div>
        <LinkButton href="/catalog" variant="secondary" size="md">Browse courses</LinkButton>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="grid md:grid-cols-[280px_1fr]">
          <div className="relative h-[180px] overflow-hidden md:h-full">
            <CourseArt accent="navy" />
            <span className="absolute left-4 top-4"><DemoTag /></span>
          </div>
          <div className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="navy">{summary.progress === 100 ? "Completed" : summary.progress === 0 ? "Not started" : "In progress"}</Badge>
              <Badge tone="teal"><Languages className="h-3 w-3" /> {langMeta.label}</Badge>
            </div>
            <h3 className="mt-2 text-[20px] font-semibold tracking-[-0.02em] text-navy-900">AI Fundamentals</h3>
            <p className="mt-1 max-w-[560px] text-[12.5px] leading-6 text-ink-muted">
              Three modules, six lessons, one assessment. Both catalog entries open this canonical course.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-ink-faint">Lessons</p>
                <p className="text-[13px] font-medium text-ink">{summary.lessonsDone} / {ALL_LESSONS.length}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-ink-faint">Assessment</p>
                <p className={`text-[13px] font-medium ${summary.quizPassed ? "text-emerald-700" : "text-ink"}`}>{summary.quizPassed ? `${summary.quizScore}% passed` : "Not passed"}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-ink-faint">Certificates</p>
                <p className="text-[13px] font-medium text-ink">{certs.length} issued</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-[10.5px] text-ink-subtle">
                <span>{langMeta.native} track progress</span>
                <span className="font-semibold text-navy-800">{summary.progress}%</span>
              </div>
              <Progress value={summary.progress} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
              <LinkButton href={`/learn/ai-fundamentals?lesson=${lesson.id}`} size="md">
                <PlayCircle className="h-4 w-4" /> {summary.progress === 0 ? "Start course" : "Continue learning"}
              </LinkButton>
              <LinkButton href="/quiz/ai-fundamentals" variant="secondary" size="md">
                <ClipboardCheck className="h-4 w-4" /> Assessment
              </LinkButton>
              {summary.eligible && (
                <LinkButton href="/certificates" variant="teal" size="md">
                  <Award className="h-4 w-4" /> Certificate
                </LinkButton>
              )}
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="text-[13px] font-semibold text-navy-900">Module progress</h3>
          <div className="mt-3 space-y-3">
            {COURSE_MODULES.map((m) => {
              const done = m.lessons.filter((l) => summary.track?.lessons[l.id]?.completed).length;
              return (
                <div key={m.id}>
                  <div className="mb-1 flex items-center justify-between text-[11.5px]">
                    <span className="text-ink-muted">Module {m.index} · {m.title[summary.language]}</span>
                    <span className="font-medium text-ink-subtle">{done}/{m.lessons.length}</span>
                  </div>
                  <Progress value={(done / m.lessons.length) * 100} tone={done === m.lessons.length ? "success" : "navy"} />
                </div>
              );
            })}
          </div>
          <Link href={`/learn/ai-fundamentals?lang=${summary.language}`} className="mt-4 flex items-center justify-between border-t border-line pt-2.5 text-[11.5px] font-medium text-navy-700 hover:underline">
            Open course content <ArrowRight className="h-3 w-3" />
          </Link>
        </Card>

        <Card className="p-5">
          <h3 className="text-[13px] font-semibold text-navy-900">Catalog entries</h3>
          <p className="mt-0.5 text-[11px] text-ink-subtle">Both open the course above.</p>
          <div className="mt-3 space-y-2">
            {COURSES.map((c) => (
              <Link key={c.id} href={`/learn/${c.canonicalId}`} className="flex items-center gap-3 rounded-lg border border-line p-2.5 hover:border-navy-200 hover:bg-navy-50/40">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-navy-50 text-navy-600"><BookOpen className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-medium text-navy-900">{c.title}</span>
                  <span className="block text-[10.5px] text-ink-faint">{c.difficulty} · shared course</span>
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-ink-faint" />
              </Link>
            ))}
          </div>
          {requests.length > 0 && (
            <div className="mt-3 border-t border-line pt-2.5">
              <p className="text-[10.5px] text-ink-subtle">Latest certificate request: <span className="capitalize text-ink">{requests[requests.length - 1].status}</span> · {formatDate(requests[requests.length - 1].requestedAt)}</p>
            </div>
          )}
          <div className="mt-3 flex items-center gap-1.5 rounded-md bg-[#f7f9fc] px-2.5 py-2 text-[10px] text-ink-subtle">
            <CheckCircle2 className="h-3 w-3 text-teal-600" /> One enrollment record · consistent progress and certificates.
          </div>
        </Card>
      </div>
    </div>
  );
}

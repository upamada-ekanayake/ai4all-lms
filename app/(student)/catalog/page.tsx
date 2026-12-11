import Link from "next/link";
import { ArrowRight, Clock, GraduationCap, Languages, Layers, Sparkles } from "lucide-react";
import { Badge, Card, DemoTag, LinkButton, Progress } from "@/components/ui";
import { CourseArt } from "@/components/course-art";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/server";
import { COURSES, ALL_LESSONS, COURSE_MODULES } from "@/lib/content";
import { studentSummary } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  const user = await requireUser(["student"]);
  const db = getDb();
  const summary = studentSummary(db, user);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Browse courses</h2>
          <Badge tone="teal">{COURSES.length} courses</Badge>
        </div>
        <p className="mt-1 max-w-[680px] text-[13px] leading-6 text-ink-subtle">
          Two catalog entries open the same Ai4All demonstration course. Both share one learning record so progress,
          quiz results and certificates stay consistent.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {COURSES.map((course) => (
          <Card key={course.id} className="group overflow-hidden p-0 transition-shadow hover:shadow-lift">
            <div className="relative h-[180px] overflow-hidden">
              <CourseArt accent={course.accent} />
              <div className="absolute left-4 top-4 flex gap-2">
                <Badge tone="neutral" className="bg-white/95 text-navy-800">{course.difficulty}</Badge>
                <DemoTag />
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-navy-900">{course.title}</h3>
                <span className="flex shrink-0 items-center gap-1 text-[11px] text-ink-subtle"><Clock className="h-3.5 w-3.5" /> {course.hours} hrs</span>
              </div>
              <p className="mt-1.5 text-[12.5px] leading-6 text-ink-muted">{course.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {course.topics.map((t) => <Badge key={t} tone="navy">{t}</Badge>)}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 text-[11px] text-ink-subtle">
                <span className="flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5" /> {course.instructor}</span>
                <span className="flex items-center gap-1.5"><Layers className="h-3.5 w-3.5" /> {COURSE_MODULES.length} modules · {ALL_LESSONS.length} lessons</span>
                <span className="flex items-center gap-1.5"><Languages className="h-3.5 w-3.5" /> English · සිංහල · தமிழ்</span>
                <span className="flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5" /> AI assistant included</span>
              </div>
              {summary.progress > 0 && (
                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-[10.5px] text-ink-subtle">
                    <span>Your progress</span>
                    <span className="font-medium text-navy-800">{summary.progress}%</span>
                  </div>
                  <Progress value={summary.progress} />
                </div>
              )}
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5">
                <span className="text-[10.5px] text-ink-faint">Shared course: AI Fundamentals</span>
                <LinkButton href={`/learn/${course.canonicalId}`} size="sm">
                  {summary.progress > 0 ? "Continue learning" : "View course"} <ArrowRight className="h-3.5 w-3.5" />
                </LinkButton>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[13px] font-semibold text-navy-900">Already started?</p>
            <p className="mt-0.5 text-[11.5px] text-ink-subtle">Your course is in the {summary.lessonsDone === 0 ? "beginning" : summary.progress === 100 ? "completed" : "learning"} state with {summary.lessonsDone} of {ALL_LESSONS.length} lessons done.</p>
          </div>
          <div className="flex gap-2">
            <LinkButton href="/my-courses" variant="secondary" size="md">My courses</LinkButton>
            <Link href={`/learn/ai-fundamentals?lesson=${summary.nextLessonId}`} className="inline-flex h-10 items-center gap-1 rounded-lg bg-navy-800 px-4 text-sm font-medium text-white hover:bg-navy-700">
              Continue <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
}

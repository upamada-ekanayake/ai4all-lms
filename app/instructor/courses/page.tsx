import Link from "next/link";
import { BookOpen, Clock, Languages, Layers, PlayCircle } from "lucide-react";
import { Badge, Card, DemoTag, Progress } from "@/components/ui";
import { CourseArt } from "@/components/course-art";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/server";
import { assignedBatches, instructorStudentsWithProgress } from "@/lib/instructor";
import { COURSE_MODULES, ALL_LESSONS, canonicalCourse } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function InstructorCoursesPage() {
  const user = await requireUser(["instructor"]);
  const db = getDb();
  const course = canonicalCourse();
  const students = instructorStudentsWithProgress(db, user.id);
  const batches = assignedBatches(db, user.id);
  const avg = students.length ? Math.round(students.reduce((a, b) => a + b.progress, 0) / students.length) : 0;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">My courses</h2>
          <DemoTag label="Read-only preview" />
        </div>
        <p className="mt-1 text-[13px] text-ink-subtle">Assigned course content for your cohorts. Course authoring is outside this prototype.</p>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="grid md:grid-cols-[240px_1fr]">
          <div className="h-[150px] md:h-full"><CourseArt accent="navy" /></div>
          <div className="p-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="navy">{course.difficulty}</Badge>
              <Badge tone="teal">{batches.length} assigned batches</Badge>
            </div>
            <h3 className="mt-2 text-[20px] font-semibold tracking-[-0.02em] text-navy-900">{course.title}</h3>
            <p className="mt-1 max-w-[620px] text-[12.5px] leading-6 text-ink-muted">{course.description}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11.5px] text-ink-subtle">
              <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {course.hours} hours</span>
              <span className="flex items-center gap-1.5"><Layers className="h-3.5 w-3.5" /> {COURSE_MODULES.length} modules</span>
              <span className="flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5" /> {ALL_LESSONS.length} lessons</span>
              <span className="flex items-center gap-1.5"><Languages className="h-3.5 w-3.5" /> English · සිංහල · தமிழ்</span>
            </div>
            <div className="mt-4 max-w-sm">
              <div className="mb-1 flex justify-between text-[10.5px] text-ink-subtle">
                <span>Average progress of your students</span>
                <span className="font-semibold text-navy-800">{avg}%</span>
              </div>
              <Progress value={avg} />
            </div>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-line px-5 py-3.5">
          <h3 className="text-[13px] font-semibold text-navy-900">Course content preview</h3>
        </div>
        <div className="divide-y divide-line">
          {COURSE_MODULES.map((m) => (
            <details key={m.id} className="group px-5 py-3.5" open={m.index === 1}>
              <summary className="flex cursor-pointer items-center justify-between text-[12.5px] font-medium text-navy-900 [&_summary::-webkit-details-marker]:hidden">
                <span>Module {m.index} · {m.title.en}</span>
                <span className="text-[10.5px] text-ink-faint">{m.lessons.length} lessons · {m.lessons.map((l) => l.duration).join(" + ")}</span>
              </summary>
              <div className="mt-2.5 space-y-2">
                {m.lessons.map((l) => (
                  <div key={l.id} className="rounded-lg border border-line bg-[#fbfcfe] p-3">
                    <p className="flex items-center gap-1.5 text-[12px] font-medium text-navy-900">
                      <PlayCircle className="h-3.5 w-3.5 text-teal-600" /> {l.copy.en.title}
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-ink-muted">{l.copy.en.description}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {l.copy.en.objectives.map((o) => <Badge key={o}>{o}</Badge>)}
                    </div>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Assigned students", students.length, "Across your batches"],
          ["Course completion", `${avg}%`, "Average selected-track progress"],
          ["Assessment pass rate", `${students.length ? Math.round((students.filter((s) => s.quizPassed).length / students.length) * 100) : 0}%`, "Of your students"],
        ].map(([label, value, sub]) => (
          <Card key={String(label)} className="p-4">
            <p className="text-[11px] font-medium text-ink-subtle">{label}</p>
            <p className="mt-1 text-[20px] font-semibold text-navy-900">{value}</p>
            <p className="text-[10.5px] text-ink-faint">{sub}</p>
          </Card>
        ))}
      </div>

      <Link href="/instructor/students" className="inline-flex text-[12px] font-medium text-navy-700 hover:underline">
        View student progress →
      </Link>
    </div>
  );
}

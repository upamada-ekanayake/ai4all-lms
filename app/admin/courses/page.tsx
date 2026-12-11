import { BookOpen, Clock, GraduationCap, Languages, Layers, Users } from "lucide-react";
import { Badge, Card, DemoTag } from "@/components/ui";
import { CourseArt } from "@/components/course-art";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/server";
import { COURSES, COURSE_MODULES, ALL_LESSONS } from "@/lib/content";
import { activeLanguage, trackFor } from "@/lib/queries";
import { computeProgress } from "@/lib/progress";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  await requireUser(["admin"]);
  const db = getDb();
  const students = db.users.filter((u) => u.role === "student");
  const completedCount = students.filter((s) => {
    const lang = activeLanguage(db, s.id, s.language);
    return computeProgress(trackFor(db, s.id, lang)) >= 100;
  }).length;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Courses</h2>
          <Badge tone="navy">2 catalog entries · 1 shared course</Badge>
        </div>
        <p className="mt-1 text-[13px] text-ink-subtle">
          Both catalog cards route to the same canonical Ai4All demonstration course so all progress stays consistent.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {COURSES.map((course) => (
          <Card key={course.id} className="overflow-hidden p-0">
            <div className="h-[120px] overflow-hidden">
              <CourseArt accent={course.accent} />
            </div>
            <div className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="navy">{course.difficulty}</Badge>
                <DemoTag label={course.id === "intro-ml" ? "Opens shared course" : "Canonical course"} />
              </div>
              <h3 className="mt-2 text-[17px] font-semibold tracking-[-0.02em] text-navy-900">{course.title}</h3>
              <p className="mt-1 text-[12.5px] leading-6 text-ink-muted">{course.description}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 text-[11.5px] text-ink-subtle">
                <span className="flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5" /> {course.instructor}</span>
                <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {course.hours} hours</span>
                <span className="flex items-center gap-1.5"><Layers className="h-3.5 w-3.5" /> {COURSE_MODULES.length} modules · {ALL_LESSONS.length} lessons</span>
                <span className="flex items-center gap-1.5"><Languages className="h-3.5 w-3.5" /> English · සිංහල · தமிழ்</span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[11px] text-ink-faint">Route: /learn/{course.canonicalId}</span>
                <span className="rounded-md border border-line bg-[#fbfcfe] px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-ink-faint">
                  Editing deferred
                </span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <Users className="h-4 w-4 text-navy-600" />
          <p className="mt-2 text-[20px] font-semibold text-navy-900">{students.length}</p>
          <p className="text-[11px] text-ink-subtle">Learners enrolled across both entries</p>
        </Card>
        <Card className="p-4">
          <BookOpen className="h-4 w-4 text-navy-600" />
          <p className="mt-2 text-[20px] font-semibold text-navy-900">{completedCount}</p>
          <p className="text-[11px] text-ink-subtle">Completed the course in one language</p>
        </Card>
        <Card className="p-4">
          <Layers className="h-4 w-4 text-navy-600" />
          <p className="mt-2 text-[20px] font-semibold text-navy-900">{COURSE_MODULES.length}</p>
          <p className="text-[11px] text-ink-subtle">Modules, each with two guided lessons</p>
        </Card>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-line px-5 py-3.5">
          <h3 className="text-[13px] font-semibold text-navy-900">Shared course structure</h3>
        </div>
        <div className="divide-y divide-line">
          {COURSE_MODULES.map((m) => (
            <div key={m.id} className="px-5 py-3.5">
              <div className="flex items-center justify-between">
                <p className="text-[12.5px] font-medium text-navy-900">Module {m.index} · {m.title.en}</p>
                <Badge>{m.lessons.length} lessons</Badge>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-ink-subtle">
                {m.lessons.map((l) => <span key={l.id}>{l.copy.en.title} · {l.duration}</span>)}
              </div>
            </div>
          ))}
        </div>
        <div className="border-t border-line bg-[#fbfcfe] px-5 py-3 text-[10.5px] text-ink-faint">
          Course authoring is outside this prototype. The structure above is read-only demonstration content.
        </div>
      </Card>

      <div className="rounded-xl border border-line bg-white p-4">
        <p className="text-[11px] leading-5 text-ink-subtle">
          <span className="font-medium text-navy-900">Why one course?</span> The prototype demonstrates the learning
          experience, not a content library. Two catalog entries open one canonical course with one set of progress,
          quiz and certificate records.
        </p>
      </div>
    </div>
  );
}

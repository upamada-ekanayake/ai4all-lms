import Link from "next/link";
import { Calendar, GraduationCap, Layers, Users } from "lucide-react";
import { Badge, Card, Progress, StatusPill } from "@/components/ui";
import { getDb } from "@/lib/db";
import { requireUser, formatDate } from "@/lib/server";
import { activeLanguage, trackFor } from "@/lib/queries";
import { computeProgress } from "@/lib/progress";
import { ALL_LESSONS } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function AdminBatchesPage() {
  await requireUser(["admin"]);
  const db = getDb();

  const batches = db.batches.map((batch) => {
    const students = db.users.filter((u) => u.role === "student" && u.batchId === batch.id);
    const instructor = db.users.find((u) => u.id === batch.instructorId);
    const progresses = students.map((s) => computeProgress(trackFor(db, s.id, activeLanguage(db, s.id, s.language))));
    const avg = progresses.length ? Math.round(progresses.reduce((a, b) => a + b, 0) / progresses.length) : 0;
    return { batch, students, instructor, avg, completed: progresses.filter((p) => p >= 100).length };
  });

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Batches</h2>
          <Badge tone="navy">{db.batches.length} batches</Badge>
        </div>
        <p className="mt-1 text-[13px] text-ink-subtle">Cohorts group learners under one instructor for reporting.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {batches.map(({ batch, students, instructor, avg, completed }) => (
          <Card key={batch.id} className="overflow-hidden p-0">
            <div className="border-b border-line bg-[#fbfcfe] px-4 py-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13px] font-semibold text-navy-900">{batch.name}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-[10.5px] text-ink-subtle">
                    <Calendar className="h-3 w-3" /> Starts {formatDate(batch.startDate)}
                  </p>
                </div>
                <StatusPill status={batch.status} />
              </div>
            </div>
            <div className="p-4">
              <div className="flex items-center gap-2 text-[11.5px] text-ink-muted">
                <GraduationCap className="h-3.5 w-3.5 text-navy-500" /> {instructor?.name ?? "Unassigned"}
              </div>
              <div className="mt-2 flex items-center gap-2 text-[11.5px] text-ink-muted">
                <Users className="h-3.5 w-3.5 text-navy-500" /> {students.length} students · {completed} completed
              </div>
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-[10.5px] text-ink-subtle">
                  <span>Average progress</span>
                  <span className="font-semibold text-navy-800">{avg}%</span>
                </div>
                <Progress value={avg} tone={avg >= 100 ? "success" : "navy"} />
                <p className="mt-1 text-[10px] text-ink-faint">{ALL_LESSONS.length} lessons in the shared course</p>
              </div>
              <div className="mt-3 border-t border-line pt-2.5">
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Students</p>
                <div className="space-y-1">
                  {students.slice(0, 4).map((s) => (
                    <div key={s.id} className="flex items-center justify-between text-[11px]">
                      <span className="truncate text-ink-muted">{s.name}</span>
                      <span className="ml-2 text-ink-faint">{computeProgress(trackFor(db, s.id, activeLanguage(db, s.id, s.language)))}%</span>
                    </div>
                  ))}
                  {students.length === 0 && <p className="text-[11px] text-ink-faint">No students assigned.</p>}
                </div>
                {students.length > 4 && (
                  <Link href="/admin/students" className="mt-2 inline-block text-[10.5px] font-medium text-navy-700 hover:underline">
                    View all {students.length} students
                  </Link>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4">
        <div className="flex items-start gap-2">
          <Layers className="mt-0.5 h-4 w-4 shrink-0 text-navy-500" />
          <p className="text-[11px] leading-5 text-ink-subtle">
            Batch assignment, capacity planning and scheduling are demonstration previews. The learner and instructor
            relationships shown here are part of the seeded synthetic data.
          </p>
        </div>
      </Card>
    </div>
  );
}

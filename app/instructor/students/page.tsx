import { Badge, Card, Stat } from "@/components/ui";
import { StudentTable, type StudentRow } from "@/components/student-table";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/server";
import { assignedBatches, instructorStudentsWithProgress } from "@/lib/instructor";
import { languageName } from "@/lib/content";
import { activeLanguage } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function InstructorStudentsPage() {
  const user = await requireUser(["instructor"]);
  const db = getDb();
  const batches = assignedBatches(db, user.id);
  const data = instructorStudentsWithProgress(db, user.id);

  const rows: StudentRow[] = data.map((d) => ({
    id: d.student.id,
    name: d.student.name,
    email: d.student.email,
    batch: d.batch.split("·")[1]?.trim() ?? "No batch",
    language: languageName(activeLanguage(db, d.student.id, d.student.language)),
    progress: d.progress,
    lessonsDone: Math.round((d.progress / 100) * 6),
    quizScore: d.quizScore,
    quizPassed: d.quizPassed,
    warnings: d.warnings,
    status: d.student.status,
    joinedAt: d.student.joinedAt,
    certificates: d.certificates,
    pendingRequest: db.requests.some((r) => r.userId === d.student.id && r.status === "pending"),
  }));

  const avg = rows.length ? Math.round(rows.reduce((a, b) => a + b.progress, 0) / rows.length) : 0;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Students</h2>
          <Badge tone="navy">{batches.length} assigned batches</Badge>
        </div>
        <p className="mt-1 text-[13px] text-ink-subtle">Progress and assessment results for learners in your batches.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Learners" value={rows.length} hint="In your assigned batches" />
        <Stat label="Average progress" value={`${avg}%`} hint="Selected language track" tone="teal" />
        <Stat label="Completed" value={rows.filter((r) => r.progress >= 100).length} hint="Ready for certificate review" />
      </div>

      <StudentTable rows={rows} batches={[{ id: "all-assigned", name: "Assigned batches" }, ...batches.map((b) => ({ id: b.id, name: b.name }))]} />

      <Card className="p-4">
        <p className="text-[11px] leading-5 text-ink-subtle">
          Instructors can review progress and assessment results. Certificate approval belongs to the administrator role.
          Tab-switch warnings are shown for context and do not change a result automatically.
        </p>
      </Card>
    </div>
  );
}

import { Badge, Card, LinkButton, Stat } from "@/components/ui";
import { StudentTable, type StudentRow } from "@/components/student-table";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/server";
import { activeLanguage, trackFor } from "@/lib/queries";
import { computeProgress, completedLessonCount } from "@/lib/progress";
import { ALL_LESSONS, languageName } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function AdminStudentsPage() {
  await requireUser(["admin"]);
  const db = getDb();
  const students = db.users.filter((u) => u.role === "student");

  const rows: StudentRow[] = students.map((s) => {
    const lang = activeLanguage(db, s.id, s.language);
    const track = trackFor(db, s.id, lang);
    const attempt = db.attempts
      .filter((a) => a.userId === s.id && a.submittedAt)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
    const certs = db.certificates.filter((c) => c.userId === s.id);
    const batch = db.batches.find((b) => b.id === s.batchId);
    return {
      id: s.id,
      name: s.name,
      email: s.email,
      batch: batch?.name.split("·")[1]?.trim() ?? "No batch",
      language: languageName(lang),
      progress: computeProgress(track),
      lessonsDone: completedLessonCount(track),
      quizScore: track?.bestScore ?? attempt?.score ?? null,
      quizPassed: Boolean(track?.quizPassed),
      warnings: attempt?.warnings ?? 0,
      status: s.status,
      joinedAt: s.joinedAt,
      certificates: certs.length,
      pendingRequest: db.requests.some((r) => r.userId === s.id && r.status === "pending"),
    };
  });

  const completed = rows.filter((r) => r.progress >= 100).length;
  const active = rows.filter((r) => r.status === "active").length;
  const avg = rows.length ? Math.round(rows.reduce((a, b) => a + b.progress, 0) / rows.length) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Students</h2>
            <Badge tone="navy">Synthetic records</Badge>
          </div>
          <p className="mt-1 text-[13px] text-ink-subtle">Search, filter and review demonstration learner records.</p>
        </div>
        <LinkButton href="/admin/certificates" variant="secondary" size="md">Certificate management</LinkButton>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total students" value={rows.length} hint="Across three batches" />
        <Stat label="Active" value={active} hint={`${rows.length - active} inactive`} tone="teal" />
        <Stat label="Completed a track" value={completed} hint="Progress at 100%" />
        <Stat label="Average progress" value={`${avg}%`} hint={`${ALL_LESSONS.length} lessons per track`} />
      </div>

      <StudentTable rows={rows} batches={db.batches.map((b) => ({ id: b.id, name: b.name }))} />

      <Card className="p-4">
        <p className="text-[11px] leading-5 text-ink-subtle">
          Student names, emails and learning records are synthetic. Progress is read from the shared demonstration store
          and updates when a learner completes a lesson or submits the assessment.
        </p>
      </Card>
    </div>
  );
}

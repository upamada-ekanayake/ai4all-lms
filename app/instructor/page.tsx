import Link from "next/link";
import { Award, BookOpen, ClipboardCheck, TrendingUp, Users } from "lucide-react";
import { Badge, Card, Progress, SectionHeading, Stat } from "@/components/ui";
import { BatchChart, ScoreChart } from "@/components/admin-charts";
import { getDb } from "@/lib/db";
import { requireUser, timeAgo } from "@/lib/server";
import { assignedBatches, instructorStudentsWithProgress } from "@/lib/instructor";
import { scoreDistribution, quizSummary } from "@/lib/analytics";
import { QUIZ_PASS_MARK } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function InstructorDashboard() {
  const user = await requireUser(["instructor"]);
  const db = getDb();
  const batches = assignedBatches(db, user.id);
  const students = instructorStudentsWithProgress(db, user.id);
  const avg = students.length ? Math.round(students.reduce((a, b) => a + b.progress, 0) / students.length) : 0;
  const passed = students.filter((s) => s.quizPassed).length;
  const certs = students.reduce((a, b) => a + b.certificates, 0);
  const quiz = quizSummary(db);
  const distribution = scoreDistribution(db);
  const recentAttempts = db.attempts
    .filter((a) => a.submittedAt && students.some((s) => s.student.id === a.userId))
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    .slice(0, 5);

  const batchChart = batches.map((b) => {
    const rows = students.filter((s) => s.batch === b.name);
    return {
      name: b.name.replace("Cohort ", "C").split("·")[0].trim(),
      students: rows.length,
      progress: rows.length ? Math.round(rows.reduce((a, r) => a + r.progress, 0) / rows.length) : 0,
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Welcome, {user.name.split(" ")[0] === "Dr." ? user.name.split(" ")[1] : user.name.split(" ")[0]}</h2>
          <p className="mt-1 text-[13px] text-ink-subtle">{batches.length} assigned batches · {students.length} learners · AI Fundamentals</p>
        </div>
        <Badge tone="navy">Instructor view</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Assigned students" value={students.length} hint={`${batches.length} batches`} icon={<Users className="h-4 w-4" />} />
        <Stat label="Average progress" value={`${avg}%`} hint="In the selected language track" icon={<TrendingUp className="h-4 w-4" />} tone="teal" />
        <Stat label="Students who passed" value={`${students.filter((s) => s.quizPassed).length}/${students.length}`} hint={`Assessment pass mark ${QUIZ_PASS_MARK}%`} icon={<ClipboardCheck className="h-4 w-4" />} />
        <Stat label="Certificates issued" value={certs} hint="Approved by an administrator" icon={<Award className="h-4 w-4" />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-semibold text-navy-900">Batch progress</h3>
              <p className="text-[11.5px] text-ink-subtle">Average completion of assigned cohorts</p>
            </div>
            <Link href="/instructor/students" className="text-[11.5px] font-medium text-navy-700 hover:underline">View students</Link>
          </div>
          <BatchChart data={batchChart} />
          <div className="space-y-2 border-t border-line pt-3">
            {batches.map((b) => {
              const rows = students.filter((s) => s.batch === b.name);
              const batchAvg = rows.length ? Math.round(rows.reduce((a, r) => a + r.progress, 0) / rows.length) : 0;
              return (
                <div key={b.id}>
                  <div className="mb-1 flex justify-between text-[11px]">
                    <span className="text-ink-muted">{b.name}</span>
                    <span className="font-medium text-ink">{rows.length} students · {batchAvg}%</span>
                  </div>
                  <Progress value={batchAvg} />
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[14px] font-semibold text-navy-900">Course</h3>
            <BookOpen className="h-4 w-4 text-ink-faint" />
          </div>
          <div className="rounded-lg border border-line bg-[#fbfcfe] p-3.5">
            <p className="text-[13px] font-semibold text-navy-900">AI Fundamentals</p>
            <p className="mt-0.5 text-[11px] text-ink-subtle">3 modules · 6 lessons · shared demonstration course</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <Badge tone="navy">Beginner</Badge>
              <Badge tone="teal">English · සිංහල · தமிழ்</Badge>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-md border border-line px-2.5 py-2">
              <p className="text-ink-faint">Quiz average</p>
              <p className="text-[15px] font-semibold text-navy-900">{quiz.average}%</p>
            </div>
            <div className="rounded-md border border-line px-2.5 py-2">
              <p className="text-ink-faint">Pass rate</p>
              <p className="text-[15px] font-semibold text-navy-900">{quiz.passRate}%</p>
            </div>
          </div>
          <Link href="/instructor/courses" className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[11.5px] font-medium text-navy-700 hover:underline">
            View course preview <span>→</span>
          </Link>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h3 className="text-[14px] font-semibold text-navy-900">Recent assessment results</h3>
            <Link href="/instructor/assessments" className="text-[11.5px] font-medium text-navy-700 hover:underline">All results</Link>
          </div>
          <div className="divide-y divide-line">
            {recentAttempts.map((a) => {
              const s = students.find((x) => x.student.id === a.userId);
              return (
                <div key={a.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium text-ink">{s?.student.name ?? "Student"}</p>
                    <p className="text-[10.5px] text-ink-faint">{timeAgo(a.submittedAt ?? a.startedAt)}</p>
                  </div>
                  <span className={`text-[12px] font-semibold ${a.passed ? "text-emerald-700" : "text-red-600"}`}>{a.score}%</span>
                  <Badge tone={a.passed ? "success" : "danger"}>{a.passed ? "Passed" : "Failed"}</Badge>
                  {a.warnings > 0 && <Badge tone="warning">{a.warnings} warning{a.warnings === 1 ? "" : "s"}</Badge>}
                </div>
              );
            })}
            {recentAttempts.length === 0 && <p className="px-5 py-8 text-center text-[12px] text-ink-subtle">No submissions from your students yet.</p>}
          </div>
        </Card>

        <Card className="p-5">
          <SectionHeading title="Score distribution" description="All submitted demonstration attempts" />
          <ScoreChart data={distribution} />
          <p className="mt-2 text-[10.5px] leading-4 text-ink-faint">
            Assessment data is stored in the shared demo store. Instructors can review results but cannot change a score.
          </p>
        </Card>
      </div>
    </div>
  );
}

import { Award, BarChart3, Languages, TrendingUp, UserRound } from "lucide-react";
import { Badge, Card, Progress, Stat } from "@/components/ui";
import { BatchChart, LanguageChart, ScoreChart } from "@/components/admin-charts";
import { PeriodActivity } from "@/components/analytics-period";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/server";
import { weeklyCompletions, batchPerformance, languageMix, scoreDistribution, quizSummary } from "@/lib/analytics";
import { adminOverview, certificateStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  await requireUser(["admin"]);
  const db = getDb();
  const weekly = weeklyCompletions(db, 12);
  const batches = batchPerformance(db);
  const langs = languageMix(db);
  const scores = scoreDistribution(db);
  const quiz = quizSummary(db);
  const overview = adminOverview(db);
  const totalStudents = overview.students;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Analytics</h2>
            <Badge tone="teal">Live counts</Badge>
            <Badge tone="neutral">Seeded history</Badge>
          </div>
          <p className="mt-1 text-[13px] text-ink-subtle">
            Learning activity, assessment performance and language participation across the demonstration cohort.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Students enrolled" value={totalStudents} hint={`${db.batches.filter((b) => b.status === "active").length} active batches`} icon={<UserRound className="h-4 w-4" />} />
        <Stat
          label="New in 30 days"
          value={db.users.filter((u) => u.role === "student" && Date.now() - new Date(u.joinedAt).getTime() < 30 * 864e5).length}
          hint="Joins recorded in the store"
          icon={<TrendingUp className="h-4 w-4" />}
          tone="teal"
        />
        <Stat label="Completed a track" value={`${overview.completionRate}%`} hint="100% in at least one language" icon={<Award className="h-4 w-4" />} />
        <Stat label="Average score" value={`${quiz.average}%`} hint={`${quiz.attempts} submitted attempts`} icon={<BarChart3 className="h-4 w-4" />} tone="amber" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card className="p-5">
          <div className="mb-1 flex items-center justify-between">
            <div>
              <h3 className="text-[14px] font-semibold text-navy-900">Learning activity</h3>
              <p className="text-[11.5px] text-ink-subtle">Lesson completions and submitted assessments</p>
            </div>
            <TrendingUp className="h-4 w-4 text-ink-faint" />
          </div>
          <PeriodActivity data={weekly} />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-ink-subtle">
            <div className="flex gap-4">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-navy-700" /> Lessons</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-teal-500" /> Assessments</span>
            </div>
            <span className="text-ink-faint">Seeded dates · 12 weeks</span>
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[14px] font-semibold text-navy-900">Language participation</h3>
              <Languages className="h-4 w-4 text-ink-faint" />
            </div>
            <LanguageChart data={langs} />
            <div className="grid grid-cols-3 gap-2 border-t border-line pt-3">
              {langs.map((l) => (
                <div key={l.code}>
                  <p className="text-[10px] uppercase tracking-wider text-ink-faint">{l.label}</p>
                  <p className="text-[13px] font-semibold text-navy-900">{totalStudents ? Math.round((l.count / totalStudents) * 100) : 0}%</p>
                </div>
              ))}
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-semibold text-navy-900">Certificate requests</p>
              <Award className="h-3.5 w-3.5 text-ink-faint" />
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[
                { label: "Pending", value: certificateStats(db).pending, tone: "text-amber-700" },
                { label: "Approved", value: certificateStats(db).approved, tone: "text-emerald-700" },
                { label: "Rejected", value: certificateStats(db).rejected, tone: "text-red-600" },
              ].map((s) => (
                <div key={s.label}>
                  <p className="text-[10px] uppercase tracking-wider text-ink-faint">{s.label}</p>
                  <p className={`text-[16px] font-semibold ${s.tone}`}>{s.value}</p>
                </div>
              ))}
            </div>
            <p className="mt-2 border-t border-line pt-2 text-[10.5px] leading-4 text-ink-faint">
              Approval changes these counts immediately. Certificates are demonstration documents.
            </p>
          </Card>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-semibold text-navy-900">Batch completion</h3>
            <BarChart3 className="h-4 w-4 text-ink-faint" />
          </div>
          <BatchChart data={batches} />
          <div className="space-y-2 border-t border-line pt-3">
            {batches.map((b) => (
              <div key={b.name}>
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="text-ink-muted">{b.fullName}</span>
                  <span className="font-medium text-ink">{b.students} students · {b.progress}%</span>
                </div>
                <Progress value={b.progress} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-[14px] font-semibold text-navy-900">Assessment performance</h3>
          <div className="mt-3"><ScoreChart data={scores} /></div>
          <div className="grid grid-cols-3 gap-2 border-t border-line pt-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-faint">Attempts</p>
              <p className="text-[15px] font-semibold text-navy-900">{quiz.attempts}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-faint">Pass rate</p>
              <p className="text-[15px] font-semibold text-navy-900">{quiz.passRate}%</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-ink-faint">Average</p>
              <p className="text-[15px] font-semibold text-navy-900">{quiz.average}%</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-4">
        <p className="text-[11px] leading-5 text-ink-subtle">
          <span className="font-medium text-navy-900">Data note.</span> Counts of students, progress, requests and
          certificates are read from the shared store. The weekly series is derived from seeded lesson-completion dates.
          These figures demonstrate a product concept, not real institutional performance.
        </p>
      </Card>
    </div>
  );
}

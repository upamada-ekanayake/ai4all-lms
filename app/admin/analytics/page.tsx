import { BarChart3, Languages, TrendingUp } from "lucide-react";
import { Badge, Card, Progress } from "@/components/ui";
import { BatchChart, LanguageChart, ScoreChart } from "@/components/admin-charts";
import { PeriodActivity } from "@/components/analytics-period";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/server";
import { weeklyCompletions, batchPerformance, languageMix, scoreDistribution, quizSummary } from "@/lib/analytics";
import { adminOverview } from "@/lib/queries";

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
            <Badge tone="warning">Seeded + live demo data</Badge>
          </div>
          <p className="mt-1 text-[13px] text-ink-subtle">
            Learning activity, assessment performance and language participation across the demonstration cohort.
          </p>
        </div>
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
          <div className="mt-2 flex gap-4 text-[10.5px] text-ink-subtle">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-navy-700" /> Lessons</span>
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-teal-500" /> Assessments</span>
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
            <p className="text-[11.5px] leading-5 text-ink-subtle">
              Language counts describe the selected learning language of each synthetic student. Progress is tracked
              separately for every language track.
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

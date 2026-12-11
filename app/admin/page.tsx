import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Layers,
  TrendingUp,
  Users,
} from "lucide-react";
import { Badge, Card, LinkButton, Progress, SectionHeading, Stat, StatusPill } from "@/components/ui";
import { ActivityChart, BatchChart } from "@/components/admin-charts";
import { getDb } from "@/lib/db";
import { requireUser, timeAgo, formatDate } from "@/lib/server";
import { adminOverview, trackFor, certificateStats } from "@/lib/queries";
import { computeProgress } from "@/lib/progress";
import { weeklyCompletions, batchPerformance } from "@/lib/analytics";
import { languageName } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  await requireUser(["admin"]);
  const db = getDb();
  const stats = adminOverview(db);
  const batchData = batchPerformance(db);
  const weekly = weeklyCompletions(db);
  const pending = db.requests
    .filter((r) => r.status === "pending")
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
  const activity = db.activity.slice(0, 7);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Platform overview</h2>
          <p className="mt-1 text-[13px] text-ink-subtle">
            Demonstration data · updated {formatDate(new Date().toISOString(), true)}
          </p>
        </div>
        <div className="flex gap-2">
          <LinkButton href="/admin/certificates" variant="secondary" size="md">
            <Award className="h-4 w-4" /> Review certificates
          </LinkButton>
          <LinkButton href="/admin/students" size="md">
            <Users className="h-4 w-4" /> Manage students
          </LinkButton>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total students" value={stats.students} hint={`${stats.activeStudents} active this term`} icon={<Users className="h-4 w-4" />} />
        <Stat label="Completion rate" value={`${stats.completionRate}%`} hint="Students at 100% in one track" icon={<TrendingUp className="h-4 w-4" />} tone="teal" />
        <Stat label="Pending certificates" value={stats.pending} hint="Awaiting an administrator decision" icon={<Clock className="h-4 w-4" />} tone="amber" />
        <Stat label="Certificates issued" value={stats.issued} hint={`${stats.rejected} rejected requests`} icon={<Award className="h-4 w-4" />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-[14px] font-semibold text-navy-900">Learning activity</h3>
              <p className="text-[11.5px] text-ink-subtle">Lesson completions and assessments by week</p>
            </div>
            <Badge tone="navy">Last 8 weeks</Badge>
          </div>
          <ActivityChart data={weekly} />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-ink-subtle">
            <div className="flex gap-4">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-navy-700" /> Lessons</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-teal-500" /> Assessments</span>
            </div>
            <span className="text-ink-faint">Seeded weekly history</span>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[14px] font-semibold text-navy-900">Batch performance</h3>
            <Layers className="h-4 w-4 text-ink-faint" />
          </div>
          <BatchChart data={batchData} />
          <div className="mt-2 space-y-1.5 border-t border-line pt-3">
            {batchData.map((b) => (
              <div key={b.name} className="flex items-center justify-between text-[11px]">
                <span className="truncate text-ink-muted">{b.fullName}</span>
                <span className="ml-2 shrink-0 font-medium text-ink">{b.progress}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Card className="overflow-hidden p-0">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <div className="flex items-center gap-2">
              <h3 className="text-[14px] font-semibold text-navy-900">Certificate requests</h3>
              {pending.length > 0 && <Badge tone="warning">{pending.length} pending</Badge>}
            </div>
            <Link href="/admin/certificates" className="text-[11.5px] font-medium text-navy-700 hover:underline">Open management</Link>
          </div>
          {pending.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-500" />
              <p className="mt-2 text-[12.5px] font-medium text-navy-900">No certificate requests are waiting</p>
              <p className="text-[11.5px] text-ink-subtle">Approved and rejected requests stay in the history.</p>
            </div>
          ) : (
            <div className="divide-y divide-line">
              {pending.slice(0, 4).map((r) => {
                const track = trackFor(db, r.userId, r.language);
                return (
                  <div key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-navy-900">{r.studentName}</p>
                      <p className="text-[11px] text-ink-subtle">
                        {r.courseTitle} · {languageName(r.language)} · requested {timeAgo(r.requestedAt)}
                      </p>
                    </div>
                    <div className="w-28">
                      <div className="mb-1 flex justify-between text-[10px] text-ink-subtle">
                        <span>Progress</span>
                        <span className="font-medium">{computeProgress(track)}%</span>
                      </div>
                      <Progress value={computeProgress(track)} />
                    </div>
                    <StatusPill status={r.status} />
                    <Link href="/admin/certificates" className="flex items-center gap-1 text-[11.5px] font-medium text-navy-700 hover:underline">
                      Review <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[14px] font-semibold text-navy-900">Certificate status</h3>
            <Link href="/admin/certificates" className="text-[11px] font-medium text-navy-700 hover:underline">View all</Link>
          </div>
          {(() => {
            const approved = db.requests.filter((r) => r.status === "approved").length;
            const rejected = db.requests.filter((r) => r.status === "rejected").length;
            const total = Math.max(1, approved + rejected + pending.length);
            return (
              <div>
                <div className="flex h-2 overflow-hidden rounded-full bg-[#eef1f6]">
                  <div className="bg-emerald-500" style={{ width: `${(approved / total) * 100}%` }} />
                  <div className="bg-amber-400" style={{ width: `${(pending.length / total) * 100}%` }} />
                  <div className="bg-red-400" style={{ width: `${(rejected / total) * 100}%` }} />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { label: "Approved", value: approved, dot: "bg-emerald-500" },
                    { label: "Pending", value: pending.length, dot: "bg-amber-400" },
                    { label: "Rejected", value: rejected, dot: "bg-red-400" },
                  ].map((s) => (
                    <div key={s.label}>
                      <p className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-ink-faint">
                        <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} /> {s.label}
                      </p>
                      <p className="text-[18px] font-semibold text-navy-900">{s.value}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-2 border-t border-line pt-2 text-[10.5px] text-ink-faint">
                  {stats.issued} PDF certificates issued from {approved + rejected + pending.length} requests.
                </p>
              </div>
            );
          })()}
        </Card>
      </div>

      <div className="grid gap-5">
        <Card className="p-5">
          <h3 className="mb-3 text-[14px] font-semibold text-navy-900">Recent activity</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {activity.map((a) => (
              <div key={a.id} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-navy-50 text-navy-600">
                  {a.kind === "quiz" ? <ClipboardCheck className="h-3 w-3" /> : a.kind === "certificate" ? <Award className="h-3 w-3" /> : a.kind === "lesson" ? <BookOpen className="h-3 w-3" /> : <Users className="h-3 w-3" />}
                </span>
                <div className="min-w-0">
                  <p className="text-[11.5px] leading-5 text-ink">{a.text}</p>
                  <p className="text-[10px] text-ink-faint">{timeAgo(a.at)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Courses", value: stats.courses, sub: "2 catalog entries · 1 shared course", href: "/admin/courses", icon: BookOpen },
          { label: "Active batches", value: db.batches.filter((b) => b.status === "active").length, sub: `${db.batches.length} batches in total`, href: "/admin/batches", icon: Layers },
          { label: "Average quiz score", value: `${stats.avgScore}%`, sub: "Across submitted attempts", href: "/admin/assessments", icon: ClipboardCheck },
          { label: "Approved requests", value: certificateStats(db).approved, sub: `${certificateStats(db).total} requests recorded`, href: "/admin/certificates", icon: Award },
        ].map((item) => (
          <Link key={item.label} href={item.href} className="group rounded-xl border border-line bg-white p-4 shadow-card transition hover:border-navy-200 hover:shadow-lift">
            <div className="flex items-center justify-between">
              <item.icon className="h-4 w-4 text-navy-600" />
              <ArrowRight className="h-3.5 w-3.5 text-ink-faint transition group-hover:translate-x-0.5 group-hover:text-navy-600" />
            </div>
            <p className="mt-2.5 text-[20px] font-semibold tracking-[-0.02em] text-navy-900">{item.value}</p>
            <p className="text-[11.5px] font-medium text-ink-muted">{item.label}</p>
            <p className="mt-0.5 text-[10.5px] text-ink-faint">{item.sub}</p>
          </Link>
        ))}
      </div>

      <p className="text-[10.5px] text-ink-faint">
        Counts for students, completion, requests and certificates come from the shared demonstration store.
        Historical series are derived from seeded lesson-completion dates. AI usage is not tracked.
      </p>
    </div>
  );
}


import { AlertTriangle, Bot, ClipboardCheck, Clock, ShieldAlert } from "lucide-react";
import { Badge, Card, Stat, StatusPill } from "@/components/ui";
import { ScoreChart } from "@/components/admin-charts";
import { getDb } from "@/lib/db";
import { requireUser, formatDate, timeAgo } from "@/lib/server";
import { quizSummary, scoreDistribution } from "@/lib/analytics";
import { languageName } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function AdminAssessmentsPage() {
  await requireUser(["admin"]);
  const db = getDb();
  const summary = quizSummary(db);
  const distribution = scoreDistribution(db);
  const attempts = db.attempts
    .filter((a) => a.submittedAt)
    .sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""));

  const flagged = attempts.filter((a) => a.warnings > 0);

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Assessments</h2>
          <Badge tone="navy">AI Fundamentals quiz</Badge>
        </div>
        <p className="mt-1 text-[13px] text-ink-subtle">
          One reusable five-question assessment, a 60% pass mark and simple tab-switch monitoring.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Submitted attempts" value={summary.attempts} hint="Across demonstration students" icon={<ClipboardCheck className="h-4 w-4" />} />
        <Stat label="Pass rate" value={`${summary.passRate}%`} hint={`${summary.passed} passed`} tone="teal" />
        <Stat label="Average score" value={`${summary.average}%`} hint="Pass mark 60%" icon={<Clock className="h-4 w-4" />} />
        <Stat label="Tab-switch warnings" value={summary.warnings} hint={`${flagged.length} attempts with warnings`} icon={<AlertTriangle className="h-4 w-4" />} tone="amber" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.6fr]">
        <Card className="p-5">
          <h3 className="text-[13px] font-semibold text-navy-900">Score distribution</h3>
          <p className="text-[11px] text-ink-subtle">Submitted attempts in each band</p>
          <div className="mt-3"><ScoreChart data={distribution} /></div>
          <div className="mt-2 rounded-md border border-line bg-[#fbfcfe] px-3 py-2 text-[10.5px] leading-4 text-ink-subtle">
            60% is the pass mark. A failed attempt can be retaken; the best score is kept for the language track.
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-[13px] font-semibold text-navy-900">Attempt records</h3>
          <div className="mt-2 divide-y divide-line">
            {attempts.slice(0, 8).map((a) => {
              const student = db.users.find((u) => u.id === a.userId);
              return (
                <div key={a.id} className="flex flex-wrap items-center gap-2 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-ink">{student?.name ?? "Unknown"}</p>
                    <p className="text-[10px] text-ink-faint">{formatDate(a.submittedAt ?? a.startedAt, true)} · {languageName(a.language)}</p>
                  </div>
                  <span className={`text-[11.5px] font-semibold ${a.passed ? "text-emerald-700" : "text-red-600"}`}>{a.score}%</span>
                  <StatusPill status={a.passed ? "approved" : "rejected"} />
                  {a.warnings > 0 ? (
                    <span className="flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-700">
                      <ShieldAlert className="h-3 w-3" /> {a.warnings}
                    </span>
                  ) : (
                    <span className="text-[10px] text-ink-faint">No warnings</span>
                  )}
                </div>
              );
            })}
            {attempts.length === 0 && <p className="py-6 text-center text-[12px] text-ink-subtle">No assessment attempts yet.</p>}
          </div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-4">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-amber-600" />
            <p className="text-[12px] font-semibold text-navy-900">AI assistant lock</p>
          </div>
          <p className="mt-1.5 text-[11px] leading-5 text-ink-subtle">
            The AI endpoint rejects requests while an attempt is active and returns HTTP 423. Access returns immediately
            after submission. This restriction is enforced on the server, not only in the interface.
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[12px] font-semibold text-navy-900">Monitoring scope</p>
          <p className="mt-1.5 text-[11px] leading-5 text-ink-subtle">
            The prototype records visibility changes only. It does not take screenshots, inspect other applications or
            claim to prevent cheating. Warnings are informational for staff and never fail a student automatically.
          </p>
        </Card>
      </div>

      <p className="text-[10.5px] text-ink-faint">Last activity {flagged[0] ? timeAgo(flagged[0].submittedAt ?? flagged[0].startedAt) : "—"} · seeded plus live demonstration attempts.</p>
    </div>
  );
}

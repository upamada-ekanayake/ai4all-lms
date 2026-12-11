import Link from "next/link";
import { Award, BookOpen, Calendar, ClipboardCheck, Download, Mail, ShieldCheck, User } from "lucide-react";
import { Avatar, Badge, Card, DemoTag, LinkButton, SectionHeading, StatusPill } from "@/components/ui";
import { getDb } from "@/lib/db";
import { requireUser, formatDate, timeAgo } from "@/lib/server";
import { ALL_LESSONS, LANGUAGES, languageName } from "@/lib/content";
import { studentSummary } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireUser(["student"]);
  const db = getDb();
  const summary = studentSummary(db, user);
  const batch = db.batches.find((b) => b.id === user.batchId);
  const certificates = db.certificates.filter((c) => c.userId === user.id);
  const requests = db.requests.filter((r) => r.userId === user.id).sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
  const history = db.activity.filter((a) => a.userId === user.id).slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Profile</h2>
        <p className="mt-1 text-[13px] text-ink-subtle">Your demonstration learner account and learning history.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.5fr]">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <Avatar name={user.name} size="lg" />
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-[16px] font-semibold text-navy-900">{user.name}</h3>
                <DemoTag label="Demo" />
              </div>
              <p className="text-[11.5px] text-ink-subtle">Student · {batch?.name.split("·")[1]?.trim() ?? "No batch"}</p>
            </div>
          </div>
          <div className="mt-4 space-y-2.5 border-t border-line pt-3 text-[12px]">
            <p className="flex items-center gap-2 text-ink-muted"><Mail className="h-3.5 w-3.5 text-ink-faint" /> {user.email}</p>
            <p className="flex items-center gap-2 text-ink-muted"><Calendar className="h-3.5 w-3.5 text-ink-faint" /> Joined {formatDate(user.joinedAt)}</p>
            <p className="flex items-center gap-2 text-ink-muted"><ShieldCheck className="h-3.5 w-3.5 text-ink-faint" /> Account status: <span className="capitalize text-ink">{user.status}</span></p>
            <p className="flex items-center gap-2 text-ink-muted"><User className="h-3.5 w-3.5 text-ink-faint" /> Preferred language: {languageName(user.language)}</p>
          </div>
          <div className="mt-3 rounded-md border border-line bg-[#fbfcfe] px-3 py-2 text-[10.5px] leading-4 text-ink-subtle">
            Profile editing, photo upload and notification preferences are deferred. Change your learning language
            inside the course view.
          </div>
          <LinkButton href="/help" variant="secondary" size="sm" className="mt-3">Help & support</LinkButton>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <SectionHeading title="Enrolled course" description="Your canonical demonstration course." />
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-[#fbfcfe] p-3.5">
              <div>
                <p className="text-[13px] font-medium text-navy-900">AI Fundamentals</p>
                <p className="text-[11px] text-ink-subtle">
                  {summary.lessonsDone}/{ALL_LESSONS.length} lessons · {summary.progress}% in {languageName(summary.language)}
                </p>
              </div>
              <LinkButton href="/my-courses" variant="secondary" size="sm">Open course</LinkButton>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <div className="rounded-lg border border-line px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-ink-faint">Progress</p>
                <p className="text-[15px] font-semibold text-navy-900">{summary.progress}%</p>
              </div>
              <div className="rounded-lg border border-line px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-ink-faint">Assessment</p>
                <p className="text-[15px] font-semibold text-navy-900">{summary.quizPassed ? `${summary.quizScore}%` : "—"}</p>
              </div>
              <div className="rounded-lg border border-line px-3 py-2">
                <p className="text-[10px] uppercase tracking-wider text-ink-faint">Certificates</p>
                <p className="text-[15px] font-semibold text-navy-900">{certificates.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <SectionHeading title="Learning history" description="Recent events from the shared record." />
            {history.length === 0 ? (
              <p className="text-[12px] text-ink-subtle">No events yet. Start a lesson to create your history.</p>
            ) : (
              <div className="space-y-3">
                {history.map((a) => (
                  <div key={a.id} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-navy-50 text-navy-600">
                      {a.kind === "quiz" ? <ClipboardCheck className="h-3 w-3" /> : a.kind === "certificate" ? <Award className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}
                    </span>
                    <div>
                      <p className="text-[12px] text-ink">{a.text}</p>
                      <p className="text-[10px] text-ink-faint">{timeAgo(a.at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h3 className="text-[13px] font-semibold text-navy-900">Certificates & requests</h3>
          <Link href="/certificates" className="text-[11.5px] font-medium text-navy-700 hover:underline">Manage certificates</Link>
        </div>
        {certificates.length === 0 && requests.length === 0 ? (
          <p className="px-5 py-8 text-center text-[12px] text-ink-subtle">No certificate history yet. Complete the course to become eligible.</p>
        ) : (
          <div className="divide-y divide-line">
            {certificates.map((c) => (
              <div key={c.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <Award className="h-4 w-4 text-teal-600" />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-medium text-ink">{c.courseTitle} · {languageName(c.language)}</p>
                  <p className="font-mono text-[10px] text-ink-faint">{c.id} · issued {formatDate(c.issuedAt)}</p>
                </div>
                <a href={`/api/certificates/${c.id}/pdf`} className="flex items-center gap-1 text-[11px] font-medium text-navy-700 hover:underline">
                  <Download className="h-3 w-3" /> PDF
                </a>
              </div>
            ))}
            {requests.filter((r) => r.status !== "approved").map((r) => (
              <div key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-medium text-ink">{r.courseTitle} · {languageName(r.language)}</p>
                  <p className="text-[10px] text-ink-faint">Requested {formatDate(r.requestedAt)}{r.rejectionReason ? ` · ${r.rejectionReason}` : ""}</p>
                </div>
                <StatusPill status={r.status} />
              </div>
            ))}
          </div>
        )}
      </Card>

      <div className="flex flex-wrap gap-2">
        {LANGUAGES.map((l) => (
          <Badge key={l.code} tone={l.code === user.language ? "teal" : "neutral"}>
            {l.native}{l.code === user.language ? " · preferred" : ""}
          </Badge>
        ))}
      </div>
    </div>
  );
}

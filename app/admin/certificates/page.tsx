import { Award, Clock, ShieldCheck, XCircle } from "lucide-react";
import { Badge, Card, Stat } from "@/components/ui";
import { CertificateReview, ReviewLegend, type ReviewRow } from "@/components/certificate-review";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/server";
import { trackFor } from "@/lib/queries";
import { computeProgress, completedLessonCount } from "@/lib/progress";
import { ALL_LESSONS, languageName } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  await requireUser(["admin"]);
  const db = getDb();

  const rows: ReviewRow[] = db.requests
    .map((r) => {
      const user = db.users.find((u) => u.id === r.userId);
      const track = trackFor(db, r.userId, r.language);
      const attempt = db.attempts
        .filter((a) => a.userId === r.userId && a.language === r.language && a.submittedAt)
        .sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
      const batch = db.batches.find((b) => b.id === user?.batchId);
      const pending = r.status === "pending";
      // Reviewed requests keep the result recorded at request time; pending rows show live progress.
      const progress = pending ? computeProgress(track) : r.progressAtRequest;
      const lessonsDone = pending ? completedLessonCount(track) : r.progressAtRequest >= 100 ? ALL_LESSONS.length : completedLessonCount(track);
      return {
        id: r.id,
        studentName: r.studentName,
        studentEmail: user?.email ?? "—",
        courseTitle: r.courseTitle,
        language: r.language,
        languageName: languageName(r.language),
        progress,
        lessonsDone,
        lessonTotal: ALL_LESSONS.length,
        quizScore: r.quizScore,
        bestScore: track?.bestScore ?? null,
        quizPassed: Boolean(track?.quizPassed),
        warnings: attempt?.warnings ?? 0,
        requestedAt: r.requestedAt,
        status: r.status,
        certificateId: r.certificateId,
        rejectionReason: r.rejectionReason,
        decidedAt: r.decidedAt,
        decidedBy: r.decidedBy,
        batch: batch?.name.split("·")[1]?.trim() ?? "No batch",
      };
    })
    .sort((a, b) => {
      if (a.status === "pending" && b.status !== "pending") return -1;
      if (b.status === "pending" && a.status !== "pending") return 1;
      return b.requestedAt.localeCompare(a.requestedAt);
    });

  const pending = rows.filter((r) => r.status === "pending").length;
  const approved = rows.filter((r) => r.status === "approved").length;
  const rejected = rows.filter((r) => r.status === "rejected").length;

  return (
    <div className="space-y-5">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Certificate management</h2>
          <Badge tone="teal">Fully functional workflow</Badge>
        </div>
        <p className="mt-1 text-[13px] text-ink-subtle">
          Review requests, check the student&apos;s progress and assessment result, then approve or reject with a reason.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Awaiting review" value={pending} hint="Action needed from an administrator" icon={<Clock className="h-4 w-4" />} tone="amber" />
        <Stat label="Approved" value={approved} hint="PDF and verification page are live" icon={<ShieldCheck className="h-4 w-4" />} tone="teal" />
        <Stat label="Rejected" value={rejected} hint="Reason shown to the student" icon={<XCircle className="h-4 w-4" />} tone="red" />
      </div>

      <CertificateReview rows={rows} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ReviewLegend />
        <p className="flex items-center gap-1.5 text-[10.5px] text-ink-faint">
          <Award className="h-3 w-3" /> Certificate IDs are unique and generated at approval time.
        </p>
      </div>

      <Card className="p-4">
        <p className="text-[11.5px] leading-5 text-ink-subtle">
          <span className="font-medium text-navy-900">Demonstration tip.</span> Use the “pending@demo.ai4all.test” student to
          show an existing pending request, or “eligible@demo.ai4all.test” to create a fresh one. After approval, return to the
          student account to download the PDF and open the verification link.
        </p>
      </Card>
    </div>
  );
}

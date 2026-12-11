import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  QrCode,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { Badge, Card, DemoTag, EmptyState, LinkButton, Progress, SectionHeading, StatusPill } from "@/components/ui";
import { CertificatePreview } from "@/components/certificate-card";
import { CertificateRequestButton } from "@/components/certificate-request";
import { getDb } from "@/lib/db";
import { requireUser, formatDate } from "@/lib/server";
import { LANGUAGES, ALL_LESSONS } from "@/lib/content";
import { computeProgress, completedLessonCount, isEligibleForCertificate } from "@/lib/progress";
import { trackFor } from "@/lib/queries";
import type { Language } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CertificatesPage() {
  const user = await requireUser(["student"]);
  const db = getDb();
  const requests = db.requests
    .filter((r) => r.userId === user.id)
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
  const certificates = db.certificates.filter((c) => c.userId === user.id);
  const pending = requests.filter((r) => r.status === "pending");
  const rejected = requests.filter((r) => r.status === "rejected");
  const latestCertificate = certificates[certificates.length - 1];

  const tracks = (["en", "si", "ta"] as Language[]).map((code) => {
    const track = trackFor(db, user.id, code);
    const request = requests.find((r) => r.language === code);
    return {
      code,
      meta: LANGUAGES.find((l) => l.code === code)!,
      progress: computeProgress(track),
      lessons: completedLessonCount(track),
      quizPassed: Boolean(track?.quizPassed),
      score: track?.bestScore ?? null,
      eligible: isEligibleForCertificate(track),
      request,
      certificate: certificates.find((c) => c.language === code),
    };
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">My certificates</h2>
        <p className="mt-1 text-[13px] text-ink-subtle">
          Certificate status is checked against your completed language track and stored in the shared demonstration record.
        </p>
      </div>

      {latestCertificate && (
        <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          <CertificatePreview
            studentName={latestCertificate.studentName}
            courseTitle={latestCertificate.courseTitle}
            certificateId={latestCertificate.id}
            issuedAt={latestCertificate.issuedAt}
          />
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <Badge tone="success"><ShieldCheck className="h-3 w-3" /> Approved certificate</Badge>
              <DemoTag />
            </div>
            <h3 className="mt-3 text-[17px] font-semibold text-navy-900">Your certificate is ready</h3>
            <p className="mt-1 text-[12.5px] leading-6 text-ink-muted">
              Certificate <span className="font-mono text-[11px] font-medium text-navy-800">{latestCertificate.id}</span> was
              issued on {formatDate(latestCertificate.issuedAt)}. The PDF includes a QR code that opens the public
              verification page.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <LinkButton href={`/api/certificates/${latestCertificate.id}/pdf`} size="md">
                <Download className="h-4 w-4" /> Download PDF
              </LinkButton>
              <LinkButton href={`/verify/${latestCertificate.id}`} variant="secondary" size="md">
                <QrCode className="h-4 w-4" /> Verify certificate
              </LinkButton>
            </div>
            <div className="mt-4 grid gap-3 border-t border-line pt-3 text-[11.5px] sm:grid-cols-2">
              <div><p className="text-[10px] uppercase tracking-wider text-ink-faint">Recipient</p><p className="font-medium text-ink">{latestCertificate.studentName}</p></div>
              <div><p className="text-[10px] uppercase tracking-wider text-ink-faint">Assessment result</p><p className="font-medium text-ink">{latestCertificate.quizScore}%</p></div>
              <div><p className="text-[10px] uppercase tracking-wider text-ink-faint">Course</p><p className="font-medium text-ink">{latestCertificate.courseTitle}</p></div>
              <div><p className="text-[10px] uppercase tracking-wider text-ink-faint">Status</p><p className="font-medium text-emerald-700">Valid</p></div>
            </div>
            <p className="mt-3 text-[10.5px] leading-4 text-ink-faint">
              To scan the QR code from another device, the app must be reachable on your network address. See the demo guide.
            </p>
          </Card>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card className="p-5">
          <SectionHeading title="Certificate eligibility" description="Progress is measured inside each language track." />
          <div className="space-y-3">
            {tracks.map((t) => {
              const blockedByStatus = t.request?.status === "pending" || t.request?.status === "approved";
              return (
                <div key={t.code} className="rounded-lg border border-line p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[14px] font-medium text-navy-900 ${t.code === "si" ? "font-si" : t.code === "ta" ? "font-ta" : ""}`}>{t.meta.native}</span>
                      <span className="text-[10px] uppercase tracking-wider text-ink-faint">{t.meta.code}</span>
                      {t.request && <StatusPill status={t.request.status} />}
                    </div>
                    <span className="text-[12px] font-semibold tabular-nums text-navy-800">{t.progress}%</span>
                  </div>
                  <div className="mt-2"><Progress value={t.progress} tone={t.eligible ? "success" : "navy"} /></div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[10.5px] text-ink-subtle">
                      {t.lessons}/{ALL_LESSONS.length} lessons · {t.quizPassed ? `assessment ${t.score}%` : "assessment not passed"}
                    </p>
                    {t.eligible && !blockedByStatus ? (
                      <CertificateRequestButton language={t.code} size="sm" label={t.request?.status === "rejected" ? "Request again" : "Request certificate"} />
                    ) : (
                      <span className="text-[10.5px] text-ink-faint">
                        {t.request?.status === "pending"
                          ? "Waiting for administrator review"
                          : t.request?.status === "approved"
                            ? "Certificate issued"
                            : t.eligible
                              ? "Ready"
                              : "Not eligible yet"}
                      </span>
                    )}
                  </div>
                  {t.request?.status === "rejected" && (
                    <div className="mt-2 rounded-md border border-red-100 bg-red-50 px-2.5 py-2">
                      <p className="text-[10.5px] font-medium text-red-700">Rejected: {t.request.rejectionReason}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <div className="space-y-4">
          {pending.length > 0 && (
            <Card className="border-amber-200 bg-amber-50/50 p-5">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-amber-600" />
                <p className="text-[13px] font-semibold text-amber-900">Request pending approval</p>
              </div>
              <p className="mt-1.5 text-[12px] leading-5 text-amber-800/80">
                Submitted {formatDate(pending[0].requestedAt, true)} for the {LANGUAGES.find((l) => l.code === pending[0].language)?.label} track.
                An administrator reviews it in the certificate management screen.
              </p>
              <p className="mt-2 text-[10.5px] text-amber-700/70">Demo tip: switch to the administrator account to approve it.</p>
            </Card>
          )}

          {rejected.length > 0 && !pending.length && (
            <Card className="border-red-200 bg-red-50/40 p-5">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-600" />
                <p className="text-[13px] font-semibold text-red-800">Request not approved</p>
              </div>
              <p className="mt-1.5 text-[12px] leading-5 text-red-700/90">
                Reason: {rejected[0].rejectionReason}
              </p>
              <p className="mt-1 text-[10.5px] text-red-600/70">Requested {formatDate(rejected[0].requestedAt)}. You can request again when ready.</p>
            </Card>
          )}

          <Card className="p-5">
            <h3 className="flex items-center gap-1.5 text-[12.5px] font-semibold text-navy-900">
              <FileCheck2 className="h-4 w-4 text-navy-600" /> How approval works
            </h3>
            <ol className="mt-2.5 space-y-2 text-[11.5px] leading-5 text-ink-muted">
              <li className="flex gap-2"><span className="font-semibold text-navy-500">1</span> Finish every lesson and pass the assessment in one language track.</li>
              <li className="flex gap-2"><span className="font-semibold text-navy-500">2</span> Request the certificate. The request becomes Pending.</li>
              <li className="flex gap-2"><span className="font-semibold text-navy-500">3</span> An administrator approves or rejects it with a reason.</li>
              <li className="flex gap-2"><span className="font-semibold text-navy-500">4</span> An approved certificate has a PDF, an ID and a QR verification link.</li>
            </ol>
            <div className="mt-3 flex items-start gap-2 rounded-md border border-line bg-[#fbfcfe] px-2.5 py-2">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
              <p className="text-[10px] leading-4 text-ink-subtle">
                Certificates are demonstration artefacts. They are not accredited qualifications.
              </p>
            </div>
          </Card>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="border-b border-line px-5 py-3.5">
          <h3 className="text-[13px] font-semibold text-navy-900">Request history</h3>
        </div>
        {requests.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={<Award className="h-5 w-5" />}
              title="No certificate requests yet"
              description="Complete the course in one language track to become eligible, then request your certificate here."
              action={<LinkButton href="/learn/ai-fundamentals" variant="secondary" size="sm">Continue learning</LinkButton>}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[12px]">
              <thead className="table-head">
                <tr>
                  <th className="px-5 py-2.5">Course</th>
                  <th className="px-5 py-2.5">Language</th>
                  <th className="px-5 py-2.5">Requested</th>
                  <th className="px-5 py-2.5">Score</th>
                  <th className="px-5 py-2.5">Status</th>
                  <th className="px-5 py-2.5">Certificate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {requests.map((r) => (
                  <tr key={r.id} className="hover:bg-[#fbfcfe]">
                    <td className="px-5 py-3 font-medium text-ink">{r.courseTitle}</td>
                    <td className="px-5 py-3 text-ink-muted">{LANGUAGES.find((l) => l.code === r.language)?.label}</td>
                    <td className="px-5 py-3 text-ink-muted">{formatDate(r.requestedAt)}</td>
                    <td className="px-5 py-3 text-ink-muted">{r.quizScore}%</td>
                    <td className="px-5 py-3"><StatusPill status={r.status} /></td>
                    <td className="px-5 py-3">
                      {r.status === "approved" && r.certificateId ? (
                        <Link href={`/verify/${r.certificateId}`} className="flex items-center gap-1 font-medium text-navy-700 hover:underline">
                          {r.certificateId} <ArrowRight className="h-3 w-3" />
                        </Link>
                      ) : r.status === "rejected" ? (
                        <span className="text-[11px] text-red-600">{r.rejectionReason}</span>
                      ) : (
                        <span className="text-ink-faint">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <p className="flex items-center gap-1.5 text-[10.5px] text-ink-faint">
        <CheckCircle2 className="h-3 w-3 text-teal-600" /> Eligibility and requests are stored in the shared local demo store, not in browser storage.
      </p>
    </div>
  );
}

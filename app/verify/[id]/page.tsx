import Link from "next/link";
import { CheckCircle2, ShieldAlert, ShieldCheck, XCircle } from "lucide-react";
import { Badge, Card, Logo } from "@/components/ui";
import { VerifyLookup } from "@/components/verify-lookup";
import { getDb } from "@/lib/db";
import { formatDate } from "@/lib/server";
import { languageName } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function VerifyCertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cert = getDb().certificates.find((c) => c.id.toUpperCase() === decodeURIComponent(id).toUpperCase());

  return (
    <div className="min-h-screen bg-[#fafbfd]">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-[900px] items-center justify-between px-5">
          <Link href="/" aria-label="Ai4All home"><Logo /></Link>
          <Badge tone="warning">Public verification</Badge>
        </div>
      </header>

      <main className="mx-auto max-w-[900px] px-5 py-12">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-navy-50 text-navy-700">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">Certificate verification</h1>
          <p className="mx-auto mt-1.5 max-w-[520px] text-[13px] leading-6 text-ink-muted">
            This page reads the certificate record from the Ai4All demonstration store. The result shows whether an
            approved certificate exists for the identifier you scanned.
          </p>
        </div>

        {cert ? (
          <Card className="overflow-hidden p-0">
            <div className="flex items-center gap-3 border-b border-emerald-100 bg-emerald-50 px-6 py-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[14px] font-semibold text-emerald-900">Valid certificate</p>
                <p className="text-[11.5px] text-emerald-700">The identifier matches an approved Ai4All demonstration certificate.</p>
              </div>
            </div>
            <div className="grid gap-6 p-6 md:grid-cols-[1.15fr_1fr]">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Certificate identifier</p>
                <p className="font-mono text-[15px] font-medium text-navy-900">{cert.id}</p>

                <p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Recipient (demonstration name)</p>
                <p className="text-[16px] font-semibold text-navy-900">{cert.studentName}</p>

                <p className="mt-4 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Course</p>
                <p className="text-[14px] font-medium text-navy-900">{cert.courseTitle}</p>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Issue date</p>
                    <p className="text-[12.5px] text-ink-muted">{formatDate(cert.issuedAt)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Assessment</p>
                    <p className="text-[12.5px] text-ink-muted">{cert.quizScore}% · Passed</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Language track</p>
                    <p className="text-[12.5px] text-ink-muted">{languageName(cert.language)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Status</p>
                    <p className="text-[12.5px] font-medium text-emerald-700">Approved</p>
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-line bg-[#fbfcfe] p-4">
                <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-navy-900">
                  <ShieldAlert className="h-3.5 w-3.5 text-amber-500" /> Demonstration label
                </p>
                <p className="mt-1.5 text-[11px] leading-5 text-ink-subtle">
                  This is a synthetic certificate from the Ai4All interactive prototype. It is not an accredited
                  academic qualification and does not represent a real student record.
                </p>
                <div className="mt-3 border-t border-line pt-2.5 text-[10.5px] leading-5 text-ink-faint">
                  Verification checks the shared local store. A production system would use a signed, durable
                  certificate registry.
                </div>
                <p className="mt-3 text-[10px] uppercase tracking-wider text-ink-faint">Completion date</p>
                <p className="text-[12px] text-ink-muted">{formatDate(cert.completionDate)}</p>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="overflow-hidden p-0">
            <div className="flex items-center gap-3 border-b border-red-100 bg-red-50 px-6 py-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-500 text-white">
                <XCircle className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[14px] font-semibold text-red-800">Certificate not found</p>
                <p className="text-[11.5px] text-red-600">No approved record matches “{decodeURIComponent(id)}”.</p>
              </div>
            </div>
            <div className="p-6">
              <p className="text-[12.5px] leading-6 text-ink-muted">
                Check the identifier and try again. A certificate becomes verifiable only after an administrator
                approves the student request.
              </p>
            </div>
          </Card>
        )}

        <div className="mt-6 rounded-xl border border-line bg-white p-5">
          <p className="mb-2 text-[12px] font-semibold text-navy-900">Verify another certificate</p>
          <VerifyLookup defaultValue={cert ? "" : decodeURIComponent(id)} />
          <p className="mt-2 text-[10.5px] text-ink-faint">
            Sample identifiers from the seeded data: AI4ALL-2026-0142, AI4ALL-2026-0118, AI4ALL-2026-0121.
          </p>
        </div>

        <p className="mt-6 text-center text-[11px] text-ink-faint">
          <Link href="/" className="hover:text-navy-800">Return to the Ai4All website</Link>
        </p>
      </main>
    </div>
  );
}

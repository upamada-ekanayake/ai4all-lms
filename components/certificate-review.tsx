"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Filter,
  Loader2,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { Badge, Button, Card, Input, Progress, StatusPill } from "./ui";
import { useToast } from "./toast";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";

export interface ReviewRow {
  id: string;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  language: string;
  languageName: string;
  progress: number;
  lessonsDone: number;
  lessonTotal: number;
  quizScore: number;
  bestScore: number | null;
  quizPassed: boolean;
  warnings: number;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
  certificateId?: string;
  rejectionReason?: string;
  decidedAt?: string;
  decidedBy?: string;
  batch: string;
}

type StatusFilter = "all" | "pending" | "approved" | "rejected";

export function CertificateReview({ rows }: { rows: ReviewRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("pending");
  const [language, setLanguage] = useState("all");
  const [selected, setSelected] = useState<ReviewRow | null>(rows.find((r) => r.status === "pending") ?? null);
  const [busy, setBusy] = useState(false);
  const [rejectMode, setRejectMode] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [confirmApprove, setConfirmApprove] = useState(false);

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      const matchStatus = status === "all" || r.status === status;
      const matchLang = language === "all" || r.language === language;
      const q = query.trim().toLowerCase();
      const matchQuery = !q || r.studentName.toLowerCase().includes(q) || r.studentEmail.toLowerCase().includes(q) || (r.certificateId ?? "").toLowerCase().includes(q);
      return matchStatus && matchLang && matchQuery;
    });
  }, [rows, status, language, query]);

  const counts = {
    pending: rows.filter((r) => r.status === "pending").length,
    approved: rows.filter((r) => r.status === "approved").length,
    rejected: rows.filter((r) => r.status === "rejected").length,
    all: rows.length,
  };

  async function decide(decision: "approve" | "reject"): Promise<boolean> {
    if (!selected) return false;
    if (decision === "reject" && reason.trim().length < 3) {
      setError("Add a short reason so the student understands the decision.");
      return false;
    }
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/certificates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ requestId: selected.id, decision, reason: reason.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "The decision could not be saved.");
      return false;
    }
    toast(decision === "approve" ? "Certificate approved and issued" : "Request rejected. The student has been notified.");
    const decidedAt = new Date().toISOString();
    setSelected(
      decision === "approve"
        ? { ...selected, status: "approved", certificateId: data.certificateId, decidedAt, decidedBy: "You" }
        : { ...selected, status: "rejected", rejectionReason: reason.trim(), decidedAt, decidedBy: "You" },
    );
    setStatus(decision === "approve" ? "approved" : "rejected");
    setRejectMode(false);
    setReason("");
    setConfirmApprove(false);
    router.refresh();
    return true;
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <Card className="overflow-hidden p-0">
        <div className="border-b border-line p-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search student, email or certificate ID"
                className="pl-9"
                aria-label="Search certificate requests"
              />
            </div>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="input h-10 w-auto min-w-[130px]"
              aria-label="Filter by language"
            >
              <option value="all">All languages</option>
              <option value="en">English</option>
              <option value="si">Sinhala</option>
              <option value="ta">Tamil</option>
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {(["pending", "approved", "rejected", "all"] as StatusFilter[]).map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11.5px] font-medium capitalize transition-colors",
                  status === s ? "bg-navy-800 text-white" : "bg-[#f7f9fc] text-ink-muted hover:bg-navy-50",
                )}
              >
                {s}
                <span className={cn("rounded px-1 text-[10px]", status === s ? "bg-white/15" : "bg-white text-ink-subtle")}>{counts[s]}</span>
              </button>
            ))}
            <span className="ml-auto flex items-center gap-1 text-[10.5px] text-ink-faint">
              <Filter className="h-3 w-3" /> {filtered.length} shown
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-[12px]">
            <thead className="table-head">
              <tr>
                <th className="px-3 py-2.5">Student</th>
                <th className="px-3 py-2.5">Course / language</th>
                <th className="px-3 py-2.5">Course completion</th>
                <th className="px-3 py-2.5">Assessment</th>
                <th className="px-3 py-2.5">Requested</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => {
                    setSelected(r);
                    setRejectMode(false);
                    setReason("");
                    setError("");
                  }}
                  className={cn("cursor-pointer hover:bg-[#fbfcfe]", selected?.id === r.id && "bg-navy-50/60")}
                >
                  <td className="px-3 py-3">
                    <p className="font-medium text-ink">{r.studentName}</p>
                    <p className="truncate text-[10.5px] text-ink-faint">{r.studentEmail}</p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="text-ink-muted">{r.courseTitle}</p>
                    <p className="text-[10.5px] text-ink-faint">{r.languageName}</p>
                  </td>
                  <td className="px-3 py-3">
                    <div className="w-20">
                      <Progress value={r.progress} tone={r.progress >= 100 ? "success" : "navy"} />
                      <p className="mt-1 whitespace-nowrap text-[10px] text-ink-faint">{r.progress}% · {r.lessonsDone}/{r.lessonTotal}</p>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-medium tabular-nums text-ink">{r.quizScore}%</p>
                    <p className="text-[10px] text-ink-faint">at request</p>
                    {r.bestScore !== null && r.bestScore !== r.quizScore && (
                      <p className="text-[10px] text-ink-muted">now {r.bestScore}%</p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-ink-muted">{formatDate(r.requestedAt)}</td>
                  <td className="px-3 py-3"><StatusPill status={r.status} /></td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[12px] text-ink-subtle">
                    No requests match this filter. Pending requests appear here as soon as a student requests a certificate.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="space-y-4">
        {selected ? (
          <Card className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-faint">Certificate request</p>
                <h3 className="mt-1 text-[17px] font-semibold text-navy-900">{selected.studentName}</h3>
                <p className="text-[11.5px] text-ink-subtle">{selected.studentEmail}</p>
              </div>
              <StatusPill status={selected.status} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-line bg-[#fbfcfe] p-3">
              <div>
                <p className="text-[10px] text-ink-faint">Course</p>
                <p className="text-[11.5px] font-medium text-ink">{selected.courseTitle}</p>
              </div>
              <div>
                <p className="text-[10px] text-ink-faint">Language track</p>
                <p className="text-[11.5px] font-medium text-ink">{selected.languageName}</p>
              </div>
              <div>
                <p className="text-[10px] text-ink-faint">Batch</p>
                <p className="text-[11.5px] font-medium text-ink">{selected.batch}</p>
              </div>
              <div>
                <p className="text-[10px] text-ink-faint">Requested</p>
                <p className="text-[11.5px] font-medium text-ink">{formatDate(selected.requestedAt)}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              <div>
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="text-ink-subtle">Course progress</span>
                  <span className="font-semibold text-navy-800">{selected.progress}%</span>
                </div>
                <Progress value={selected.progress} tone={selected.progress >= 100 ? "success" : "navy"} />
                <p className="mt-1 text-[10px] text-ink-faint">{selected.lessonsDone} of {selected.lessonTotal} lessons completed</p>
              </div>
              <div className="flex items-center justify-between rounded-md border border-line px-2.5 py-2 text-[11px]">
                <span className="text-ink-subtle">Assessment score at request</span>
                <span className={cn("font-semibold", selected.quizScore >= 60 ? "text-emerald-700" : "text-red-600")}>
                  {selected.quizScore}% {selected.quizScore >= 60 ? "· Passed" : "· Not passed"}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md border border-line px-2.5 py-2 text-[11px]">
                <span className="text-ink-subtle">Current best score</span>
                <span className={cn("font-semibold", selected.quizPassed ? "text-emerald-700" : "text-ink-muted")}>
                  {selected.bestScore !== null ? `${selected.bestScore}%` : "—"} {selected.quizPassed ? "· Passed" : ""}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-md border border-line px-2.5 py-2 text-[11px]">
                <span className="text-ink-subtle">Tab-switch warnings</span>
                <span className={cn("font-semibold", selected.warnings > 0 ? "text-amber-600" : "text-ink-muted")}>{selected.warnings}</span>
              </div>
            </div>

            {selected.status === "pending" ? (
              <div className="mt-4 border-t border-line pt-4">
                {rejectMode ? (
                  <div>
                    <label className="label" htmlFor="reason">Rejection reason</label>
                    <textarea
                      id="reason"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={3}
                      placeholder="e.g. Assessment result does not meet the 60% pass mark."
                      className="w-full rounded-lg border border-line px-3 py-2 text-[12px] focus:border-navy-400 focus:outline-none focus:ring-2 focus:ring-navy-100"
                    />
                    <div className="mt-2 flex gap-2">
                      <Button variant="danger" size="sm" onClick={() => decide("reject")} disabled={busy}>
                        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />} Confirm rejection
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => { setRejectMode(false); setError(""); }}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Button variant="teal" size="md" className="flex-1" onClick={() => setConfirmApprove(true)} disabled={busy}>
                      <Check className="h-4 w-4" /> Approve
                    </Button>
                    <Button variant="secondary" size="md" className="flex-1" onClick={() => setRejectMode(true)}>
                      <X className="h-4 w-4" /> Reject
                    </Button>
                  </div>
                )}
                {error && <p className="mt-2 text-[11px] text-red-600">{error}</p>}
                <p className="mt-2 text-[10px] leading-4 text-ink-faint">
                  Approval creates a certificate ID and unlocks the PDF immediately. The student sees the decision on their next page load.
                </p>
              </div>
            ) : (
              <div className="mt-4 border-t border-line pt-4">
                {selected.status === "approved" && selected.certificateId ? (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                    <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-emerald-800">
                      <ShieldCheck className="h-3.5 w-3.5" /> Approved {selected.decidedAt ? formatDate(selected.decidedAt) : ""}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-emerald-700">{selected.certificateId}</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <a href={`/api/certificates/${selected.certificateId}/pdf`} className="inline-flex items-center gap-1 text-[11px] font-medium text-navy-700 hover:underline">
                        <Download className="h-3 w-3" /> Download PDF
                      </a>
                      <a href={`/verify/${selected.certificateId}`} target="_blank" className="inline-flex items-center gap-1 text-[11px] font-medium text-navy-700 hover:underline">
                        <ExternalLink className="h-3 w-3" /> Verification page
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-red-100 bg-red-50 p-3">
                    <p className="flex items-center gap-1.5 text-[11.5px] font-medium text-red-700">
                      <XCircle className="h-3.5 w-3.5" /> Rejected {selected.decidedAt ? formatDate(selected.decidedAt) : ""}
                    </p>
                    <p className="mt-1 text-[11px] text-red-600">Reason: {selected.rejectionReason}</p>
                  </div>
                )}
                <p className="mt-2 text-[10px] text-ink-faint">Reviewed by {selected.decidedBy ?? "an administrator"}.</p>
              </div>
            )}
          </Card>
        ) : (
          <Card className="p-6 text-center">
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-navy-50 text-navy-500">
              <Award className="h-5 w-5" />
            </span>
            <p className="mt-3 text-[13px] font-semibold text-navy-900">Select a request</p>
            <p className="mt-1 text-[11.5px] leading-5 text-ink-subtle">
              Choose a row to review the student&apos;s progress and make a decision.
            </p>
          </Card>
        )}

        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-navy-900">
            <Clock className="h-3.5 w-3.5 text-amber-500" /> Workflow note
          </p>
          <p className="mt-1 text-[10.5px] leading-5 text-ink-subtle">
            Decisions are saved immediately. Switch to the student account or refresh the page to confirm the new
            status.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge tone="warning">{counts.pending} pending</Badge>
            <Badge tone="success">{counts.approved} approved</Badge>
            <Badge tone="danger">{counts.rejected} rejected</Badge>
          </div>
        </Card>
      </div>

      {confirmApprove && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4" role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="approve-title"
            className="w-full max-w-[460px] rounded-xl border border-line bg-white p-5 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <h3 id="approve-title" className="text-[16px] font-semibold text-navy-950">Approve and issue certificate?</h3>
                <p className="mt-1 text-[11.5px] leading-5 text-ink-subtle">
                  Check the record before you issue a certificate. This action creates the PDF and public verification record.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-line bg-[#fbfcfe] p-3">
              <div className="col-span-2">
                <p className="text-[10px] text-ink-faint">Student</p>
                <p className="text-[12.5px] font-medium text-ink">{selected.studentName}</p>
              </div>
              <div>
                <p className="text-[10px] text-ink-faint">Course</p>
                <p className="text-[11.5px] font-medium text-ink">{selected.courseTitle}</p>
              </div>
              <div>
                <p className="text-[10px] text-ink-faint">Language track</p>
                <p className="text-[11.5px] font-medium text-ink">{selected.languageName}</p>
              </div>
              <div>
                <p className="text-[10px] text-ink-faint">Learning completion</p>
                <p className="text-[11.5px] font-medium text-ink">{selected.progress}% · {selected.lessonsDone}/{selected.lessonTotal} lessons</p>
              </div>
              <div>
                <p className="text-[10px] text-ink-faint">Assessment score</p>
                <p className="text-[11.5px] font-medium text-ink">{selected.quizScore}% · {selected.quizPassed ? "Passed" : "Not passed"}</p>
              </div>
              <div className="col-span-2 flex items-center justify-between rounded-md border border-line bg-white px-2.5 py-2">
                <span className="text-[10.5px] text-ink-subtle">Eligibility</span>
                {selected.progress >= 100 && selected.lessonsDone >= selected.lessonTotal && selected.quizPassed ? (
                  <span className="text-[11px] font-semibold text-emerald-700">Eligible</span>
                ) : (
                  <span className="text-[11px] font-semibold text-red-600">Not eligible</span>
                )}
              </div>
            </div>

            {error && <p className="mt-2 text-[11px] text-red-600">{error}</p>}
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="secondary" size="sm" onClick={() => setConfirmApprove(false)} disabled={busy}>
                Cancel
              </Button>
              <Button
                variant="teal"
                size="sm"
                onClick={() => void decide("approve")}
                disabled={busy || selected.progress < 100 || selected.lessonsDone < selected.lessonTotal || !selected.quizPassed}
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                {busy ? "Issuing…" : "Approve and issue certificate"}
              </Button>
            </div>
            <p className="mt-2 text-right text-[10px] text-ink-faint">Eligibility is checked again on the server.</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function ReviewLegend() {
  return (
    <p className="flex items-center gap-1.5 text-[10.5px] text-ink-faint">
      <CheckCircle2 className="h-3 w-3 text-teal-600" /> Course completion and assessment score are shown separately.
    </p>
  );
}


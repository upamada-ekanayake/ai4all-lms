import { Ban, Award, ShieldCheck } from "lucide-react";
import { formatDate } from "@/lib/server";

export function CertificatePreview({
  studentName,
  courseTitle,
  certificateId,
  issuedAt,
  compact = false,
}: {
  studentName: string;
  courseTitle: string;
  certificateId: string;
  issuedAt: string;
  compact?: boolean;
}) {
  return (
    <div className="relative overflow-hidden rounded-xl bg-navy-950">
      <div className="pointer-events-none absolute inset-0 opacity-[0.13]">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-teal-300" />
        <div className="absolute -right-4 -top-4 h-36 w-36 rounded-full border border-teal-300" />
        <div className="absolute -left-20 bottom-0 h-52 w-52 rounded-full border border-white/40" />
      </div>
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-3.5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-500/90 text-white">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none">
              <path d="M6 17.5 12 5.5l6 12" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M8.7 13.5h6.6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </span>
          <span className="text-[13px] font-semibold tracking-[-0.02em] text-white">Ai4All</span>
        </div>
        <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-teal-300">Certificate of completion</span>
      </div>
      <div className={`px-6 ${compact ? "py-5" : "py-7"}`}>
        <p className="text-[10px] text-white/45">This certificate is presented to</p>
        <p className={`mt-1 font-semibold tracking-[-0.02em] text-white ${compact ? "text-[20px]" : "text-[28px]"}`}>{studentName}</p>
        <div className="mt-2.5 h-px w-40 bg-teal-400/70" />
        <p className="mt-4 text-[10px] text-white/45">for successfully completing</p>
        <p className={`font-medium text-white ${compact ? "text-[14px]" : "text-[18px]"}`}>{courseTitle}</p>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[9px] uppercase tracking-wider text-white/35">Certificate ID</p>
            <p className="font-mono text-[11px] text-teal-200">{certificateId}</p>
            <p className="mt-2 text-[9px] text-white/35">Issued {formatDate(issuedAt)}</p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-2">
            <ShieldCheck className="h-4 w-4 text-teal-300" />
            <div>
              <p className="text-[9.5px] font-medium text-white/80">QR verification</p>
              <p className="text-[8.5px] text-white/40">Scan the PDF to confirm</p>
            </div>
          </div>
        </div>
        <p className="mt-5 flex items-center gap-1.5 text-[8.5px] uppercase tracking-[0.14em] text-white/30">
          <Ban className="h-2.5 w-2.5" /> Demonstration certificate · Not an accredited qualification
        </p>
      </div>
    </div>
  );
}

export function CertificateSeal({ label = "Ai4All" }: { label?: string }) {
  return (
    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-teal-200 bg-teal-50 text-teal-700">
      <Award className="h-5 w-5" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

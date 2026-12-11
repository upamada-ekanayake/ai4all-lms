"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  ChevronDown,
  ClipboardCheck,
  Mail,
  Search,
  Users,
} from "lucide-react";
import { Avatar, Badge, Card, Input, Progress, StatusPill } from "./ui";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";

export interface StudentRow {
  id: string;
  name: string;
  email: string;
  batch: string;
  language: string;
  progress: number;
  lessonsDone: number;
  quizScore: number | null;
  quizPassed: boolean;
  warnings: number;
  status: "active" | "inactive";
  joinedAt: string;
  certificates: number;
  pendingRequest: boolean;
}

export function StudentTable({ rows, batches }: { rows: StudentRow[]; batches: { id: string; name: string }[] }) {
  const [query, setQuery] = useState("");
  const [batch, setBatch] = useState("all");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      const matchQ = !q || r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q);
      const matchB = batch === "all" || r.batch === batches.find((b) => b.id === batch)?.name;
      return matchQ && matchB;
    });
  }, [rows, query, batch, batches]);

  return (
    <Card className="overflow-hidden p-0">
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-faint" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or email" className="pl-9" aria-label="Search students" />
        </div>
        <select value={batch} onChange={(e) => setBatch(e.target.value)} className="input h-10 w-auto min-w-[170px]" aria-label="Filter by batch">
          <option value="all">All batches</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
        <span className="text-[11px] text-ink-faint">{filtered.length} students</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-[12px]">
          <thead className="table-head">
            <tr>
              <th className="px-4 py-2.5">Student</th>
              <th className="px-4 py-2.5">Batch</th>
              <th className="px-4 py-2.5">Language</th>
              <th className="px-4 py-2.5">Progress</th>
              <th className="px-4 py-2.5">Assessment</th>
              <th className="px-4 py-2.5">Status</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filtered.map((r) => (
              <Fragment key={r.id}>
                <tr className="hover:bg-[#fbfcfe]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={r.name} size="sm" />
                      <div>
                        <p className="font-medium text-ink">{r.name}</p>
                        <p className="text-[10.5px] text-ink-faint">{r.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-muted">{r.batch}</td>
                  <td className="px-4 py-3 text-ink-muted">{r.language}</td>
                  <td className="px-4 py-3">
                    <div className="w-28">
                      <div className="mb-1 flex justify-between text-[10px] text-ink-faint">
                        <span>{r.lessonsDone}/6</span>
                        <span className="font-medium text-ink-muted">{r.progress}%</span>
                      </div>
                      <Progress value={r.progress} tone={r.progress >= 100 ? "success" : "navy"} />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {r.quizScore !== null ? (
                      <span className={cn("text-[11.5px] font-medium", r.quizPassed ? "text-emerald-700" : "text-red-600")}>
                        {r.quizScore}% {r.quizPassed ? "· Passed" : "· Failed"}
                      </span>
                    ) : (
                      <span className="text-[11px] text-ink-faint">Not taken</span>
                    )}
                  </td>
                  <td className="px-4 py-3"><StatusPill status={r.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setExpanded(expanded === r.id ? null : r.id)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-navy-700 hover:underline"
                      aria-expanded={expanded === r.id}
                    >
                      Details <ChevronDown className={cn("h-3 w-3 transition-transform", expanded === r.id && "rotate-180")} />
                    </button>
                  </td>
                </tr>
                {expanded === r.id && (
                  <tr className="bg-[#fbfcfe]">
                    <td colSpan={7} className="px-4 py-4">
                      <div className="grid gap-4 md:grid-cols-4">
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-ink-faint">Joined</p>
                          <p className="text-[11.5px] text-ink">{formatDate(r.joinedAt)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-ink-faint">Certificates</p>
                          <p className="flex items-center gap-1 text-[11.5px] text-ink"><Award className="h-3 w-3 text-teal-600" /> {r.certificates} issued</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-ink-faint">Quiz warnings</p>
                          <p className={cn("text-[11.5px]", r.warnings ? "text-amber-600" : "text-ink")}>{r.warnings} recorded</p>
                        </div>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-ink-faint">Certificate request</p>
                          <p className="text-[11.5px] text-ink capitalize">{r.pendingRequest ? "Pending review" : r.certificates ? "Approved" : "None"}</p>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-2.5">
                        <span className="flex items-center gap-1 text-[10.5px] text-ink-subtle"><Mail className="h-3 w-3" /> {r.email}</span>
                        <span className="flex items-center gap-1 text-[10.5px] text-ink-subtle"><ClipboardCheck className="h-3 w-3" /> Best score: {r.quizScore !== null ? `${r.quizScore}%` : "—"}</span>
                        {r.pendingRequest && <Badge tone="warning">Certificate awaiting review</Badge>}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[12px] text-ink-subtle">
                  <Users className="mx-auto mb-2 h-5 w-5 text-ink-faint" />
                  No students match this search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

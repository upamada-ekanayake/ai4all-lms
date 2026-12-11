import { Database, Info, Lock, Mail, Server, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Badge, Card, DemoTag } from "@/components/ui";
import { DemoReset } from "@/components/system-actions";
import { getDb } from "@/lib/db";
import { requireUser, formatDate } from "@/lib/server";
import { aiConfigured } from "@/lib/ai";
import { adminOverview } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireUser(["admin"]);
  const db = getDb();
  const stats = adminOverview(db);

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">System settings</h2>
          <Badge tone="warning">Prototype environment</Badge>
        </div>
        <p className="mt-1 text-[13px] text-ink-subtle">Local demonstration configuration and data controls.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-line px-5 py-3.5">
            <h3 className="text-[13px] font-semibold text-navy-900">System information</h3>
          </div>
          <div className="divide-y divide-line text-[12px]">
            {[
              ["Application", "Ai4All LMS prototype v1.0.0", <Server key="s" className="h-4 w-4" />],
              ["Stack", "Next.js 15 · React 19 · TypeScript · Tailwind CSS", <Server key="s2" className="h-4 w-4" />],
              ["Data store", "data/db.json (local JSON store)", <Database key="d" className="h-4 w-4" />],
              ["Seeded at", formatDate(db.seededAt, true), <Database key="d2" className="h-4 w-4" />],
              ["Users", `${db.users.length} accounts (${stats.students} students)`, <Users key="u" className="h-4 w-4" />],
              ["AI provider", aiConfigured() ? "Gemini configured (live)" : "Demonstration answers (no key)", <Sparkles key="a" className="h-4 w-4" />],
              ["Session", "Signed cookie · demonstration authentication", <Lock key="l" className="h-4 w-4" />],
            ].map(([label, value, icon]) => (
              <div key={String(label)} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                <span className="flex items-center gap-2 text-ink-muted"><span className="text-navy-500">{icon as React.ReactNode}</span>{label as string}</span>
                <span className="font-medium text-ink">{value as string}</span>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="border-red-100 p-5">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-red-500" />
              <p className="text-[13px] font-semibold text-navy-900">Reset demonstration data</p>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-5 text-ink-muted">
              Restores seeded users, progress, requests and certificates. Created requests and issued certificates are
              discarded. No project files are touched.
            </p>
            <div className="mt-3"><DemoReset /></div>
            <p className="mt-2 text-[10px] text-ink-faint">Confirmation is required. This control is for the local demonstration only.</p>
          </Card>

          <Card className="p-5">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-navy-900">
              <ShieldCheck className="h-4 w-4 text-teal-600" /> Security scope
            </p>
            <p className="mt-1.5 text-[11px] leading-5 text-ink-subtle">
              Sign-in is demonstration-level. Passwords are stored in plain text in the local seed file and sessions use
              a signed cookie. Do not use real credentials or personal data. Production authentication, email
              verification, SSO and password recovery are deferred.
            </p>
          </Card>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <h3 className="text-[13px] font-semibold text-navy-900">Future settings</h3>
          <DemoTag label="Preview only" />
        </div>
        <div className="grid gap-4 p-5 md:grid-cols-3">
          {[
            [Mail, "Email delivery", "Certificate notices by email, template management and delivery logs."],
            [Lock, "Single sign-on", "Institutional identity provider, group mapping and role sync."],
            [ShieldCheck, "Audit log", "Immutable records of approvals, sign-ins and data exports."],
          ].map(([Icon, title, body]) => (
            <div key={String(title)} className="rounded-lg border border-dashed border-line-strong bg-[#fbfcfe] p-4 opacity-90">
              <Icon className="h-4 w-4 text-ink-faint" />
              <p className="mt-2 text-[12px] font-medium text-ink-muted">{title as string}</p>
              <p className="mt-0.5 text-[10.5px] leading-4 text-ink-faint">{body as string}</p>
            </div>
          ))}
        </div>
        <div className="border-t border-line bg-[#fbfcfe] px-5 py-2.5">
          <p className="flex items-center gap-1.5 text-[10.5px] text-ink-faint">
            <Info className="h-3 w-3" /> These items are shown for context only. No control here saves or changes a setting.
          </p>
        </div>
      </Card>
    </div>
  );
}

import { Bot, CheckCircle2, KeyRound, Languages, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { Badge, Card, DemoTag } from "@/components/ui";
import { AiStatusCheck } from "@/components/system-actions";
import { getDb } from "@/lib/db";
import { requireUser, formatDate } from "@/lib/server";
import { aiConfigured, GEMINI_MODEL } from "@/lib/ai";
import { QUIZ_TIME_LIMIT_SECONDS } from "@/lib/content";

export const dynamic = "force-dynamic";

export default async function AdminAiSettingsPage() {
  const admin = await requireUser(["admin"]);
  const db = getDb();
  const configured = aiConfigured();
  const aiAttemptsBlocked = db.attempts.reduce((sum, a) => sum + (a.active ? 0 : 0), 0);
  void aiAttemptsBlocked;

  const rows: { label: string; value: React.ReactNode; icon: React.ReactNode }[] = [
    { label: "Provider", value: "Google Gemini", icon: <Bot className="h-4 w-4" /> },
    { label: "Model", value: <span className="font-mono text-[11px]">{GEMINI_MODEL}</span>, icon: <Sparkles className="h-4 w-4" /> },
    {
      label: "API key",
      value: configured ? (
        <span className="flex items-center gap-1 text-emerald-700"><CheckCircle2 className="h-3.5 w-3.5" /> Configured (value hidden)</span>
      ) : (
        <span className="text-amber-700">Not configured</span>
      ),
      icon: <KeyRound className="h-4 w-4" />,
    },
    {
      label: "Active mode",
      value: configured ? <Badge tone="success">Live Gemini</Badge> : <Badge tone="warning">Demonstration answers</Badge>,
      icon: <Bot className="h-4 w-4" />,
    },
    { label: "Lesson context", value: "Enabled (course, module, lesson notes, language)", icon: <Languages className="h-4 w-4" /> },
    { label: "Assessment lock", value: `Enforced server-side during active attempts (${Math.round(QUIZ_TIME_LIMIT_SECONDS / 60)} min + grace)`, icon: <Lock className="h-4 w-4" /> },
    { label: "Retrieval (RAG)", value: "Not implemented — deferred to production", icon: <ShieldCheck className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">AI assistant settings</h2>
          <DemoTag label="Read-only" />
        </div>
        <p className="mt-1 text-[13px] text-ink-subtle">
          Configuration state for the lesson-aware learning assistant. Secret values are never displayed.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-line px-5 py-3.5">
            <h3 className="text-[13px] font-semibold text-navy-900">Configuration</h3>
          </div>
          <div className="divide-y divide-line">
            {rows.map((row) => (
              <div key={row.label} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                <div className="flex items-center gap-2 text-[12px] text-ink-muted">
                  <span className="text-navy-500">{row.icon}</span>
                  {row.label}
                </div>
                <div className="text-[12px] font-medium text-ink">{row.value}</div>
              </div>
            ))}
          </div>
          <div className="border-t border-line bg-[#fbfcfe] px-5 py-3">
            <AiStatusCheck />
          </div>
        </Card>

        <div className="space-y-4">
          <Card className={`p-5 ${configured ? "border-emerald-200 bg-emerald-50/40" : "border-amber-200 bg-amber-50/40"}`}>
            <p className="text-[13px] font-semibold text-navy-900">
              {configured ? "Live responses are enabled" : "Demonstration mode is active"}
            </p>
            <p className="mt-1.5 text-[11.5px] leading-5 text-ink-muted">
              {configured
                ? "The assistant sends the selected lesson notes, language and recent messages to Gemini. If a request fails, a clearly labelled demonstration answer is shown and the rest of the prototype continues."
                : "No GEMINI_API_KEY is set. The assistant returns predefined educational answers from the demonstration library. Responses are labelled “Demo mode”, never presented as live AI."}
            </p>
            <p className="mt-2 rounded-md border border-line bg-white px-2.5 py-2 text-[10.5px] leading-4 text-ink-subtle">
              To enable live responses, set <span className="font-mono">GEMINI_API_KEY</span> in <span className="font-mono">.env.local</span> and restart the server.
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-[11.5px] font-semibold text-navy-900">Scope guardrails</p>
            <ul className="mt-2 space-y-1.5 text-[10.5px] leading-5 text-ink-subtle">
              <li>• The assistant answers as a tutor for the current lesson.</li>
              <li>• It should say when it is unsure and must not invent course facts.</li>
              <li>• No student personal data is sent to the model.</li>
              <li>• AI requests are rejected with HTTP 423 during an active quiz.</li>
            </ul>
          </Card>

          <p className="text-[10px] text-ink-faint">Signed in as {admin.name} · checked {formatDate(new Date().toISOString(), true)}</p>
        </div>
      </div>
    </div>
  );
}

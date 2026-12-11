import Link from "next/link";
import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/ui";
import { LoginForm } from "@/components/login-form";
import { getDb } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getSessionUser();
  const demoUsers = getDb()
    .users.filter((u) => u.email.endsWith("@demo.ai4all.test"))
    .map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, title: u.title }));

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Ai4All home">
            <Logo />
          </Link>
          <Link href="/" className="text-[13px] font-medium text-ink-muted hover:text-navy-800">
            Back to website
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-12">
          <LoginForm demoUsers={demoUsers} initialUser={user?.role} />
        </div>

        <p className="text-center text-[11px] text-ink-faint">
          Demonstration authentication only. Do not use real credentials or personal data.
        </p>
      </div>

      <div className="relative hidden overflow-hidden bg-navy-950 lg:block">
        <div className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full border border-teal-400/20" />
        <div className="pointer-events-none absolute -right-8 -top-8 h-[280px] w-[280px] rounded-full border border-teal-400/15" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-teal-500/10 blur-3xl" />
        <div className="relative flex h-full flex-col justify-center px-14">
          <Sparkles className="h-5 w-5 text-teal-300" />
          <h2 className="mt-5 max-w-[400px] text-[32px] font-semibold leading-[1.15] tracking-[-0.03em] text-white">
            One learning space for every voice.
          </h2>
          <p className="mt-4 max-w-[380px] text-[14px] leading-7 text-white/55">
            Explore the complete Ai4All journey: guided lessons in three languages, an AI study assistant, and a
            certificate workflow that reaches a real approval decision.
          </p>
          <div className="mt-10 space-y-3">
            {[
              "Switch between student, instructor and administrator in one click",
              "Progress, quiz results and certificates are stored in one shared demo store",
              "No live AI key needed: the assistant falls back to a labelled demo mode",
            ].map((line) => (
              <div key={line} className="flex items-start gap-3 text-[13px] text-white/70">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                {line}
              </div>
            ))}
          </div>
          <div className="mt-12 flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-[11.5px] text-white/45">
            <ShieldCheck className="h-4 w-4 shrink-0 text-teal-400" />
            Synthetic accounts. Simplified security for demonstration purposes.
          </div>
        </div>
      </div>
    </div>
  );
}

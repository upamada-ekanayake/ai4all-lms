"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  Bot,
  ChevronRight,
  FlaskConical,
  Loader2,
  LogOut,
  RotateCcw,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { Avatar } from "./ui";
import { useToast } from "./toast";
import { cn } from "@/lib/cn";
import type { Role } from "@/lib/types";

const ACCOUNTS: { id: string; role: Role; name: string; label: string }[] = [
  { id: "u-student", role: "student", name: "Amara Silva", label: "New learner" },
  { id: "u-learner", role: "student", name: "Dinuka Jayasuriya", label: "Learner in progress" },
  { id: "u-eligible", role: "student", name: "Nethmi Rajapaksa", label: "Ready to request" },
  { id: "u-pending", role: "student", name: "Kavindu Fernando", label: "Request pending" },
  { id: "u-approved", role: "student", name: "Ishara Weerasinghe", label: "Certificate approved" },
  { id: "u-instructor", role: "instructor", name: "Dr. Nadeesha Perera", label: "Instructor" },
  { id: "u-admin", role: "admin", name: "Rohan Wickramasinghe", label: "Administrator" },
];

export function DemoTools({ user }: { user: { id: string; name: string; role: Role } }) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState("");

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function switchAccount(id: string) {
    setBusy(id);
    const res = await fetch("/api/auth/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: id }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy("");
    if (!res.ok) {
      toast(data.error ?? "Could not switch account", "error");
      return;
    }
    const account = ACCOUNTS.find((a) => a.id === id);
    toast(`Signed in as ${account?.name ?? "demo account"}`);
    router.push(data.role === "admin" ? "/admin" : data.role === "instructor" ? "/instructor" : "/dashboard");
    router.refresh();
  }

  async function scenario(name: string, label: string) {
    setBusy(name);
    const res = await fetch("/api/demo/scenario", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scenario: name }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy("");
    if (!res.ok) {
      toast(data.error ?? "The scenario could not be prepared", "error");
      return;
    }
    toast(label);
    router.refresh();
  }

  async function reset() {
    if (!window.confirm("Restore all demonstration data to the seeded state? Your current scenario changes will be lost.")) return;
    setBusy("reset");
    const res = await fetch("/api/demo/reset", { method: "POST" });
    setBusy("");
    if (!res.ok) {
      toast("Reset failed", "error");
      return;
    }
    toast("Demonstration data restored");
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 hidden items-center gap-1.5 rounded-full border border-line bg-white/95 px-3 py-2 text-[11px] font-medium text-ink-muted shadow-lift backdrop-blur transition hover:text-navy-800 sm:flex"
        aria-label="Open presentation tools"
      >
        <FlaskConical className="h-3.5 w-3.5 text-teal-600" />
        Presentation tools
      </button>

      {open && (
        <div className="fixed inset-0 z-[60]">
          <div className="absolute inset-0 bg-navy-950/40" onClick={() => setOpen(false)} />
          <aside
            className="absolute inset-y-0 right-0 flex w-full max-w-[380px] flex-col bg-white shadow-lift"
            role="dialog"
            aria-label="Presentation tools"
          >
            <div className="flex items-start justify-between border-b border-line px-5 py-4">
              <div>
                <p className="flex items-center gap-1.5 text-[14px] font-semibold text-navy-900">
                  <FlaskConical className="h-4 w-4 text-teal-600" /> Presentation tools
                </p>
                <p className="mt-0.5 text-[11.5px] text-ink-subtle">Shortcuts for a guided demonstration.</p>
              </div>
              <button onClick={() => setOpen(false)} className="rounded p-1 text-ink-faint hover:bg-navy-50 hover:text-ink" aria-label="Close presentation tools">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 scroll-thin">
              <section>
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-ink-faint">Prepared scenarios</p>
                <div className="mt-2 space-y-1.5">
                  {[
                    { name: "in-progress", label: "Mid-course learner", body: "3 of 6 lessons complete, quiz not taken", icon: Sparkles },
                    { name: "eligible", label: "Ready for a certificate", body: "All lessons complete and quiz passed", icon: Award },
                    { name: "pending", label: "Certificate awaiting review", body: "A pending request for the administrator", icon: UserRound },
                    { name: "approved", label: "Certificate approved", body: "Approved request with a downloadable PDF", icon: Award },
                  ].map((s) => (
                    <button
                      key={s.name}
                      onClick={() => scenario(s.name, `${s.label} prepared`)}
                      disabled={busy !== ""}
                      className="flex w-full items-start gap-2.5 rounded-lg border border-line px-3 py-2 text-left transition hover:border-navy-200 hover:bg-navy-50/50 disabled:opacity-60"
                    >
                      <s.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-600" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12.5px] font-medium text-navy-900">{s.label}</span>
                        <span className="block text-[10.5px] leading-4 text-ink-subtle">{s.body}</span>
                      </span>
                      {busy === s.name ? <Loader2 className="mt-1 h-3.5 w-3.5 animate-spin text-ink-faint" /> : <ChevronRight className="mt-1 h-3.5 w-3.5 text-ink-faint" />}
                    </button>
                  ))}
                </div>
                {user.role !== "student" && (
                  <p className="mt-2 text-[10.5px] leading-4 text-amber-700">
                    Scenarios need a learner account. Switch to a student first.
                  </p>
                )}
              </section>

              <section>
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-ink-faint">Demo accounts</p>
                <div className="mt-2 space-y-0.5">
                  {ACCOUNTS.map((a) => (
                    <button
                      key={a.id}
                      onClick={() => switchAccount(a.id)}
                      disabled={busy !== ""}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-navy-50 disabled:opacity-60",
                        user.id === a.id && "bg-teal-50/60",
                      )}
                    >
                      <Avatar name={a.name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12px] font-medium text-ink">{a.name}</span>
                        <span className="block truncate text-[10.5px] text-ink-subtle">{a.label}</span>
                      </span>
                      {busy === a.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-ink-faint" />
                      ) : user.id === a.id ? (
                        <span className="text-[9px] font-semibold uppercase tracking-wide text-teal-700">Current</span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </section>

              <section>
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-ink-faint">Jump to</p>
                <div className="mt-2 grid gap-1.5">
                  <button onClick={() => router.push("/admin/certificates")} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-[12px] text-ink-muted hover:bg-navy-50">
                    <Award className="h-3.5 w-3.5 text-navy-600" /> Certificate approval queue
                  </button>
                  <button onClick={() => router.push("/assistant?lesson=m1l1")} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-[12px] text-ink-muted hover:bg-navy-50">
                    <Bot className="h-3.5 w-3.5 text-teal-600" /> AI assistant demonstration
                  </button>
                </div>
              </section>

              <section className="rounded-lg border border-amber-200 bg-amber-50/60 p-3">
                <p className="text-[11px] font-medium text-amber-900">Demonstration data</p>
                <p className="mt-1 text-[10.5px] leading-4 text-amber-800/90">
                  Scenarios write synthetic progress and certificates to the local store. Reset before each
                  presentation. Certificates are not accredited.
                </p>
                <div className="mt-2.5 flex gap-1.5">
                  <button
                    onClick={reset}
                    disabled={busy !== ""}
                    className="flex items-center gap-1.5 rounded-md border border-amber-300 bg-white px-2.5 py-1.5 text-[11px] font-medium text-amber-900 hover:bg-amber-100/60 disabled:opacity-60"
                  >
                    {busy === "reset" ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCcw className="h-3 w-3" />} Reset demo data
                  </button>
                  <button
                    onClick={async () => {
                      await fetch("/api/auth/logout", { method: "POST" });
                      router.push("/login");
                      router.refresh();
                    }}
                    className="flex items-center gap-1.5 rounded-md border border-line bg-white px-2.5 py-1.5 text-[11px] font-medium text-ink-muted hover:bg-navy-50"
                  >
                    <LogOut className="h-3 w-3" /> Sign out
                  </button>
                </div>
              </section>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

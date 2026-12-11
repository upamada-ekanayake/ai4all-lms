"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, GraduationCap, Loader2, Shield, UserRound } from "lucide-react";
import { Badge, Button, Divider, Input, Label, Logo } from "./ui";

interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: string;
  title?: string;
}

export function LoginForm({ demoUsers }: { demoUsers: DemoUser[]; initialUser?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState<string | null>(null);

  function go(role: string) {
    router.push(role === "admin" ? "/admin" : role === "instructor" ? "/instructor" : "/dashboard");
    router.refresh();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email address and password.");
      return;
    }
    setLoading("form");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Sign-in failed.");
        setLoading(null);
        return;
      }
      go(data.role);
    } catch {
      setError("Could not reach the demo server. Is the app running?");
      setLoading(null);
    }
  }

  async function demo(userId: string, role: string) {
    setError("");
    setLoading(userId);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? "Could not start the demo session.");
        setLoading(null);
        return;
      }
      go(role);
    } catch {
      setError("Could not reach the demo server.");
      setLoading(null);
    }
  }

  const roleIcon = (role: string) =>
    role === "admin" ? <Shield className="h-3.5 w-3.5" /> : role === "instructor" ? <GraduationCap className="h-3.5 w-3.5" /> : <UserRound className="h-3.5 w-3.5" />;

  return (
    <div className="animate-fade-up">
      <div className="mb-8 lg:hidden">
        <Logo />
      </div>
      <h1 className="text-[26px] font-semibold tracking-[-0.03em] text-navy-950">Welcome back</h1>
      <p className="mt-1.5 text-sm text-ink-muted">Sign in to your Ai4All learning space.</p>

      <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
        <div>
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="student@demo.ai4all.test"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(error)}
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <span className="mb-1.5 text-[11px] text-ink-faint">Prototype: no password recovery</span>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Demo123!"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-ink-faint hover:bg-navy-50 hover:text-ink"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink-muted">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 rounded border-line-strong text-navy-700 focus:ring-navy-200"
          />
          Keep me signed in on this device
        </label>

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-[12.5px] text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={loading !== null}>
          {loading === "form" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {loading === "form" ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <Divider className="flex-1" />
        <span className="text-[11px] font-medium uppercase tracking-wider text-ink-faint">Or continue as</span>
        <Divider className="flex-1" />
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          ["student", "u-student", "Student"],
          ["instructor", "u-instructor", "Instructor"],
          ["admin", "u-admin", "Administrator"],
        ].map(([role, id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => demo(id, role)}
            disabled={loading !== null}
            className="flex flex-col items-center gap-1.5 rounded-lg border border-line bg-white px-2 py-3 text-[12px] font-medium text-navy-800 transition-colors hover:border-navy-200 hover:bg-navy-50 disabled:opacity-60"
          >
            {loading === id ? <Loader2 className="h-4 w-4 animate-spin text-navy-600" /> : roleIcon(role)}
            {label}
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-line bg-[#fbfcfe] p-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[12px] font-semibold text-navy-900">Demonstration accounts</p>
          <Badge tone="warning">Demo only</Badge>
        </div>
        <div className="space-y-1">
          {demoUsers.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => demo(u.id, u.role)}
              disabled={loading !== null}
              className="flex w-full items-center justify-between gap-3 rounded-md px-1.5 py-1.5 text-left hover:bg-white"
            >
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] font-medium text-ink">{u.name}</span>
                <span className="block truncate text-[11px] text-ink-subtle">{u.title ?? u.email}</span>
              </span>
              <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-teal-700">
                {loading === u.id ? "…" : u.role}
              </span>
            </button>
          ))}
        </div>
        <p className="mt-2 border-t border-line pt-2 text-[11px] text-ink-subtle">
          All demo accounts use the password <span className="font-mono font-medium text-ink-muted">Demo123!</span>
        </p>
      </div>

      <p className="mt-6 text-center text-[13px] text-ink-muted">
        New here?{" "}
        <Link href="/register" className="font-medium text-navy-700 underline decoration-navy-200 underline-offset-2 hover:text-navy-900">
          Create a demonstration account
        </Link>
      </p>
    </div>
  );
}

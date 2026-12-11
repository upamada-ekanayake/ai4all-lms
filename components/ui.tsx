"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Progress as ProgressPrimitive } from "./progress";
import { StatusDot } from "./status";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "teal";
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
};

const buttonStyles = {
  primary:
    "bg-navy-800 text-white hover:bg-navy-700 border border-transparent shadow-sm disabled:bg-navy-300",
  secondary:
    "bg-white text-navy-800 border border-line-strong hover:bg-navy-50 disabled:text-ink-faint",
  outline: "bg-transparent text-navy-800 border border-navy-200 hover:bg-navy-50",
  ghost: "bg-transparent text-ink-muted hover:bg-navy-50 hover:text-navy-800",
  danger: "bg-red-600 text-white hover:bg-red-700 border border-transparent",
  teal: "bg-teal-600 text-white hover:bg-teal-700 border border-transparent",
};

const buttonSizes = {
  sm: "h-8 px-3 text-[13px] gap-1.5 rounded-md",
  md: "h-10 px-4 text-sm gap-2 rounded-lg",
  lg: "h-11 px-5 text-sm gap-2 rounded-lg",
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center font-medium transition-colors disabled:cursor-not-allowed",
        buttonStyles[variant],
        buttonSizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
}: {
  href: string;
  variant?: keyof typeof buttonStyles;
  size?: keyof typeof buttonSizes;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-colors",
        buttonStyles[variant],
        buttonSizes[size],
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("card", className)} {...props}>
      {children}
    </div>
  );
}

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: "neutral" | "navy" | "teal" | "success" | "warning" | "danger" | "info";
  children: React.ReactNode;
  className?: string;
}) {
  const tones = {
    neutral: "bg-[#f2f4f7] text-ink-muted ring-line",
    navy: "bg-navy-50 text-navy-800 ring-navy-100",
    teal: "bg-teal-50 text-teal-800 ring-teal-100",
    success: "bg-emerald-50 text-emerald-800 ring-emerald-100",
    warning: "bg-amber-50 text-amber-800 ring-amber-100",
    danger: "bg-red-50 text-red-700 ring-red-100",
    info: "bg-sky-50 text-sky-800 ring-sky-100",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Progress({
  value,
  className,
  tone = "navy",
  showLabel = false,
}: {
  value: number;
  className?: string;
  tone?: "navy" | "teal" | "success";
  showLabel?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <ProgressPrimitive value={value} tone={tone} />
      {showLabel && <span className="w-9 text-right text-xs tabular-nums text-ink-subtle">{value}%</span>}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  icon,
  tone = "navy",
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: React.ReactNode;
  tone?: "navy" | "teal" | "amber" | "red";
}) {
  const tones = {
    navy: "bg-navy-50 text-navy-700",
    teal: "bg-teal-50 text-teal-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700",
  };
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium text-ink-subtle">{label}</p>
          <p className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.03em] text-navy-900">
            {value}
          </p>
          {hint && <p className="mt-2 text-xs text-ink-subtle">{hint}</p>}
        </div>
        {icon && (
          <span className={cn("flex h-9 w-9 items-center justify-center rounded-lg", tones[tone])}>
            {icon}
          </span>
        )}
      </div>
    </Card>
  );
}

export function Avatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
  const sizes = { sm: "h-7 w-7 text-[11px]", md: "h-9 w-9 text-xs", lg: "h-12 w-12 text-sm" };
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-navy-100 font-semibold text-navy-800 ring-1 ring-inset ring-navy-200/60",
        sizes[size],
        className,
      )}
    >
      {initials}
    </span>
  );
}

export function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="label">
      {children}
    </label>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn("input", props.className)} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn("input pr-8", props.className)} />;
}

export function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="text-lg font-semibold tracking-[-0.02em] text-navy-900">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-ink-subtle">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-white px-6 py-12 text-center">
      <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-navy-50 text-navy-500">
        {icon}
      </span>
      <h3 className="text-sm font-semibold text-navy-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-subtle">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const map: Record<string, { tone: "warning" | "success" | "danger" | "neutral"; label: string }> = {
    pending: { tone: "warning", label: "Pending" },
    approved: { tone: "success", label: "Approved" },
    rejected: { tone: "danger", label: "Rejected" },
    active: { tone: "success", label: "Active" },
    inactive: { tone: "neutral", label: "Inactive" },
    completed: { tone: "navy" as never, label: "Completed" },
    upcoming: { tone: "neutral", label: "Upcoming" },
  };
  const entry = map[status] ?? { tone: "neutral" as const, label: status };
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/0 text-[12px] font-medium">
      <StatusDot tone={entry.tone} />
      <span className="capitalize text-ink-muted">{entry.label}</span>
    </span>
  );
}

export function DemoTag({ label = "Demo content" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-amber-700">
      {label}
    </span>
  );
}

export function Logo({ dark = false, compact = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span
        className={cn(
          "relative flex h-8 w-8 items-center justify-center rounded-[9px] shadow-sm",
          dark ? "bg-teal-500" : "bg-navy-800",
        )}
        aria-hidden
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] text-white" fill="none">
          <path d="M6 17.5 12 5.5l6 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M8.7 13.5h6.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="18.6" cy="6" r="1.7" fill="#45b6a8" />
        </svg>
      </span>
      {!compact && (
        <span
          className={cn(
            "text-[19px] font-semibold tracking-[-0.04em]",
            dark ? "text-white" : "text-navy-900",
          )}
        >
          Ai4All
        </span>
      )}
    </span>
  );
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-line", className)} />;
}

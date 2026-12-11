"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ClipboardCheck,
  Clock,
  Info,
  Loader2,
  Lock,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import { Badge, Button, Card, LinkButton } from "./ui";
import { Progress } from "./progress";
import { cn } from "@/lib/cn";
import type { Language } from "@/lib/types";

interface Question {
  id: string;
  topic: string;
  question: string;
  options: string[];
}

interface ReviewItem {
  id: string;
  question: string;
  options: string[];
  chosen: number | null;
  correctOption: number;
  correct: boolean;
  why: string;
}

interface Result {
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  passMark: number;
  warnings: number;
  trackComplete: boolean;
  review: ReviewItem[];
}

interface AttemptState {
  id: string;
  startedAt: string;
  answers: Record<string, number>;
  warnings: number;
}

export function QuizRunner({
  courseTitle,
  lessonBackHref,
  questions,
  passMark,
  timeLimit,
  language,
  initialAttempt,
  bestScore,
  quizPassed,
  previousAttempts,
  lastWarnings,
}: {
  courseTitle: string;
  lessonBackHref: string;
  questions: Question[];
  passMark: number;
  timeLimit: number;
  language: Language;
  initialAttempt: AttemptState | null;
  bestScore: number | null;
  quizPassed: boolean;
  previousAttempts: number;
  lastWarnings: number;
}) {
  const router = useRouter();
  const [view, setView] = useState<"intro" | "quiz" | "result">(initialAttempt ? "quiz" : "intro");
  const [attempt, setAttempt] = useState<AttemptState | null>(initialAttempt);
  const [answers, setAnswers] = useState<Record<string, number>>(initialAttempt?.answers ?? {});
  const [index, setIndex] = useState(0);
  const [warnings, setWarnings] = useState(initialAttempt?.warnings ?? 0);
  const [warningBanner, setWarningBanner] = useState("");
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [aiTest, setAiTest] = useState<{ state: "idle" | "loading" | "blocked" | "error"; message?: string }>({ state: "idle" });
  const [now, setNow] = useState(Date.now());
  const submittedRef = useRef(false);
  const lastWarningAt = useRef(0);

  const remaining = attempt
    ? Math.max(0, timeLimit - Math.floor((now - new Date(attempt.startedAt).getTime()) / 1000))
    : timeLimit;
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const answeredCount = Object.keys(answers).length;

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    function onVisibility() {
      if (document.visibilityState !== "hidden" || view !== "quiz" || !attempt) return;
      const t = Date.now();
      if (t - lastWarningAt.current < 1500) return;
      lastWarningAt.current = t;
      setWarningBanner("You left the assessment. This event was recorded for the instructor.");
      void fetch("/api/quiz/warning", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId: attempt.id }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (typeof d.warnings === "number") setWarnings(d.warnings);
        })
        .catch(() => {});
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [view, attempt]);

  useEffect(() => {
    if (view !== "quiz" || remaining > 0 || submittedRef.current) return;
    void submit(true);
  }, [remaining, view]);

  async function start() {
    setStarting(true);
    const res = await fetch("/api/quiz/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId: "ai-fundamentals", language }),
    });
    const data = await res.json();
    setStarting(false);
    if (!res.ok) return;
    submittedRef.current = false;
    setAttempt({ id: data.attempt.id, startedAt: data.attempt.startedAt, answers: data.attempt.answers, warnings: data.attempt.warnings });
    setAnswers(data.attempt.answers ?? {});
    setWarnings(data.attempt.warnings ?? 0);
    setIndex(0);
    setView("quiz");
    setResult(null);
    setNow(Date.now());
    router.refresh();
  }

  function choose(option: number) {
    if (!attempt || submitting) return;
    const q = questions[index];
    setAnswers((a) => ({ ...a, [q.id]: option }));
    void fetch("/api/quiz/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId: attempt.id, questionId: q.id, option }),
    });
  }

  async function submit(auto = false) {
    if (!attempt || submittedRef.current) return;
    if (!auto && answeredCount < questions.length && !confirming) {
      setConfirming(true);
      return;
    }
    submittedRef.current = true;
    setSubmitting(true);
    setConfirming(false);
    const res = await fetch("/api/quiz/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ attemptId: attempt.id, answers }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (!res.ok) {
      submittedRef.current = false;
      setWarningBanner(data.error ?? "The quiz could not be submitted. Try again.");
      return;
    }
    setResult(data);
    setView("result");
    router.refresh();
  }

  async function testAi() {
    setAiTest({ state: "loading" });
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId: "m1l1", language, message: "Explain this lesson", history: [] }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 423) {
      setAiTest({ state: "blocked", message: data.error });
    } else if (res.ok) {
      setAiTest({ state: "error", message: "Unexpected: the AI answered during an active attempt." });
    } else {
      setAiTest({ state: "error", message: data.error ?? "The request failed." });
    }
  }

  if (view === "intro") {
    return (
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-6 md:p-8">
          <Badge tone="navy">Module assessment</Badge>
          <h1 className="mt-3 text-[26px] font-semibold tracking-[-0.03em] text-navy-950">{courseTitle} assessment</h1>
          <p className="mt-2 text-[13.5px] leading-6 text-ink-muted">
            Five multiple-choice questions on the ideas covered in this course. The pass mark is {passMark}%.
            Read each question carefully, then submit before the timer ends.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              [ClipboardCheck, `${questions.length} questions`, "One correct answer each"],
              [Clock, `${Math.round(timeLimit / 60)} minute timer`, "Starts when you begin"],
              [Award, `${passMark}% to pass`, `Best score: ${bestScore !== null ? `${bestScore}%` : "none yet"}`],
            ].map(([Icon, title, sub]) => (
              <div key={String(title)} className="rounded-lg border border-line bg-[#fbfcfe] p-3">
                <Icon className="h-4 w-4 text-navy-600" />
                <p className="mt-1.5 text-[12px] font-semibold text-navy-900">{title as string}</p>
                <p className="text-[10.5px] text-ink-subtle">{sub as string}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-amber-900">
              <Lock className="h-3.5 w-3.5" /> AI assistance is unavailable during the assessment
            </p>
            <p className="mt-1 text-[11.5px] leading-5 text-amber-800/80">
              The AI assistant and the server endpoint close while an attempt is active. Access returns after you submit.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button onClick={start} disabled={starting} size="lg">
              {starting ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              {starting ? "Starting…" : quizPassed ? "Retake assessment" : "Start assessment"}
            </Button>
            <Link href={lessonBackHref} className="text-[12.5px] text-ink-subtle hover:text-navy-800">
              Return to the lesson
            </Link>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <p className="text-[12px] font-semibold text-navy-900">Assessment integrity</p>
            <ul className="mt-2.5 space-y-2 text-[11.5px] leading-5 text-ink-muted">
              <li className="flex gap-2"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-400" /> Tab switches are recorded and shown to staff.</li>
              <li className="flex gap-2"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-400" /> Warnings do not end the attempt automatically.</li>
              <li className="flex gap-2"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy-400" /> This prototype does not lock your browser or block other tools.</li>
            </ul>
          </Card>
          <Card className="p-5">
            <p className="text-[12px] font-semibold text-navy-900">Your record</p>
            <div className="mt-2 space-y-1.5 text-[11.5px] text-ink-muted">
              <div className="flex justify-between"><span>Previous attempts</span><span className="font-medium">{previousAttempts}</span></div>
              <div className="flex justify-between"><span>Best score</span><span className="font-medium">{bestScore !== null ? `${bestScore}%` : "—"}</span></div>
              <div className="flex justify-between"><span>Warnings last attempt</span><span className="font-medium">{lastWarnings}</span></div>
              <div className="flex justify-between"><span>Status</span><span className={quizPassed ? "font-medium text-emerald-700" : "font-medium text-amber-700"}>{quizPassed ? "Passed" : "Not passed"}</span></div>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (view === "result" && result) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1.45fr_1fr]">
        <Card className="p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Badge tone={result.passed ? "success" : "danger"}>{result.passed ? "Assessment passed" : "Not passed"}</Badge>
              <h1 className="mt-2.5 text-[26px] font-semibold tracking-[-0.03em] text-navy-950">
                You scored {result.score}%
              </h1>
              <p className="mt-1 text-[13px] text-ink-muted">
                {result.correct} of {result.total} answers correct. Pass mark: {result.passMark}%.
              </p>
            </div>
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="#eef1f6" strokeWidth="8" />
                <circle
                  cx="50" cy="50" r="42" fill="none"
                  stroke={result.passed ? "#10b981" : "#ef4444"}
                  strokeWidth="8" strokeLinecap="round"
                  strokeDasharray={`${(result.score / 100) * 264} 264`}
                />
              </svg>
              <span className="text-[22px] font-semibold text-navy-900">{result.score}%</span>
            </div>
          </div>

          <div className={cn("mt-5 rounded-lg border p-4", result.passed ? "border-emerald-200 bg-emerald-50" : "border-red-100 bg-red-50/60")}>
            <p className={cn("flex items-center gap-1.5 text-[12.5px] font-medium", result.passed ? "text-emerald-800" : "text-red-700")}>
              {result.passed ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
              {result.passed
                ? result.trackComplete
                  ? "Course requirements are complete. You can request your certificate."
                  : "Quiz passed. Finish the remaining lessons to reach 100%."
                : "You can retry the assessment. Review the explanations below first."}
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <h2 className="text-[13px] font-semibold uppercase tracking-wider text-navy-900">Answer review</h2>
            {result.review.map((r, i) => (
              <div key={r.id} className="rounded-lg border border-line p-3.5">
                <div className="flex items-start gap-2">
                  {r.correct ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />}
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-medium text-navy-900">{i + 1}. {r.question}</p>
                    <p className="mt-1 text-[11.5px] text-ink-muted">
                      Your answer: <span className={r.correct ? "text-emerald-700" : "text-red-600"}>{r.chosen === null ? "Not answered" : r.options[r.chosen]}</span>
                    </p>
                    {!r.correct && <p className="text-[11.5px] text-emerald-700">Correct answer: {r.options[r.correctOption]}</p>}
                    <p className="mt-1.5 rounded bg-[#f7f9fc] px-2 py-1.5 text-[11px] leading-5 text-ink-subtle">{r.why}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={start} variant="secondary">
              <RefreshCw className="h-4 w-4" /> Retry assessment
            </Button>
            {result.passed && result.trackComplete && (
              <LinkButton href="/certificates" variant="teal">
                <Award className="h-4 w-4" /> Request certificate
              </LinkButton>
            )}
            <LinkButton href={lessonBackHref} variant="outline">
              <ArrowLeft className="h-4 w-4" /> Back to course
            </LinkButton>
          </div>
          <p className="mt-4 text-[11px] text-ink-faint">
            AI assistance is available again now that the assessment is submitted.
          </p>
        </Card>

        <div className="space-y-4">
          <Card className="border-teal-200 bg-teal-50/50 p-5">
            <Sparkles className="h-5 w-5 text-teal-700" />
            <p className="mt-2 text-[13px] font-semibold text-teal-900">Assistant restored</p>
            <p className="mt-1 text-[11.5px] leading-5 text-teal-800/80">
              The AI learning assistant is available again. Ask for an explanation of any answer you missed.
            </p>
            <LinkButton href={`/assistant?lesson=m3l2`} variant="teal" size="sm" className="mt-3 w-full">
              Open AI assistant
            </LinkButton>
          </Card>
          <Card className="p-5">
            <p className="text-[12px] font-semibold text-navy-900">Session record</p>
            <div className="mt-2 space-y-1.5 text-[11.5px] text-ink-muted">
              <div className="flex justify-between"><span>Warnings recorded</span><span className="font-medium">{result.warnings}</span></div>
              <div className="flex justify-between"><span>Questions answered</span><span className="font-medium">{result.review.filter((r) => r.chosen !== null).length}/{result.total}</span></div>
              <div className="flex justify-between"><span>AI access during quiz</span><span className="font-medium text-red-600">Blocked</span></div>
            </div>
            <p className="mt-3 border-t border-line pt-2 text-[10.5px] leading-4 text-ink-faint">
              Warnings are informational. They are not used to fail a student automatically.
            </p>
          </Card>
        </div>
      </div>
    );
  }

  const q = questions[index];
  const current = answers[q.id];

  return (
    <div className="space-y-4">
      {warningBanner && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-[12px] text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="flex-1">{warningBanner}</span>
          <button onClick={() => setWarningBanner("")} aria-label="Dismiss warning"><X className="h-3.5 w-3.5" /></button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge tone="navy">Question {index + 1} of {questions.length}</Badge>
              <Badge>{q.topic}</Badge>
            </div>
            <span className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold tabular-nums", remaining < 60 ? "bg-red-50 text-red-600" : "bg-navy-50 text-navy-700")}>
              <Clock className="h-3.5 w-3.5" /> {mins}:{secs.toString().padStart(2, "0")}
            </span>
          </div>

          <div className="mt-4 flex gap-1">
            {questions.map((qq, i) => (
              <span key={qq.id} className={cn("h-1 flex-1 rounded-full", i < answeredCount ? "bg-teal-500" : "bg-[#eef1f6]", i === index && "bg-navy-700")} />
            ))}
          </div>

          <h1 className="mt-6 text-[19px] font-semibold leading-7 tracking-[-0.02em] text-navy-950">{q.question}</h1>

          <div className="mt-5 space-y-2.5">
            {q.options.map((option, i) => (
              <button
                key={option}
                onClick={() => choose(i)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg border px-3.5 py-3 text-left text-[13px] transition-colors",
                  current === i
                    ? "border-navy-700 bg-navy-50/70 text-navy-900 ring-1 ring-navy-700"
                    : "border-line bg-white text-ink-muted hover:border-navy-200 hover:bg-navy-50/40",
                )}
              >
                <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold", current === i ? "border-navy-700 bg-navy-800 text-white" : "border-line-strong text-ink-subtle")}>
                  {String.fromCharCode(65 + i)}
                </span>
                {option}
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
            <Button variant="secondary" size="sm" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
              <ChevronLeft className="h-4 w-4" /> Previous
            </Button>
            <span className="text-[11px] text-ink-faint">{answeredCount} of {questions.length} answered</span>
            {index < questions.length - 1 ? (
              <Button size="sm" onClick={() => setIndex((i) => i + 1)}>
                Next <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button size="sm" variant="teal" onClick={() => submit(false)} disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Submit
              </Button>
            )}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-4">
            <p className="mb-2.5 flex items-center gap-1.5 text-[12px] font-semibold text-navy-900"><ClipboardCheck className="h-3.5 w-3.5" /> Questions</p>
            <div className="grid grid-cols-5 gap-1.5">
              {questions.map((qq, i) => (
                <button
                  key={qq.id}
                  onClick={() => setIndex(i)}
                  className={cn(
                    "flex h-8 items-center justify-center rounded-md border text-[11.5px] font-medium",
                    i === index ? "border-navy-800 bg-navy-800 text-white" : answers[qq.id] !== undefined ? "border-teal-200 bg-teal-50 text-teal-800" : "border-line text-ink-subtle hover:bg-navy-50",
                  )}
                  aria-label={`Go to question ${i + 1}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <Button variant="teal" size="sm" className="mt-3 w-full" onClick={() => submit(false)} disabled={submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-3.5 w-3.5" />} Submit assessment
            </Button>
          </Card>

          <Card className="p-4">
            <p className="flex items-center gap-1.5 text-[12px] font-semibold text-navy-900"><ShieldAlert className="h-3.5 w-3.5 text-amber-600" /> Assessment monitoring</p>
            <div className="mt-2 flex items-center justify-between rounded-md bg-[#f7f9fc] px-2.5 py-2">
              <span className="text-[11px] text-ink-subtle">Tab-switch warnings</span>
              <span className={cn("text-[13px] font-semibold", warnings > 0 ? "text-amber-600" : "text-ink-muted")}>{warnings}</span>
            </div>
            <p className="mt-2 text-[10.5px] leading-4 text-ink-faint">
              Leaving this tab adds a warning. The count is visible to the administrator and instructor. It does not
              automatically fail the attempt.
            </p>

            <div className="mt-3 border-t border-line pt-3">
              <div className="flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-amber-600" />
                <p className="text-[11px] font-medium text-amber-800">AI assistant locked</p>
              </div>
              <button
                onClick={testAi}
                disabled={aiTest.state === "loading"}
                className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-md border border-line bg-white px-2 py-1.5 text-[10.5px] text-ink-muted hover:bg-navy-50"
              >
                {aiTest.state === "loading" ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
                Try to ask the AI assistant
              </button>
              {aiTest.state === "blocked" && (
                <p className="mt-2 rounded bg-amber-50 px-2 py-1.5 text-[10px] leading-4 text-amber-800">
                  Server response 423: {aiTest.message}
                </p>
              )}
              {aiTest.state === "error" && (
                <p className="mt-2 rounded bg-red-50 px-2 py-1.5 text-[10px] leading-4 text-red-700">{aiTest.message}</p>
              )}
            </div>
          </Card>
        </div>
      </div>

      {confirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4">
          <Card className="w-full max-w-sm p-5">
            <h3 className="text-[15px] font-semibold text-navy-900">Submit the assessment?</h3>
            <p className="mt-1.5 text-[12.5px] leading-5 text-ink-muted">
              You answered {answeredCount} of {questions.length} questions.
              {answeredCount < questions.length && " Unanswered questions will be marked incorrect."} You cannot change
              answers after submission.
            </p>
            <div className="mt-4 flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setConfirming(false)}>Keep working</Button>
              <Button variant="teal" className="flex-1" onClick={() => submit(true)} disabled={submitting}>
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Submit
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

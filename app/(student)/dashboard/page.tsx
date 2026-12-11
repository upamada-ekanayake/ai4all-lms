import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flame,
  Languages,
  PlayCircle,
  Sparkles,
  Target,
} from "lucide-react";
import { Badge, Card, LinkButton, Progress, SectionHeading, Stat } from "@/components/ui";
import { CourseArt } from "@/components/course-art";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/server";
import { COURSES, LANGUAGES, ALL_LESSONS, lessonById } from "@/lib/content";
import { studentSummary } from "@/lib/queries";
import { timeAgo } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser(["student"]);
  const db = getDb();
  const summary = studentSummary(db, user);
  const lesson = lessonById(summary.nextLessonId) ?? ALL_LESSONS[0];
  const copy = lesson.copy[summary.language];
  const langMeta = LANGUAGES.find((l) => l.code === summary.language)!;
  const requests = db.requests.filter((r) => r.userId === user.id).sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
  const activity = db.activity.filter((a) => a.userId === user.id).slice(0, 4);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const fontClass = summary.language === "si" ? "font-si" : summary.language === "ta" ? "font-ta" : "";

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12.5px] font-medium text-teal-700">{greeting},</p>
          <h2 className="mt-0.5 text-[26px] font-semibold tracking-[-0.03em] text-navy-950">{user.name.split(" ")[0]} — ready for your next lesson?</h2>
          <p className="mt-1 text-[13px] text-ink-subtle">
            You are learning in {langMeta.label}. Keep your streak going.
          </p>
        </div>
        <div className="flex gap-2">
          <LinkButton href="/catalog" variant="secondary" size="md">
            <BookOpen className="h-4 w-4" /> Browse courses
          </LinkButton>
          <LinkButton href={`/learn/ai-fundamentals?lesson=${lesson.id}`} size="md">
            <PlayCircle className="h-4 w-4" /> Continue learning
          </LinkButton>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Course progress" value={`${summary.progress}%`} hint={`${summary.lessonsDone} of ${ALL_LESSONS.length} lessons complete`} icon={<Target className="h-4 w-4" />} />
        <Stat label="Lessons completed" value={summary.lessonsDone} hint={`Across the ${langMeta.label} track`} icon={<CheckCircle2 className="h-4 w-4" />} tone="teal" />
                <Stat label="Assessment (best)" value={summary.quizPassed ? `${summary.quizScore}%` : "Not taken"}
          hint={summary.quizPassed ? "Pass mark reached" : "Pass mark is 60%"}
          icon={<ClipboardCheck className="h-4 w-4" />}
          tone={summary.quizPassed ? "teal" : "amber"}
        />
        <Stat label="Certificates" value={summary.certificateCount} hint={summary.eligible ? "You are eligible to request" : "Complete the course to qualify"} icon={<Award className="h-4 w-4" />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <div className="space-y-6">
          <Card className="overflow-hidden p-0">
            <div className="relative h-[132px] overflow-hidden">
              <CourseArt accent="navy" />
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950/85 via-navy-950/55 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-center px-6">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-teal-500/25 px-2.5 py-0.5 text-[10.5px] font-semibold text-teal-50 ring-1 ring-inset ring-teal-300/40">
                    {summary.progress === 100 ? "Course complete" : "In progress"}
                  </span>
                  <span className="text-[10.5px] font-medium text-white/55">{langMeta.label}</span>
                </div>
                <h3 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-white">AI Fundamentals</h3>
                <p className="text-[12px] text-white/60">Module {Math.floor(ALL_LESSONS.indexOf(lesson) / 2) + 1} · {copy.title}</p>
              </div>
            </div>
            <div className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Next up</p>
                  <p className={`mt-0.5 text-[15px] font-medium text-navy-900 ${fontClass}`}>{copy.title}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-[11.5px] text-ink-subtle">
                    <Clock className="h-3.5 w-3.5" /> {lesson.duration}
                  </span>
                  <span className="flex items-center gap-1 text-[11.5px] text-ink-subtle">
                    <Languages className="h-3.5 w-3.5" /> {langMeta.label}
                  </span>
                </div>
              </div>
              <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between text-[11.5px] text-ink-subtle">
                  <span>Course progress</span>
                  <span className="font-semibold text-navy-800">{summary.progress}%</span>
                </div>
                <Progress value={summary.progress} />
                <p className="mt-1.5 text-[10px] text-ink-faint">Overall progress = lessons 80% + quiz 20%.</p>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <div className="flex items-center gap-4 text-[11.5px] text-ink-subtle">
                  <span className="flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5 text-teal-600" /> {summary.lessonsDone} done</span>
                  <span className="flex items-center gap-1"><ClipboardCheck className="h-3.5 w-3.5 text-navy-500" /> {summary.quizPassed ? "Quiz passed" : "Quiz pending"}</span>
                </div>
                <LinkButton href={`/learn/ai-fundamentals?lesson=${lesson.id}`} size="sm">
                  Resume lesson <ArrowRight className="h-3.5 w-3.5" />
                </LinkButton>
              </div>
            </div>
          </Card>

          <div>
            <SectionHeading
              title="My courses"
              description="Explore your learning opportunities."
              action={<Link href="/my-courses" className="text-[12.5px] font-medium text-navy-700 hover:underline">View all</Link>}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              {COURSES.map((course) => (
                <Card key={course.id} className="group overflow-hidden p-0">
                  <div className="h-[92px] overflow-hidden">
                    <CourseArt accent={course.accent} />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2">
                      <Badge tone="navy">{course.difficulty}</Badge>
                      {course.id === "intro-ml" && <span className="text-[10px] text-ink-faint">Same course content</span>}
                    </div>
                    <h3 className="mt-2 text-[14px] font-semibold text-navy-900">{course.title}</h3>
                    <div className="mt-2.5">
                      <Progress value={summary.progress} showLabel />
                    </div>
                    <Link
                      href={`/learn/${course.canonicalId}`}
                      className="mt-3 flex items-center justify-between rounded-lg bg-navy-800 px-3 py-2 text-[12px] font-medium text-white transition hover:bg-navy-700"
                    >
                      {summary.progress === 0 ? "Start course" : "Continue learning"}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <Card className="p-5">
            <SectionHeading title="Recent activity" description="Your latest learning events." />
            <div className="space-y-3">
              {activity.length === 0 && (
                <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-[13px] text-ink-subtle">
                  No activity yet. Open your first lesson to begin.
                </p>
              )}
              {activity.map((a) => (
                <div key={a.id} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-navy-50 text-navy-600">
                    {a.kind === "quiz" ? <ClipboardCheck className="h-3.5 w-3.5" /> : a.kind === "certificate" ? <Award className="h-3.5 w-3.5" /> : <BookOpen className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] text-ink">{a.text}</p>
                    <p className="text-[11px] text-ink-faint">{timeAgo(a.at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-teal-200 bg-gradient-to-br from-teal-50/80 to-white p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-navy-900">AI learning assistant</p>
                <p className="text-[11px] text-ink-subtle">Knows your current lesson</p>
              </div>
            </div>
            <p className="mt-3 text-[12.5px] leading-6 text-ink-muted">
              Ask about <span className="font-medium text-navy-800">{copy.title}</span> in English, Sinhala or Tamil. The assistant closes during quizzes.
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {["Explain this lesson", "Give me a simple example", "Explain this in Sinhala"].map((s) => (
                <span key={s} className="rounded-full border border-teal-200 bg-white px-2 py-0.5 text-[10.5px] text-teal-800">{s}</span>
              ))}
            </div>
            <LinkButton href={`/assistant?lesson=${lesson.id}`} variant="teal" size="sm" className="mt-4 w-full">
              <Sparkles className="h-3.5 w-3.5" /> Open assistant
            </LinkButton>
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[13px] font-semibold text-navy-900">Language tracks</h3>
              <Languages className="h-4 w-4 text-ink-faint" />
            </div>
            <div className="space-y-3">
              {LANGUAGES.map((l) => (
                <div key={l.code}>
                  <div className="mb-1 flex items-center justify-between text-[11.5px]">
                    <span className={`text-[12.5px] ${l.code === "si" ? "font-si" : l.code === "ta" ? "font-ta" : ""} text-ink-muted`}>
                      {l.native}
                      {l.code === summary.language && <span className="ml-1.5 text-[10px] font-medium text-teal-700">active</span>}
                    </span>
                    <span className="font-medium tabular-nums text-ink-subtle">{summary.tracks[l.code]}%</span>
                  </div>
                  <Progress value={summary.tracks[l.code]} tone={l.code === summary.language ? "teal" : "navy"} />
                </div>
              ))}
            </div>
            <p className="mt-3 border-t border-line pt-2.5 text-[10.5px] leading-relaxed text-ink-faint">
              Progress is stored per language. Finishing one track does not reset the others.
            </p>
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[13px] font-semibold text-navy-900">Certificate status</h3>
              <Award className="h-4 w-4 text-ink-faint" />
            </div>
            {summary.certificateCount > 0 ? (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                <p className="flex items-center gap-1.5 text-[12px] font-medium text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Certificate approved
                </p>
                <p className="mt-1 text-[11px] text-emerald-700">Download it from My Certificates.</p>
              </div>
            ) : requests.some((r) => r.status === "pending") ? (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                <p className="flex items-center gap-1.5 text-[12px] font-medium text-amber-800">
                  <Clock className="h-3.5 w-3.5" /> Request pending review
                </p>
                <p className="mt-1 text-[11px] text-amber-700">Submitted {timeAgo(requests[0].requestedAt)}. The administrator will decide.</p>
              </div>
            ) : summary.eligible ? (
              <div className="rounded-lg border border-teal-200 bg-teal-50 p-3">
                <p className="flex items-center gap-1.5 text-[12px] font-medium text-teal-800">
                  <Award className="h-3.5 w-3.5" /> You are eligible
                </p>
                <p className="mt-1 text-[11px] text-teal-700">Request your certificate from the certificates page.</p>
              </div>
            ) : (
              <div className="rounded-lg border border-line bg-[#fbfcfe] p-3">
                <p className="flex items-center gap-1.5 text-[12px] font-medium text-ink-muted">
                  <Flame className="h-3.5 w-3.5 text-amber-500" /> Keep going
                </p>
                <p className="mt-1 text-[11px] text-ink-subtle">
                  Finish all lessons and pass the assessment to become eligible.
                </p>
              </div>
            )}
            <Link href="/certificates" className="mt-3 flex items-center justify-between border-t border-line pt-2.5 text-[12px] font-medium text-navy-700 hover:text-navy-900">
              Open My Certificates <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Card>

          <Card className="p-5">
            <h3 className="mb-3 text-[13px] font-semibold text-navy-900">Notifications</h3>
            <div className="space-y-2.5">
              {db.notifications
                .filter((n) => n.userId === user.id)
                .slice(0, 3)
                .map((n) => (
                  <div key={n.id} className="flex items-start gap-2">
                    <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? "bg-line-strong" : "bg-teal-500"}`} />
                    <div>
                      <p className="text-[12px] font-medium text-navy-900">{n.title}</p>
                      <p className="text-[11px] leading-4 text-ink-subtle">{n.body}</p>
                    </div>
                  </div>
                ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  ClipboardCheck,
  Circle,
  FileText,
  GraduationCap,
  Languages,
  ListChecks,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { Badge, Card, LinkButton, Progress } from "@/components/ui";
import { VideoPlayer } from "@/components/video-player";
import { LanguageSelect } from "@/components/language-select";
import { AiChat } from "@/components/ai-chat";
import { DemoTools } from "@/components/demo-tools";
import { learningStrings } from "@/lib/ui-strings";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/server";
import {
  ALL_LESSONS,
  COURSE_MODULES,
  LANGUAGES,
  canonicalCourse,
  courseById,
  lessonById,
} from "@/lib/content";
import { activeLanguage, nextLessonFor, trackFor } from "@/lib/queries";
import { computeProgress } from "@/lib/progress";
import { activeAttempt } from "@/lib/quiz";
import { aiConfigured } from "@/lib/ai";
import type { Language } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function LearnPage({
  params,
  searchParams,
}: {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ lesson?: string; lang?: string }>;
}) {
  const user = await requireUser(["student"]);
  const { courseId } = await params;
  const sp = await searchParams;
  const catalogEntry = courseById(courseId) ?? canonicalCourse();
  const course = canonicalCourse();
  const db = getDb();

  const lang = (["en", "si", "ta"].includes(sp.lang ?? "") ? sp.lang : activeLanguage(db, user.id, user.language)) as Language;
  const track = trackFor(db, user.id, lang);
  const progress = computeProgress(track);
  const defaultLesson = sp.lesson && lessonById(sp.lesson) ? sp.lesson : nextLessonFor(track).lesson.id;
  const lesson = lessonById(defaultLesson) ?? ALL_LESSONS[0];
  const copy = lesson.copy[lang];
  const mod = COURSE_MODULES.find((m) => m.lessons.some((l) => l.id === lesson.id))!;
  const lessonIndex = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
  const prev = ALL_LESSONS[lessonIndex - 1];
  const next = ALL_LESSONS[lessonIndex + 1];
  const langMeta = LANGUAGES.find((l) => l.code === lang)!;
  const fontClass = lang === "si" ? "font-si" : lang === "ta" ? "font-ta" : "";
  const entry = track?.lessons[lesson.id];
  const quizOpen = Boolean(activeAttempt(db, user.id));
  const done = ALL_LESSONS.filter((l) => track?.lessons[l.id]?.completed).length;
  const aiMode = aiConfigured() ? ("live" as const) : ("demo" as const);
  const t = learningStrings(lang);

  return (
    <div className="min-h-screen bg-canvas">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center gap-4 px-4 md:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 text-white/70 hover:text-white" aria-label="Back to dashboard">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden text-[12px] font-medium sm:block">Dashboard</span>
          </Link>
          <div className="h-5 w-px bg-white/15" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="truncate text-[13px] font-medium text-white">{course.title}</p>
              <span className="hidden rounded border border-white/15 px-1.5 py-0.5 text-[9.5px] font-medium text-white/45 sm:block">
                Sample course
              </span>
            </div>
            <div className="mt-0.5 flex items-center gap-2">
              <div className="h-1 w-24 rounded-full bg-white/15">
                <div className="h-1 rounded-full bg-teal-400" style={{ width: `${progress}%` }} />
              </div>
              <span className="text-[10px] text-white/45" title="Lessons 80% · Quiz 20%">{progress}% · {done}/{ALL_LESSONS.length} lessons</span>
            </div>
          </div>
          <div className="hidden sm:block">
            <LanguageSelect current={lang} lessonId={lesson.id} />
          </div>
          <LinkButton href="/quiz/ai-fundamentals" size="sm" variant={quizOpen ? "teal" : "secondary"} className="hidden md:inline-flex">
            <ClipboardCheck className="h-3.5 w-3.5" /> {quizOpen ? t.resumeQuiz : t.takeQuiz}
          </LinkButton>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-4 py-5 md:px-6">
        <div className="mb-4 flex items-center justify-between gap-3 sm:hidden">
          <LanguageSelect current={lang} lessonId={lesson.id} tone="light" />
          <LinkButton href="/quiz/ai-fundamentals" size="sm" variant="secondary">
            <ClipboardCheck className="h-3.5 w-3.5" /> {t.quiz}
          </LinkButton>
        </div>

        <div className="grid gap-5 xl:grid-cols-[264px_minmax(0,1fr)_360px]">
          <aside className="hidden xl:block">
            <div className="sticky top-[84px] space-y-4">
              <Card className="p-0">
                <div className="border-b border-line px-4 py-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] font-semibold text-navy-900">{t.courseContent}</p>
                    <span className="text-[10.5px] text-ink-faint">{langMeta.label}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <Progress value={progress} />
                    <span className="text-[10.5px] font-medium tabular-nums text-ink-subtle">{progress}%</span>
                  </div>
                  <p className="mt-1 text-[9.5px] text-ink-faint">Lessons 80% · Quiz 20%</p>
                </div>
                <div className="max-h-[520px] overflow-y-auto p-2 scroll-thin">
                  {COURSE_MODULES.map((m) => (
                    <div key={m.id} className="mb-2 last:mb-0">
                      <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                        {t.module} {m.index}
                      </p>
                      <p className={`px-2 pb-1.5 text-[11.5px] font-medium text-navy-800 ${fontClass}`}>{m.title[lang]}</p>
                      {m.lessons.map((l) => {
                        const lp = track?.lessons[l.id];
                        const active = l.id === lesson.id;
                        return (
                          <Link
                            key={l.id}
                            href={`/learn/${courseId}?lang=${lang}&lesson=${l.id}`}
                            aria-current={active ? "page" : undefined}
                            className={`mb-0.5 flex items-start gap-2 rounded-md px-2 py-1.5 text-[11.5px] transition-colors ${
                              active ? "bg-navy-800 text-white" : "text-ink-muted hover:bg-navy-50"
                            }`}
                          >
                            {lp?.completed ? (
                              <CheckCircle2 className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${active ? "text-teal-300" : "text-teal-600"}`} />
                            ) : (
                              <Circle className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${active ? "text-white/40" : "text-ink-faint"}`} />
                            )}
                            <span className="leading-4">{l.copy[lang].title}</span>
                            {active && <span className="mt-0.5 ml-auto shrink-0 text-[9px] font-semibold uppercase tracking-wide text-teal-300">{t.current}</span>}
                          </Link>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-4">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="h-4 w-4 text-navy-600" />
                  <p className="text-[12px] font-semibold text-navy-900">{t.assessmentLink}</p>
                </div>
                <p className="mt-1.5 text-[11px] leading-5 text-ink-subtle">{t.assessmentInfo}</p>
                <div className="mt-2.5 flex items-center justify-between rounded-md bg-[#f7f9fc] px-2.5 py-1.5">
                  <span className="text-[10.5px] text-ink-subtle">{t.bestScore}</span>
                  <span className={`text-[11.5px] font-semibold ${track?.quizPassed ? "text-emerald-700" : "text-ink-muted"}`}>
                    {track?.bestScore !== null && track?.bestScore !== undefined ? `${track.bestScore}%` : t.notTaken}
                  </span>
                </div>
                <LinkButton href="/quiz/ai-fundamentals" size="sm" variant="secondary" className="mt-2.5 w-full">
                  {track?.quizPassed ? t.retakeQuiz : t.startQuiz}
                </LinkButton>
              </Card>

              {progress === 100 && (
                <Card className="border-teal-200 bg-teal-50/60 p-4">
                  <Award className="h-5 w-5 text-teal-700" />
                  <p className="mt-1.5 text-[12px] font-semibold text-teal-900">{t.trackCompleted}</p>
                  <p className="text-[11px] text-teal-800/80">{t.trackCompletedBody}</p>
                  <LinkButton href="/certificates" size="sm" variant="teal" className="mt-2.5 w-full">{t.myCertificates}</LinkButton>
                </Card>
              )}
            </div>
          </aside>

          <main className="min-w-0 space-y-5">
            <details className="rounded-xl border border-line bg-white p-3 xl:hidden">
              <summary className="flex cursor-pointer items-center justify-between text-[12.5px] font-medium text-navy-900">
                <span className="flex items-center gap-2"><ListChecks className="h-4 w-4" /> {t.courseContent} · {t.lessonsComplete(done, ALL_LESSONS.length)}</span>
                <ChevronRight className="h-4 w-4 text-ink-faint" />
              </summary>
              <div className="mt-3 space-y-3">
                {COURSE_MODULES.map((m) => (
                  <div key={m.id}>
                    <p className={`text-[11px] font-semibold text-navy-800 ${fontClass}`}>Module {m.index}: {m.title[lang]}</p>
                    {m.lessons.map((l) => (
                      <Link key={l.id} href={`/learn/${courseId}?lang=${lang}&lesson=${l.id}`} className={`flex items-center gap-2 rounded px-1 py-1 text-[12px] ${l.id === lesson.id ? "bg-navy-50 font-medium text-navy-900" : "text-ink-muted"}`}>
                        {track?.lessons[l.id]?.completed ? <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" /> : <Circle className="h-3.5 w-3.5 text-ink-faint" />}
                        <span className={fontClass}>{l.copy[lang].title}</span>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </details>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <Badge tone="navy">{t.module} {mod.index} · {t.lessonOf} {lessonIndex + 1}/{ALL_LESSONS.length}</Badge>
                <Badge tone="teal"><Languages className="h-3 w-3" /> {langMeta.label}</Badge>
                {entry?.completed ? (
                  <Badge tone="success"><CheckCircle2 className="h-3 w-3" /> {t.completed}</Badge>
                ) : (
                  <Badge tone="neutral"><Circle className="h-2.5 w-2.5" /> {t.current}</Badge>
                )}
              </div>
              <h1 className={`text-[26px] font-semibold leading-tight tracking-[-0.03em] text-navy-950 ${fontClass}`}>{copy.title}</h1>
              <div className="mt-1.5 flex items-center gap-4 text-[11.5px] text-ink-subtle">
                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {lesson.duration}</span>
                <span className="flex items-center gap-1"><GraduationCap className="h-3.5 w-3.5" /> Dr. Nadeesha Perera</span>
                <span className="flex items-center gap-1"><BookOpen className="h-3.5 w-3.5" /> {course.title}</span>
              </div>
            </div>

            <VideoPlayer
              lessonId={lesson.id}
              language={lang}
              initialWatched={entry?.watched ?? 0}
              initialCompleted={Boolean(entry?.completed)}
            />

            <Card className="p-6">
              <p className={`${fontClass} text-[15px] leading-7 text-ink-muted`}>{copy.description}</p>

              <div id="notes" className="mt-5 border-t border-line pt-5">
                <h2 className="mb-2.5 text-[13px] font-semibold uppercase tracking-wider text-navy-900">{t.lessonNotes}</h2>
                <div className="space-y-3">
                  {copy.notes.map((note, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-50 text-[10px] font-semibold text-navy-700">{i + 1}</span>
                      <p className={`${fontClass} text-[13.5px] leading-7 text-ink-muted`}>{note}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
                <div>
                  <h2 className="mb-2.5 flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wider text-navy-900">
                    <ListChecks className="h-3.5 w-3.5 text-teal-600" /> {t.learningObjectives}
                  </h2>
                  <ul className="space-y-2">
                    {copy.objectives.map((o) => (
                      <li key={o} className={`${fontClass} flex gap-2 text-[12.5px] leading-6 text-ink-muted`}>
                        <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-teal-600" /> {o}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h2 className="mb-2.5 flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wider text-navy-900">
                    <FileText className="h-3.5 w-3.5 text-navy-500" /> {t.learningResources}
                  </h2>
                  <div className="space-y-2">
                    <a href="#notes" className="flex items-center gap-2 rounded-lg border border-line bg-[#fbfcfe] px-3 py-2 text-[12px] text-ink-muted hover:border-navy-200 hover:text-navy-800">
                      <FileText className="h-3.5 w-3.5 text-navy-500" /> {t.notesOnPage}
                    </a>
                    <Link href="/quiz/ai-fundamentals" className="flex items-center gap-2 rounded-lg border border-line bg-[#fbfcfe] px-3 py-2 text-[12px] text-ink-muted hover:border-navy-200 hover:text-navy-800">
                      <ClipboardCheck className="h-3.5 w-3.5 text-navy-500" /> {t.assessmentLink}
                    </Link>
                  </div>
                </div>
              </div>
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-3">
              {prev ? (
                <Link href={`/learn/${courseId}?lang=${lang}&lesson=${prev.id}`} className="flex items-center gap-2 rounded-lg border border-line bg-white px-4 py-2.5 text-[12.5px] font-medium text-navy-800 hover:bg-navy-50">
                  <ArrowLeft className="h-3.5 w-3.5" /> {t.previousLesson}
                </Link>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2">
                <LinkButton href="/quiz/ai-fundamentals" variant="secondary" size="md">
                  <ClipboardCheck className="h-4 w-4" /> {t.takeQuiz}
                </LinkButton>
                {next ? (
                  <LinkButton href={`/learn/${courseId}?lang=${lang}&lesson=${next.id}`} size="md">
                    {t.nextLesson} <ArrowRight className="h-4 w-4" />
                  </LinkButton>
                ) : (
                  <LinkButton href="/certificates" size="md" variant="teal">
                    <Award className="h-4 w-4" /> {t.finishCourse}
                  </LinkButton>
                )}
              </div>
            </div>

            <div className="xl:hidden">
              <Card className="overflow-hidden p-0">
                <AiChat lessonId={lesson.id} lessonTitle={copy.title} language={lang} mode={aiMode} locked={quizOpen} />
              </Card>
            </div>
          </main>

          <aside className="hidden xl:block">
            <div className="sticky top-[84px] space-y-4">
              <Card className="overflow-hidden p-0">
                <AiChat lessonId={lesson.id} lessonTitle={copy.title} language={lang} mode={aiMode} locked={quizOpen} />
              </Card>
              <Card className="p-4">
                <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-navy-900">
                  <Sparkles className="h-3.5 w-3.5 text-teal-600" /> {t.learningTip}
                </p>
                <p className="mt-1 text-[11px] leading-5 text-ink-subtle">{t.learningTipBody}</p>
              </Card>
            </div>
          </aside>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[11px] text-ink-faint">
          <p className="flex items-center gap-1.5"><PlayCircle className="h-3.5 w-3.5" /> {t.syntheticNote}</p>
          <p>{t.progressStored(langMeta.label)}</p>
        </div>
      </div>
      <DemoTools user={{ id: user.id, name: user.name, role: user.role }} />
    </div>
  );
}


import Link from "next/link";
import { BookOpen, Bot, Languages, Lock, Sparkles } from "lucide-react";
import { Badge, Card, DemoTag } from "@/components/ui";
import { AiChat } from "@/components/ai-chat";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/server";
import { ALL_LESSONS, COURSE_MODULES, LANGUAGES, lessonById } from "@/lib/content";
import { activeLanguage, trackFor } from "@/lib/queries";
import { activeAttempt } from "@/lib/quiz";
import { aiConfigured } from "@/lib/ai";

export const dynamic = "force-dynamic";

export default async function AssistantPage({ searchParams }: { searchParams: Promise<{ lesson?: string }> }) {
  const user = await requireUser(["student"]);
  const sp = await searchParams;
  const db = getDb();
  const language = activeLanguage(db, user.id, user.language);
  const track = trackFor(db, user.id, language);
  const lesson = sp.lesson && lessonById(sp.lesson) ? lessonById(sp.lesson)! : ALL_LESSONS.find((l) => l.id === track?.lastLessonId) ?? ALL_LESSONS[0];
  const mod = COURSE_MODULES.find((m) => m.lessons.some((l) => l.id === lesson.id))!;
  const copy = lesson.copy[language];
  const fontClass = language === "si" ? "font-si" : language === "ta" ? "font-ta" : "";
  const locked = Boolean(activeAttempt(db, user.id));
  const langMeta = LANGUAGES.find((l) => l.code === language)!;
  const mode = aiConfigured() ? ("live" as const) : ("demo" as const);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[24px] font-semibold tracking-[-0.03em] text-navy-950">AI learning assistant</h2>
            <Badge tone={mode === "live" ? "success" : "warning"}>{mode === "live" ? "Live Gemini" : "Demonstration mode"}</Badge>
          </div>
          <p className="mt-1 text-[13px] text-ink-subtle">
            Ask about the current lesson. Answers follow your selected language ({langMeta.label}).
          </p>
        </div>
        <DemoTag label="AI prototype" />
      </div>

      {locked && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[12px] text-amber-800">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" />
          An assessment is active, so the assistant is locked. Submit the quiz to restore access.
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card className="p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Lesson context</p>
            <div className="mt-2 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-navy-50 text-navy-600"><BookOpen className="h-3.5 w-3.5" /></span>
              <div>
                <p className="text-[11.5px] font-medium text-navy-900">Module {mod.index} · AI Fundamentals</p>
                <p className="text-[10px] text-ink-faint">Dr. Nadeesha Perera</p>
              </div>
            </div>
            <p className={`mt-2 text-[13px] font-medium leading-6 text-navy-900 ${fontClass}`}>{copy.title}</p>
            <p className={`mt-1 text-[11px] leading-5 text-ink-muted ${fontClass}`}>{copy.description}</p>
            <div className="mt-2 flex items-center gap-1.5 text-[10px] text-ink-faint">
              <Languages className="h-3 w-3" /> {langMeta.native} · {langMeta.code.toUpperCase()}
            </div>
          </Card>

          <Card className="p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">Choose a lesson</p>
            <div className="mt-2 space-y-1">
              {COURSE_MODULES.map((m) => (
                <div key={m.id}>
                  <p className="px-1 pt-1 text-[9.5px] font-semibold uppercase tracking-wider text-ink-faint">Module {m.index}</p>
                  {m.lessons.map((l) => (
                    <Link
                      key={l.id}
                      href={`/assistant?lesson=${l.id}`}
                      className={`block rounded-md px-2 py-1.5 text-[11.5px] ${l.id === lesson.id ? "bg-navy-800 text-white" : "text-ink-muted hover:bg-navy-50"}`}
                    >
                      {l.copy[language].title}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-navy-900">
              <Bot className="h-3.5 w-3.5 text-teal-600" /> How to get a good answer
            </p>
            <ul className="mt-1.5 space-y-1 text-[10.5px] leading-5 text-ink-subtle">
              <li>• Ask about the current lesson topic.</li>
              <li>• Request an example or a short summary.</li>
              <li>• Ask for the explanation in Sinhala or Tamil.</li>
              <li>• Do not share personal data.</li>
            </ul>
            <p className="mt-2 rounded bg-[#f7f9fc] px-2 py-1.5 text-[9.5px] leading-4 text-ink-faint">
              {mode === "live"
                ? "Live responses come from Google Gemini using the lesson notes as context."
                : "No API key is set. Answers come from a predefined demonstration library and are labelled accordingly."}
            </p>
          </Card>
        </div>

        <Card className="flex min-h-[620px] flex-col overflow-hidden p-0">
          <AiChat key={`${lesson.id}-${language}`} lessonId={lesson.id} lessonTitle={copy.title} language={language} mode={mode} locked={locked} fullPage />
        </Card>
      </div>

      <p className="flex items-center gap-1.5 text-[10.5px] text-ink-faint">
        <Sparkles className="h-3 w-3 text-teal-600" /> The assistant receives the lesson notes, language and a short slice of the conversation. This is not a retrieval system.
      </p>
    </div>
  );
}

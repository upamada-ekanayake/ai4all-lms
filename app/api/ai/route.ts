import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { activeAttempt } from "@/lib/quiz";
import { aiConfigured, askGemini, buildSystemPrompt, demoReply } from "@/lib/ai";
import { COURSE_MODULES, lessonById } from "@/lib/content";
import type { Language } from "@/lib/types";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to use the AI assistant." }, { status: 401 });
  if (user.role !== "student") {
    return NextResponse.json({ error: "The AI assistant is available to students in this prototype." }, { status: 403 });
  }

  const db = getDb();
  if (activeAttempt(db, user.id)) {
    return NextResponse.json(
      {
        error:
          "AI assistance is unavailable while an assessment is active. Submit your quiz to restore access.",
        code: "QUIZ_ACTIVE",
      },
      { status: 423 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    lessonId?: string;
    language?: Language;
    message?: string;
    history?: { role: "user" | "model"; text: string }[];
  };
  const lesson = lessonById(body.lessonId ?? "");
  if (!lesson) return NextResponse.json({ error: "Open a lesson before you ask a question." }, { status: 400 });
  const question = (body.message ?? "").trim();
  if (!question) return NextResponse.json({ error: "Type a question first." }, { status: 400 });
  if (question.length > 1500) return NextResponse.json({ error: "Please shorten your question." }, { status: 400 });

  const language = (["en", "si", "ta"].includes(body.language ?? "") ? body.language : "en") as Language;
  const module = COURSE_MODULES.find((m) => m.lessons.some((l) => l.id === lesson.id));
  const copy = lesson.copy[language];
  // A direct request for Sinhala or Tamil uses that language copy in demo mode.
  const requested: Language = /sinhala|සිංහල/i.test(question) ? "si" : /tamil|தமிழ்/i.test(question) ? "ta" : language;
  const replyCopy = lesson.copy[requested];

  if (!aiConfigured()) {
    return NextResponse.json({
      reply: demoReply(question, replyCopy, requested),
      mode: "demo",
      note: "GEMINI_API_KEY is not configured, so this answer comes from the labelled demonstration library.",
    });
  }

  try {
    const system = buildSystemPrompt(copy, language, "AI Fundamentals", module?.title[language] ?? "AI Fundamentals");
    const history = (body.history ?? []).filter((h) => h.role === "user" || h.role === "model").slice(-6);
    const answer = await askGemini(system, history, question);
    return NextResponse.json({ reply: answer.text, mode: answer.mode });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Gemini request failed:", message.slice(0, 300));
    return NextResponse.json({
      reply: demoReply(question, replyCopy, requested),
      mode: "demo",
      degraded: true,
      note: "The live AI service did not answer, so the labelled demonstration answer is shown instead.",
    });
  }
}

export async function GET() {
  return NextResponse.json({ mode: aiConfigured() ? "live" : "demo" });
}

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const revalidate = 0;

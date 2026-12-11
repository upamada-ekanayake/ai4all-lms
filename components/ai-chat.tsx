"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, Lock, Send, Sparkles, Trash2 } from "lucide-react";
import { Badge } from "./ui";
import type { Language } from "@/lib/types";

interface Message {
  role: "user" | "assistant";
  text: string;
  mode?: "live" | "demo";
  note?: string;
}

const SUGGESTIONS: Record<Language, string[]> = {
  en: [
    "Explain this lesson",
    "Give me a simple example",
    "Summarize this topic",
    "Explain this in Sinhala",
    "Explain this in Tamil",
    "Help me understand Machine Learning",
  ],
  si: ["මෙම පාඩම පැහැදිලි කරන්න", "සරල උදාහරණයක් දෙන්න", "මෙම මාතෘකාව සාරාංශ කරන්න", "Explain this in Sinhala"],
  ta: ["இந்தப் பாடத்தை விளக்குங்கள்", "எளிய உதாரணம் தாருங்கள்", "இந்தத் தலைப்பை சுருக்கவும்", "Explain this in Tamil"],
};

export function AiChat({
  lessonId,
  lessonTitle,
  language,
  mode,
  locked,
  fullPage = false,
}: {
  lessonId: string;
  lessonTitle: string;
  language: Language;
  mode: "live" | "demo";
  locked: boolean;
  fullPage?: boolean;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState("");
  const [activeMode, setActiveMode] = useState<"live" | "demo">(mode);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  useEffect(() => {
    setMessages([]);
    setError("");
  }, [lessonId, language]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || thinking || locked) return;
    setError("");
    const history = messages.map((m) => ({ role: m.role === "user" ? ("user" as const) : ("model" as const), text: m.text }));
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setThinking(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, language, message: question, history }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "The assistant could not answer. Try again.");
        if (data.code === "QUIZ_ACTIVE") setError(data.error);
      } else {
        setActiveMode(data.mode);
        setMessages((prev) => [...prev, { role: "assistant", text: data.reply, mode: data.mode, note: data.note }]);
      }
    } catch {
      setError("The assistant could not be reached. The rest of the prototype still works.");
    } finally {
      setThinking(false);
    }
  }

  if (locked) {
    return (
      <div className={`flex flex-col items-center justify-center rounded-xl border border-amber-200 bg-amber-50/60 px-5 py-10 text-center ${fullPage ? "min-h-[420px]" : ""}`}>
        <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <Lock className="h-5 w-5" />
        </span>
        <p className="text-[13px] font-semibold text-amber-900">AI assistance is paused</p>
        <p className="mt-1 max-w-[260px] text-[12px] leading-5 text-amber-800/80">
          An assessment is active. The assistant is unavailable until you submit the quiz.
        </p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${fullPage ? "min-h-[560px]" : ""}`}>
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-600 text-white">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] font-semibold text-navy-900">AI learning assistant</p>
          <p className="truncate text-[10.5px] text-ink-subtle">{lessonTitle}</p>
        </div>
        <Badge tone={activeMode === "live" ? "success" : "warning"}>
          {activeMode === "live" ? "Live Gemini" : "Demo mode"}
        </Badge>
        {messages.length > 0 && (
          <button
            onClick={() => {
              setMessages([]);
              setError("");
            }}
            className="rounded p-1 text-ink-faint hover:bg-navy-50 hover:text-ink"
            aria-label="Clear conversation"
            title="Clear conversation"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-[#fbfcfe] p-4 scroll-thin" style={{ maxHeight: fullPage ? "none" : 420, minHeight: 220 }}>
        {messages.length === 0 && (
          <div className="rounded-lg rounded-tl-sm border border-line bg-white p-3">
            <p className="text-[12px] leading-6 text-ink-muted">
              Hello. I can explain <span className="font-medium text-navy-800">{lessonTitle}</span> in simple terms,
              give an example, or switch to Sinhala or Tamil.
            </p>
            <p className="mt-2 rounded bg-[#f7f9fc] px-2 py-1.5 text-[10.5px] text-ink-faint">
              This panel sends your question and the current lesson notes to the AI service. Do not share personal data.
            </p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={
                m.role === "user"
                  ? "max-w-[85%] rounded-xl rounded-br-sm bg-navy-800 px-3 py-2 text-[12px] leading-5 text-white"
                  : "max-w-[90%] rounded-xl rounded-tl-sm border border-line bg-white px-3 py-2.5"
              }
            >
              {m.role === "assistant" && (
                <div className="mb-1 flex items-center gap-1.5">
                  <Bot className="h-3 w-3 text-teal-600" />
                  <span className="text-[9.5px] font-semibold uppercase tracking-wide text-ink-faint">
                    {m.mode === "live" ? "Gemini" : "Demonstration answer"}
                  </span>
                </div>
              )}
              <p className={`whitespace-pre-line text-[12px] leading-5 ${m.role === "user" ? "text-white" : "text-ink-muted"}`}>
                {m.text}
              </p>
              {m.note && <p className="mt-2 border-t border-line pt-1.5 text-[9.5px] leading-4 text-ink-faint">{m.note}</p>}
            </div>
          </div>
        ))}
        {thinking && (
          <div className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-[11px] text-ink-subtle">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" /> Reading the lesson notes…
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11.5px] text-red-700">{error}</div>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-line bg-white px-3 py-2.5">
        <div className="mb-2 flex gap-1.5 overflow-x-auto pb-0.5 scroll-thin">
          {SUGGESTIONS[language].map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              disabled={thinking}
              className="shrink-0 rounded-full border border-line bg-white px-2.5 py-1 text-[10.5px] text-ink-muted hover:border-teal-300 hover:bg-teal-50/50 hover:text-teal-800 disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about this lesson…"
            className="h-9 flex-1 rounded-lg border border-line bg-white px-3 text-[12px] focus:border-navy-400 focus:outline-none focus:ring-2 focus:ring-navy-100"
            aria-label="Question for the AI assistant"
          />
          <button
            type="submit"
            disabled={thinking || !input.trim()}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-800 text-white hover:bg-navy-700 disabled:bg-navy-200"
            aria-label="Send question"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}

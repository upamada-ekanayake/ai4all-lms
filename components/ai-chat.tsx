"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, Bot, Loader2, Lock, RefreshCw, Send, Sparkles, Trash2 } from "lucide-react";
import { Badge } from "./ui";
import { cn } from "@/lib/cn";
import { learningStrings } from "@/lib/ui-strings";
import type { Language } from "@/lib/types";

interface Message {
  role: "user" | "assistant";
  text: string;
  mode?: "live" | "demo";
  note?: string;
}

function inline(text: string, key: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={`${key}-b${i}`} className="font-semibold text-navy-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={`${key}-c${i}`} className="rounded bg-navy-50 px-1 py-0.5 font-mono text-[10.5px] text-navy-800">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={`${key}-t${i}`}>{part}</React.Fragment>;
  });
}

/** Renders a small, safe subset of Markdown without extra dependencies. */
function Markdown({ text }: { text: string }) {
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
  return (
    <div className="space-y-2">
      {blocks.map((block, bi) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\s*[-•*]\s+/.test(l))) {
          return (
            <ul key={bi} className="space-y-1">
              {lines.map((l, li) => (
                <li key={li} className="flex gap-1.5">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-teal-500" />
                  <span>{inline(l.replace(/^\s*[-•*]\s+/, ""), `b${bi}-${li}`)}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (/^#{1,3}\s/.test(lines[0])) {
          return (
            <p key={bi} className="font-semibold text-navy-900">
              {inline(lines[0].replace(/^#{1,3}\s/, ""), `h${bi}`)}
            </p>
          );
        }
        return (
          <p key={bi}>
            {lines.map((line, li) => (
              <React.Fragment key={li}>
                {li > 0 && <br />}
                {inline(line, `p${bi}-${li}`)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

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
  const t = learningStrings(language).ai;
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState("");
  const [lastAsked, setLastAsked] = useState("");
  const [activeMode, setActiveMode] = useState<"live" | "demo">(mode);
  const [paused, setPaused] = useState(locked);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking]);

  useEffect(() => {
    setMessages([]);
    setError("");
    setPaused(locked);
  }, [lessonId, language, locked]);

  async function send(text: string) {
    const question = text.trim();
    if (!question || thinking || paused) return;
    setError("");
    setLastAsked(question);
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
      const data = await res.json().catch(() => ({}));
      if (res.status === 423) {
        setPaused(true);
        return;
      }
      if (!res.ok) {
        setError(data.error ?? t.error);
        return;
      }
      setActiveMode(data.mode);
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply, mode: data.mode, note: data.note }]);
    } catch {
      setError(t.error);
    } finally {
      setThinking(false);
    }
  }

  if (paused) {
    return (
      <div className={cn("flex flex-col items-center justify-center rounded-xl border border-amber-200 bg-amber-50/60 px-5 py-10 text-center", fullPage && "min-h-[420px]")}>
        <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <Lock className="h-5 w-5" />
        </span>
        <p className="text-[13px] font-semibold text-amber-900">{t.lockedTitle}</p>
        <p className="mt-1 max-w-[260px] text-[12px] leading-5 text-amber-800/80">{t.lockedBody}</p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col", fullPage && "min-h-[560px]")}>
      <div className="flex items-center gap-2 border-b border-line px-4 py-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-600 text-white">
          <Sparkles className="h-3.5 w-3.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] font-semibold text-navy-900">{t.title}</p>
          <p className="truncate text-[10.5px] text-ink-subtle">{lessonTitle}</p>
        </div>
        <Badge tone={activeMode === "live" ? "success" : "warning"}>{activeMode === "live" ? t.live : t.demo}</Badge>
        {messages.length > 0 && (
          <button
            onClick={() => {
              setMessages([]);
              setError("");
            }}
            className="rounded p-1 text-ink-faint hover:bg-navy-50 hover:text-ink"
            aria-label={t.clear}
            title={t.clear}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div
        className="flex-1 space-y-3 overflow-y-auto bg-[#fbfcfe] p-4 scroll-thin"
        style={{ maxHeight: fullPage ? "none" : 520, minHeight: 280 }}
      >
        {messages.length === 0 && (
          <div className="rounded-lg rounded-tl-sm border border-line bg-white p-3">
            <p className="text-[12px] leading-6 text-ink-muted">
              {t.greeting} <span className="font-medium text-navy-800">{lessonTitle}</span>.
            </p>
            <p className="mt-2 rounded bg-[#f7f9fc] px-2 py-1.5 text-[10px] leading-4 text-ink-faint">{t.disclaimer}</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={
                m.role === "user"
                  ? "max-w-[85%] rounded-xl rounded-br-sm bg-navy-800 px-3 py-2 text-[12px] leading-5 text-white"
                  : "max-w-[92%] rounded-xl rounded-tl-sm border border-line bg-white px-3 py-2.5 text-[12px] leading-5 text-ink-muted"
              }
            >
              {m.role === "assistant" && (
                <div className="mb-1 flex items-center gap-1.5">
                  <Bot className="h-3 w-3 text-teal-600" />
                  <span className="text-[9.5px] font-semibold uppercase tracking-wide text-ink-faint">
                    {m.mode === "live" ? t.answerLabel : t.demoAnswerLabel}
                  </span>
                </div>
              )}
              {m.role === "user" ? (
                <p className="whitespace-pre-line">{m.text}</p>
              ) : (
                <Markdown text={m.text} />
              )}
              {m.note && <p className="mt-2 border-t border-line pt-1.5 text-[9.5px] leading-4 text-ink-faint">{m.note}</p>}
            </div>
          </div>
        ))}
        {thinking && (
          <div className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-[11px] text-ink-subtle">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600" /> {t.thinking}
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[11.5px] text-red-700">
            <p className="flex items-start gap-1.5">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
            </p>
            <button
              onClick={() => send(lastAsked)}
              disabled={thinking}
              className="mt-1.5 inline-flex items-center gap-1 rounded border border-red-200 bg-white px-2 py-1 text-[10.5px] font-medium text-red-700 hover:bg-red-50"
            >
              <RefreshCw className="h-3 w-3" /> {t.retry}
            </button>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-line bg-white px-3 py-2.5">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {t.suggestions.map((s) => (
            <button
              key={s}
              onClick={() => send(s)}
              disabled={thinking}
              className="max-w-full truncate rounded-full border border-line bg-white px-2.5 py-1 text-[10.5px] text-ink-muted hover:border-teal-300 hover:bg-teal-50/50 hover:text-teal-800 disabled:opacity-50"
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
            placeholder={t.placeholder}
            className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-white px-3 text-[12px] focus:border-navy-400 focus:outline-none focus:ring-2 focus:ring-navy-100"
            aria-label={t.placeholder}
          />
          <button
            type="submit"
            disabled={thinking || !input.trim()}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-white hover:bg-navy-700 disabled:bg-navy-200"
            aria-label="Send question"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}

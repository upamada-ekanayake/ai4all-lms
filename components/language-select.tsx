"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Check, Languages, Loader2 } from "lucide-react";
import { LANGUAGES } from "@/lib/content";
import type { Language } from "@/lib/types";

export function LanguageSelect({
  current,
  lessonId,
  tone = "dark",
}: {
  current: Language;
  lessonId?: string;
  tone?: "dark" | "light";
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, setPending] = useState<Language | null>(null);

  async function change(language: Language) {
    if (language === current) return;
    setPending(language);
    await fetch("/api/progress/language", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ language }),
    });
    const next = new URLSearchParams(params.toString());
    next.set("lang", language);
    if (lessonId) next.set("lesson", lessonId);
    router.push(`?${next.toString()}`);
    router.refresh();
    setPending(null);
  }

  return (
    <div className="flex items-center gap-2">
      <span className={`hidden items-center gap-1 text-[11px] sm:flex ${tone === "dark" ? "text-white/45" : "text-ink-subtle"}`}>
        <Languages className="h-3.5 w-3.5" /> Language
      </span>
      <div className={`flex rounded-lg border p-0.5 ${tone === "dark" ? "border-white/15 bg-white/[0.06]" : "border-line bg-white"}`}>
        {LANGUAGES.map((l) => (
          <button
            key={l.code}
            onClick={() => change(l.code)}
            disabled={pending !== null}
            className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
              l.code === current
                ? tone === "dark"
                  ? "bg-white text-navy-900"
                  : "bg-navy-800 text-white"
                : tone === "dark"
                  ? "text-white/60 hover:text-white"
                  : "text-ink-muted hover:text-navy-800"
            }`}
            aria-pressed={l.code === current}
            title={`Study in ${l.label}`}
          >
            {pending === l.code ? <Loader2 className="h-3 w-3 animate-spin" /> : l.code === current ? <Check className="h-3 w-3 text-teal-600" /> : null}
            {l.short}
          </button>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { WATCH_THRESHOLD } from "@/lib/progress";
import type { Language } from "@/lib/types";

const COPY: Record<Language, { sample: string; completed: string; met: string; needed: string; play: string; pause: string; position: string; mute: string; unmute: string }> = {
  en: {
    sample: "Lesson video",
    completed: "Completed",
    met: "Watched requirement met",
    needed: "watched · 90% needed",
    play: "Play lesson video",
    pause: "Pause video",
    position: "Video position",
    mute: "Mute video",
    unmute: "Unmute video",
  },
  si: {
    sample: "පාඩම් වීඩියෝව",
    completed: "සම්පූර්ණයි",
    met: "නැරඹීමේ අවශ්‍යතාව සම්පූර්ණයි",
    needed: "නැරඹුවා · 90% අවශ්‍යයි",
    play: "පාඩම් වීඩියෝව වාදනය කරන්න",
    pause: "වීඩියෝව නවත්වන්න",
    position: "වීඩියෝ ස්ථානය",
    mute: "වීඩියෝව නිශ්ශබ්ද කරන්න",
    unmute: "වීඩියෝව ශබ්ද කරන්න",
  },
  ta: {
    sample: "பாட வீடியோ",
    completed: "முடிந்தது",
    met: "பார்த்தல் தேவை நிறைவேறியது",
    needed: "பார்த்தீர்கள் · 90% தேவை",
    play: "பாட வீடியோவை இயக்கு",
    pause: "வீடியோவை நிறுத்து",
    position: "வீடியோ நிலை",
    mute: "வீடியோவை முடக்கு",
    unmute: "வீடியோவை ஒலிக்கச் செய்",
  },
};

function fmt(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function VideoPlayer({
  lessonId,
  language,
  initialWatched,
  initialCompleted,
}: {
  lessonId: string;
  language: Language;
  initialWatched: number;
  initialCompleted: boolean;
}) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSent = useRef(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(60);
  const [watched, setWatched] = useState(initialWatched);
  const [completed, setCompleted] = useState(initialCompleted);
  const [note, setNote] = useState("");
  const c = COPY[language];

  const storageKey = `ai4all.pos.${lessonId}.${language}`;

  useEffect(() => {
    setWatched(initialWatched);
    setCompleted(initialCompleted);
    setTime(0);
    lastSent.current = 0;
  }, [lessonId, language, initialWatched, initialCompleted]);

  async function save(payload: { watched?: number; markComplete?: boolean }) {
    const res = await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId, language, ...payload }),
    });
    if (!res.ok) return null;
    return res.json();
  }

  function onTimeUpdate() {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const pct = Math.min(100, Math.round((v.currentTime / v.duration) * 100));
    setTime(v.currentTime);
    setWatched((w) => Math.max(w, pct));
    if (pct > lastSent.current + 9 || (pct >= WATCH_THRESHOLD && lastSent.current < WATCH_THRESHOLD)) {
      lastSent.current = pct;
      void save({ watched: pct }).then(async (data) => {
        if (data?.completed && !completed) {
          setCompleted(true);
          router.refresh();
        }
      });
    }
    try {
      localStorage.setItem(storageKey, String(v.currentTime));
    } catch {}
  }

  const pct = duration ? Math.min(100, Math.round((time / duration) * 100)) : 0;

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-navy-950">
      <div className="relative aspect-video w-full bg-navy-950">
        <video
          ref={videoRef}
          src="/media/ai4all-explainer.mp4"
          poster="/media/ai4all-explainer-poster.jpg"
          muted={muted}
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
          onTimeUpdate={onTimeUpdate}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            setDuration(v.duration || 60);
            try {
              const saved = Number(localStorage.getItem(storageKey) ?? 0);
              if (saved > 1 && saved < (v.duration || 60) - 2) v.currentTime = saved;
            } catch {}
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />

        <div className="absolute left-4 top-3 flex gap-2">
          <span className="rounded-md bg-black/35 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/75 backdrop-blur">
            {c.sample}
          </span>
        </div>

        {completed && (
          <div className="absolute right-4 top-3 flex items-center gap-1.5 rounded-md bg-emerald-600/90 px-2 py-1 text-[10.5px] font-medium text-white">
            <CheckCircle2 className="h-3 w-3" /> {c.completed}
          </div>
        )}

        {!playing && (
          <button
            onClick={() => {
              const v = videoRef.current;
              if (!v) return;
              if (v.ended) v.currentTime = 0;
              void v.play();
            }}
            className="absolute inset-0 flex items-center justify-center bg-gradient-to-t from-navy-950/60 via-transparent to-transparent transition hover:bg-navy-950/30"
            aria-label={c.play}
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-navy-900 shadow-lg transition hover:scale-105">
              <Play className="ml-0.5 h-6 w-6" fill="currentColor" />
            </span>
          </button>
        )}
      </div>

      <div className="space-y-2 bg-navy-950 px-4 pb-3 pt-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              const v = videoRef.current;
              if (!v) return;
              if (v.paused) void v.play();
              else v.pause();
            }}
            className="text-white/80 hover:text-white"
            aria-label={playing ? c.pause : c.play}
          >
            {playing ? <Pause className="h-4 w-4" fill="currentColor" /> : <Play className="h-4 w-4" fill="currentColor" />}
          </button>
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={time}
            onChange={(e) => {
              const v = videoRef.current;
              if (!v) return;
              v.currentTime = Number(e.target.value);
              setTime(Number(e.target.value));
            }}
            className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/20 accent-teal-400"
            aria-label={c.position}
            style={{
              background: `linear-gradient(to right, #45b6a8 ${pct}%, rgba(255,255,255,0.2) ${pct}%)`,
            }}
          />
          <span className="w-[74px] text-right font-mono text-[10.5px] text-white/55">
            {fmt(time)} / {fmt(duration)}
          </span>
          <button onClick={() => setMuted((m) => !m)} className="text-white/70 hover:text-white" aria-label={muted ? c.unmute : c.mute}>
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[10.5px] text-white/45">
            <span className={`h-1.5 w-1.5 rounded-full ${watched >= WATCH_THRESHOLD ? "bg-emerald-400" : "bg-teal-400"}`} />
            {watched >= WATCH_THRESHOLD ? `${c.met} (90%)` : `${Math.max(watched, pct)}% ${c.needed}`}
          </div>
          <span className="text-[10px] text-white/35">Close captions are not available in this sample.</span>
        </div>
        {note && <p className="text-[10.5px] text-emerald-300">{note}</p>}
      </div>
    </div>
  );
}

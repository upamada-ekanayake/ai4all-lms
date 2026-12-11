"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { WATCH_THRESHOLD } from "@/lib/progress";
import type { Language } from "@/lib/types";
import { Badge } from "./ui";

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
  const [duration, setDuration] = useState(24);
  const [watched, setWatched] = useState(initialWatched);
  const [completed, setCompleted] = useState(initialCompleted);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState("");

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
          setNote("Lesson complete. Your course progress has been updated.");
          router.refresh();
        }
      });
    }
    try {
      localStorage.setItem(storageKey, String(v.currentTime));
    } catch {}
  }

  async function markComplete() {
    setSaving(true);
    const data = await save({ watched: Math.max(watched, WATCH_THRESHOLD), markComplete: true });
    setSaving(false);
    if (data?.completed) {
      setCompleted(true);
      setWatched(Math.max(watched, WATCH_THRESHOLD));
      setNote("Lesson marked complete. Your course progress has been updated.");
      router.refresh();
    }
  }

  const pct = duration ? Math.min(100, Math.round((time / duration) * 100)) : 0;

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-navy-950">
      <div className="relative aspect-video w-full bg-navy-950">
        <video
          ref={videoRef}
          src="/media/ai4all-sample.mp4"
          poster="/media/ai4all-poster.jpg"
          muted={muted}
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
          onTimeUpdate={onTimeUpdate}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            setDuration(v.duration || 24);
            try {
              const saved = Number(localStorage.getItem(storageKey) ?? 0);
              if (saved > 1 && saved < (v.duration || 24) - 2) v.currentTime = saved;
            } catch {}
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
        />

        <div className="absolute left-4 top-3 flex gap-2">
          <span className="rounded-md bg-black/40 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white/80 backdrop-blur">
            Sample video
          </span>
          <span className="rounded-md bg-teal-600/85 px-2 py-1 text-[10px] font-semibold text-white">Ai4All demo</span>
        </div>

        {completed && (
          <div className="absolute right-4 top-3 flex items-center gap-1.5 rounded-md bg-emerald-600/90 px-2 py-1 text-[10.5px] font-medium text-white">
            <CheckCircle2 className="h-3 w-3" /> Completed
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
            aria-label="Play demonstration video"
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
            aria-label={playing ? "Pause video" : "Play video"}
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
            aria-label="Video position"
            style={{
              background: `linear-gradient(to right, #45b6a8 ${pct}%, rgba(255,255,255,0.2) ${pct}%)`,
            }}
          />
          <span className="w-[74px] text-right font-mono text-[10.5px] text-white/55">
            {fmt(time)} / {fmt(duration)}
          </span>
          <button onClick={() => setMuted((m) => !m)} className="text-white/70 hover:text-white" aria-label={muted ? "Unmute video" : "Mute video"}>
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[10.5px] text-white/45">
            <span className={`h-1.5 w-1.5 rounded-full ${watched >= WATCH_THRESHOLD ? "bg-emerald-400" : "bg-teal-400"}`} />
            {watched >= WATCH_THRESHOLD
              ? "Watched requirement met (90%)"
              : `${Math.max(watched, pct)}% watched · ${WATCH_THRESHOLD}% needed`}
          </div>
          {!completed && (
            <button
              onClick={markComplete}
              disabled={saving}
              className="flex items-center gap-1 rounded border border-dashed border-white/25 px-2 py-0.5 text-[10px] text-white/60 hover:border-white/40 hover:text-white/90"
            >
              {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <RotateCcw className="h-3 w-3" />}
              Demo control: mark lesson complete
            </button>
          )}
        </div>
        {note && <p className="text-[10.5px] text-emerald-300">{note}</p>}
      </div>
    </div>
  );
}

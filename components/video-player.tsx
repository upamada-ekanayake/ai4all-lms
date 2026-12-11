"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { WATCH_THRESHOLD } from "@/lib/progress";
import type { CoverageInterval, Language } from "@/lib/types";

const COPY: Record<Language, { sample: string; completed: string; met: string; needed: string; play: string; pause: string; position: string; mute: string; unmute: string; rejected: string }> = {
  en: {
    sample: "Sample English video",
    completed: "Completed",
    met: "Verified coverage met",
    needed: "verified · 90% needed",
    play: "Play lesson video",
    pause: "Pause video",
    position: "Video position",
    mute: "Mute video",
    unmute: "Unmute video",
    rejected: "Progress was not saved because the report was not plausible. Keep playing normally.",
  },
  si: {
    sample: "ආදර්ශ ඉංග්‍රීසි වීඩියෝව",
    completed: "සම්පූර්ණයි",
    met: "තහවුරු කළ ආවරණය සම්පූර්ණයි",
    needed: "තහවුරු කළ · 90% අවශ්‍යයි",
    play: "පාඩම් වීඩියෝව වාදනය කරන්න",
    pause: "වීඩියෝව නවත්වන්න",
    position: "වීඩියෝ ස්ථානය",
    mute: "වීඩියෝව නිශ්ශබ්ද කරන්න",
    unmute: "වීඩියෝව ශබ්ද කරන්න",
    rejected: "වාර්තාව විශ්වාස කළ නොහැකි බැවින් ප්‍රගතිය සුරකින්නේ නැත. සාමාන්‍ය ලෙස වාදනය කරන්න.",
  },
  ta: {
    sample: "மாதிரி ஆங்கில வீடியோ",
    completed: "முடிந்தது",
    met: "சரிபார்க்கப்பட்ட பார்வை நிறைவேறியது",
    needed: "சரிபார்க்கப்பட்டது · 90% தேவை",
    play: "பாட வீடியோவை இயக்கு",
    pause: "வீடியோவை நிறுத்து",
    position: "வீடியோ நிலை",
    mute: "வீடியோவை முடக்கு",
    unmute: "வீடியோவை ஒலிக்கச் செய்",
    rejected: "அறிக்கை நம்பகமற்றது என்பதால் முன்னேற்றம் சேமிக்கப்படவில்லை. வழக்கமாக இயக்கவும்.",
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
  const lastTime = useRef(0);
  const playedPending = useRef(0);
  const segmentsPending = useRef<CoverageInterval[]>([]);
  const saving = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(60);
  const [coverage, setCoverage] = useState(initialWatched);
  const [completed, setCompleted] = useState(initialCompleted);
  const [note, setNote] = useState("");
  const c = COPY[language];
  const storageKey = `ai4all.pos.${lessonId}.${language}`;

  useEffect(() => {
    setCoverage(initialWatched);
    setCompleted(initialCompleted);
    setTime(0);
    playedPending.current = 0;
    segmentsPending.current = [];
  }, [lessonId, language, initialWatched, initialCompleted]);

  async function flush(keepalive = false) {
    if (saving.current) return;
    const played = playedPending.current;
    const segments = segmentsPending.current;
    if (played < 1 || segments.length === 0 || !Number.isFinite(duration)) return;
    saving.current = true;
    playedPending.current = 0;
    segmentsPending.current = [];
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, language, duration, playedSeconds: played, segments }),
        keepalive,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNote(data.error ?? c.rejected);
        return;
      }
      setNote("");
      setCoverage(data.watched ?? 0);
      if (data.completed && !completed) {
        setCompleted(true);
        router.refresh();
      }
      if (typeof data.completed === "boolean") setCompleted(data.completed);
    } catch {
      // A failed report is dropped. Local position still resumes for the learner.
    } finally {
      saving.current = false;
    }
  }

  useEffect(() => {
    function onHide() {
      if (document.visibilityState === "hidden") void flush(true);
    }
    function onPageHide() {
      void flush(true);
    }
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onPageHide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, language, duration, completed]);

  function onTimeUpdate() {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const now = v.currentTime;
    const pct = Math.min(100, (now / v.duration) * 100);
    setTime(now);

    // Only forward playback adds coverage. Seeks, jumps, pauses and buffering do not.
    if (!v.paused && !v.seeking) {
      const delta = now - lastTime.current;
      if (delta > 0 && delta <= 1.2) {
        playedPending.current += delta;
        const start = Math.max(0, ((now - delta) / v.duration) * 100);
        segmentsPending.current.push([start, pct]);
      }
    }
    lastTime.current = now;
    try {
      localStorage.setItem(storageKey, String(now));
    } catch {}
    if (playedPending.current >= 4 || segmentsPending.current.length >= 6) void flush();
  }

  const positionPct = duration ? Math.min(100, Math.round((time / duration) * 100)) : 0;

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
              lastTime.current = v.currentTime;
            } catch {}
          }}
          onSeeking={() => {
            lastTime.current = videoRef.current?.currentTime ?? lastTime.current;
          }}
          onSeeked={() => {
            lastTime.current = videoRef.current?.currentTime ?? lastTime.current;
          }}
          onPause={() => {
            setPlaying(false);
            void flush();
          }}
          onPlay={() => setPlaying(true)}
          onEnded={() => {
            setPlaying(false);
            void flush();
          }}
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
              lastTime.current = Number(e.target.value);
            }}
            className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/20 accent-teal-400"
            aria-label={c.position}
            style={{
              background: `linear-gradient(to right, #45b6a8 ${positionPct}%, rgba(255,255,255,0.2) ${positionPct}%)`,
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
            <span className={`h-1.5 w-1.5 rounded-full ${coverage >= WATCH_THRESHOLD ? "bg-emerald-400" : "bg-teal-400"}`} />
            {coverage >= WATCH_THRESHOLD ? `${c.met} (90%)` : `${Math.min(100, coverage)}% ${c.needed}`}
          </div>
          <span className="text-[10px] text-white/35">Close captions are not available in this sample.</span>
        </div>
        {note && <p className="text-[10.5px] text-amber-300">{note}</p>}
      </div>
    </div>
  );
}

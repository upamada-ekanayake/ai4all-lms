"use client";

import { useState } from "react";
import { ActivityChart } from "./admin-charts";

export function PeriodActivity({ data }: { data: { label: string; lessons: number; quizzes: number }[] }) {
  const [weeks, setWeeks] = useState(8);
  return (
    <div>
      <div className="mb-3 flex items-center justify-end gap-1">
        {[4, 8, 12].map((w) => (
          <button
            key={w}
            onClick={() => setWeeks(w)}
            className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${weeks === w ? "bg-navy-800 text-white" : "bg-[#f7f9fc] text-ink-muted hover:bg-navy-50"}`}
          >
            {w} weeks
          </button>
        ))}
      </div>
      <ActivityChart data={data.slice(-weeks)} />
    </div>
  );
}

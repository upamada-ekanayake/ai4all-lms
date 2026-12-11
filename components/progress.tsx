"use client";

export function Progress({
  value,
  tone = "navy",
}: {
  value: number;
  tone?: "navy" | "teal" | "success";
}) {
  const safe = Math.max(0, Math.min(100, Math.round(value)));
  const tones = {
    navy: "bg-navy-700",
    teal: "bg-teal-500",
    success: "bg-emerald-500",
  };
  return (
    <div
      className="h-1.5 w-full overflow-hidden rounded-full bg-[#eef1f6]"
      role="progressbar"
      aria-valuenow={safe}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ${tones[tone]}`}
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}

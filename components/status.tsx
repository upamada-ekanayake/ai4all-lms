export function StatusDot({
  tone = "neutral",
}: {
  tone?: "neutral" | "navy" | "teal" | "success" | "warning" | "danger" | "info";
}) {
  const map = {
    neutral: "bg-gray-400",
    navy: "bg-navy-600",
    teal: "bg-teal-500",
    success: "bg-emerald-500",
    warning: "bg-amber-500",
    danger: "bg-red-500",
    info: "bg-sky-500",
  };
  return <span className={`inline-block h-1.5 w-1.5 rounded-full ${map[tone]}`} aria-hidden />;
}

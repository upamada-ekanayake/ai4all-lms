"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const tooltipStyle = {
  contentStyle: {
    borderRadius: 8,
    border: "1px solid #e4e7ec",
    boxShadow: "0 8px 24px -12px rgba(16,24,40,0.2)",
    fontSize: 11,
    padding: "6px 10px",
  },
  labelStyle: { color: "#475467", fontSize: 10, marginBottom: 2 },
};

export function ActivityChart({ data }: { data: { label: string; lessons: number; quizzes: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={230}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
        <defs>
          <linearGradient id="lessonFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#355380" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#355380" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="quizFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#45b6a8" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#45b6a8" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#eef1f6" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#98a2b3" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: "#98a2b3" }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip {...tooltipStyle} />
        <Area type="monotone" dataKey="lessons" name="Lessons" stroke="#355380" strokeWidth={2} fill="url(#lessonFill)" />
        <Area type="monotone" dataKey="quizzes" name="Assessments" stroke="#45b6a8" strokeWidth={2} fill="url(#quizFill)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function BatchChart({ data }: { data: { name: string; students: number; progress: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={210}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }} barSize={34}>
        <CartesianGrid stroke="#eef1f6" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#98a2b3" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: "#98a2b3" }} axisLine={false} tickLine={false} domain={[0, 100]} />
        <Tooltip {...tooltipStyle} formatter={(value: number) => [`${value}%`, "Average progress"]} />
        <Bar dataKey="progress" radius={[4, 4, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={i === 0 ? "#355380" : i === 1 ? "#45b6a8" : "#9db3d1"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ScoreChart({ data }: { data: { band: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={190}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }} barSize={30}>
        <CartesianGrid stroke="#eef1f6" vertical={false} />
        <XAxis dataKey="band" tick={{ fontSize: 10, fill: "#98a2b3" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: "#98a2b3" }} axisLine={false} tickLine={false} allowDecimals={false} />
        <Tooltip {...tooltipStyle} />
        <Bar dataKey="count" name="Attempts" radius={[4, 4, 0, 0]} fill="#355380" />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function LanguageChart({ data }: { data: { label: string; count: number }[] }) {
  const colors = ["#2a4269", "#26998c", "#9db3d1"];
  return (
    <ResponsiveContainer width="100%" height={190}>
      <PieChart>
        <Pie data={data} dataKey="count" nameKey="label" innerRadius={46} outerRadius={68} paddingAngle={2} stroke="none">
          {data.map((_, i) => (
            <Cell key={i} fill={colors[i % colors.length]} />
          ))}
        </Pie>
        <Tooltip {...tooltipStyle} />
      </PieChart>
    </ResponsiveContainer>
  );
}

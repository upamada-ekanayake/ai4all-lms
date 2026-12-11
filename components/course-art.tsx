export function CourseArt({ accent }: { accent: "navy" | "teal" }) {
  if (accent === "teal") {
    return (
      <svg viewBox="0 0 480 220" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="Abstract course illustration">
        <defs>
          <linearGradient id="tealBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f3f3c" />
            <stop offset="100%" stopColor="#17625c" />
          </linearGradient>
        </defs>
        <rect width="480" height="220" fill="url(#tealBg)" />
        <g opacity="0.25" stroke="#aee5dd" strokeWidth="1">
          {Array.from({ length: 9 }).map((_, i) => (
            <line key={i} x1={i * 60} y1="0" x2={i * 60} y2="220" />
          ))}
          {Array.from({ length: 5 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 44} x2="480" y2={i * 44} />
          ))}
        </g>
        <g transform="translate(250 150)">
          {[44, 74, 104, 128].map((h, i) => (
            <rect
              key={i}
              x={i * 44}
              y={-h}
              width="24"
              height={h}
              rx="4"
              fill={i === 3 ? "#7bd1c6" : "#aee5dd"}
              opacity={0.45 + i * 0.16}
            />
          ))}
        </g>
        <circle cx="108" cy="82" r="34" fill="none" stroke="#7bd1c6" strokeWidth="1.5" opacity="0.8" />
        <circle cx="108" cy="82" r="10" fill="#7bd1c6" />
        <circle cx="142" cy="56" r="4" fill="#d6f2ee" />
        <circle cx="78" cy="110" r="3" fill="#d6f2ee" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 480 220" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="Abstract course illustration">
      <defs>
        <linearGradient id="navyBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#16243c" />
          <stop offset="100%" stopColor="#2a4269" />
        </linearGradient>
      </defs>
      <rect width="480" height="220" fill="url(#navyBg)" />
      <g opacity="0.16" stroke="#c8d5e8">
        <circle cx="360" cy="60" r="120" fill="none" />
        <circle cx="360" cy="60" r="80" fill="none" />
        <circle cx="360" cy="60" r="40" fill="none" />
        <path d="M0 160 L120 60 L240 160 L360 60 L480 160" fill="none" />
      </g>
      <g>
        <circle cx="120" cy="150" r="7" fill="#45b6a8" />
        <circle cx="204" cy="104" r="5" fill="#9db3d1" />
        <circle cx="288" cy="138" r="9" fill="#7bd1c6" />
        <circle cx="372" cy="86" r="4" fill="#c8d5e8" />
        <path d="M120 150 L204 104 L288 138 L372 86" stroke="#7bd1c6" strokeWidth="1.5" fill="none" opacity="0.7" />
      </g>
      <rect x="56" y="40" width="86" height="8" rx="4" fill="#9db3d1" opacity="0.8" />
      <rect x="56" y="58" width="52" height="6" rx="3" fill="#9db3d1" opacity="0.4" />
      <g opacity="0.9">
        <rect x="300" y="176" width="120" height="10" rx="5" fill="#ffffff" opacity="0.12" />
        <rect x="300" y="176" width="76" height="10" rx="5" fill="#7bd1c6" opacity="0.8" />
      </g>
    </svg>
  );
}

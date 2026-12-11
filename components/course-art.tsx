export function CourseArt({ accent }: { accent: "navy" | "teal" }) {
  if (accent === "teal") {
    return (
      <svg viewBox="0 0 480 220" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="Illustration of grouped data points forming clusters">
        <defs>
          <linearGradient id="tealBg2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0c3a37" />
            <stop offset="55%" stopColor="#14544f" />
            <stop offset="100%" stopColor="#1a6b63" />
          </linearGradient>
          <radialGradient id="tealGlow" cx="0.7" cy="0.25" r="0.7">
            <stop offset="0%" stopColor="#7bd1c6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#7bd1c6" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="480" height="220" fill="url(#tealBg2)" />
        <rect width="480" height="220" fill="url(#tealGlow)" />
        <g opacity="0.18" stroke="#bfeee7" strokeWidth="0.6">
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={`v${i}`} x1={40 + i * 57} y1="26" x2={40 + i * 57} y2="194" />
          ))}
          {Array.from({ length: 4 }).map((_, i) => (
            <line key={`h${i}`} x1="40" y1={26 + i * 56} x2="440" y2={26 + i * 56} />
          ))}
        </g>

        {/* axes */}
        <path d="M40 26 V194 H440" stroke="#bfeee7" strokeWidth="1.2" fill="none" opacity="0.55" />

        {/* cluster A */}
        <ellipse cx="150" cy="120" rx="78" ry="58" fill="#7bd1c6" opacity="0.08" />
        <g fill="#aee5dd">
          <circle cx="112" cy="96" r="4" />
          <circle cx="136" cy="122" r="5" />
          <circle cx="164" cy="102" r="3.5" />
          <circle cx="180" cy="132" r="4.5" />
          <circle cx="146" cy="150" r="3.5" />
          <circle cx="104" cy="136" r="3" />
        </g>

        {/* cluster B */}
        <ellipse cx="345" cy="82" rx="72" ry="50" fill="#d6f2ee" opacity="0.07" />
        <g fill="#d6f2ee">
          <circle cx="318" cy="66" r="4" />
          <circle cx="344" cy="88" r="5.5" />
          <circle cx="372" cy="70" r="3.5" />
          <circle cx="362" cy="104" r="4" />
          <circle cx="326" cy="100" r="3" />
        </g>

        {/* cluster C */}
        <g fill="#7bd1c6" opacity="0.8">
          <circle cx="288" cy="160" r="4" />
          <circle cx="312" cy="152" r="3" />
          <circle cx="330" cy="168" r="4.5" />
        </g>

        {/* centroid markers */}
        <g fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.75">
          <circle cx="146" cy="122" r="10" />
          <circle cx="345" cy="82" r="10" />
        </g>
        <g fill="#ffffff">
          <circle cx="146" cy="122" r="3" />
          <circle cx="345" cy="82" r="3" />
        </g>

        <g opacity="0.55">
          <rect x="300" y="188" width="120" height="3" rx="1.5" fill="#7bd1c6" />
          <rect x="300" y="188" width="72" height="3" rx="1.5" fill="#d6f2ee" />
        </g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 480 220" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="Illustration of a three-layer neural network">
      <defs>
        <linearGradient id="navyBg2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0d182a" />
          <stop offset="60%" stopColor="#16243c" />
          <stop offset="100%" stopColor="#23395c" />
        </linearGradient>
        <radialGradient id="navyGlow" cx="0.25" cy="0.2" r="0.8">
          <stop offset="0%" stopColor="#7bd1c6" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#7bd1c6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="480" height="220" fill="url(#navyBg2)" />
      <rect width="480" height="220" fill="url(#navyGlow)" />

      {/* connection lines */}
      <g stroke="#7bd1c6" strokeWidth="0.7" opacity="0.38">
        {[62, 110, 158].map((y1) =>
          [52, 110, 168].map((y2) => <line key={`a${y1}-${y2}`} x1="128" y1={y1} x2="248" y2={y2} />),
        )}
        {[52, 110, 168].map((y1) =>
          [74, 146].map((y2) => <line key={`b${y1}-${y2}`} x1="248" y1={y1} x2="368" y2={y2} />),
        )}
      </g>

      {/* input layer */}
      <g>
        {[62, 110, 158].map((y, i) => (
          <g key={`in${y}`}>
            <circle cx="128" cy={y} r="17" fill="#1e3150" stroke="#7bd1c6" strokeWidth="1" opacity={0.9} />
            <circle cx="128" cy={y} r="5" fill={i === 1 ? "#7bd1c6" : "#9db3d1"} />
          </g>
        ))}
      </g>

      {/* hidden layer */}
      <g>
        {[52, 110, 168].map((y, i) => (
          <g key={`hid${y}`}>
            <circle cx="248" cy={y} r={i === 1 ? 21 : 18} fill="#203555" stroke={i === 1 ? "#aee5dd" : "#5b7398"} strokeWidth="1" />
            <circle cx="248" cy={y} r="5" fill={i === 1 ? "#aee5dd" : "#7d93b5"} />
          </g>
        ))}
      </g>

      {/* output layer */}
      <g>
        {[74, 146].map((y, i) => (
          <g key={`out${y}`}>
            <circle cx="368" cy={y} r="15" fill="#1b2c48" stroke="#7bd1c6" strokeWidth="1" />
            <circle cx="368" cy={y} r="4" fill={i === 0 ? "#7bd1c6" : "#5b7398"} />
          </g>
        ))}
      </g>

      {/* labels as graphic ticks */}
      <g fill="#c8d5e8" opacity="0.5">
        <rect x="106" y="196" width="44" height="3" rx="1.5" />
        <rect x="226" y="196" width="44" height="3" rx="1.5" />
        <rect x="346" y="196" width="44" height="3" rx="1.5" />
      </g>

      {/* pulse accents */}
      <circle cx="248" cy="110" r="30" fill="none" stroke="#7bd1c6" strokeWidth="0.8" opacity="0.3" />
      <circle cx="248" cy="110" r="42" fill="none" stroke="#7bd1c6" strokeWidth="0.6" opacity="0.16" />
    </svg>
  );
}

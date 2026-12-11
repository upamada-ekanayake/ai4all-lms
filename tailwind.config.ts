import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#f3f6fb", 100: "#e6ecf5", 200: "#c8d5e8", 300: "#9db3d1",
          400: "#6a8ab5", 500: "#476b9b", 600: "#355380", 700: "#2a4269",
          800: "#1e3150", 900: "#16243c", 950: "#0d182a",
        },
        teal: {
          50: "#effaf8", 100: "#d6f2ee", 200: "#aee5dd", 300: "#7bd1c6",
          400: "#45b6a8", 500: "#26998c", 600: "#1a7b71", 700: "#17625c",
          800: "#164e4a", 900: "#15413e",
        },
        ink: { DEFAULT: "#101828", muted: "#475467", subtle: "#667085", faint: "#98a2b3" },
        line: { DEFAULT: "#e4e7ec", strong: "#d0d5dd" },
        canvas: "#f6f8fb",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        si: ["var(--font-sinhala)", "Noto Sans Sinhala", "sans-serif"],
        ta: ["var(--font-tamil)", "Noto Sans Tamil", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)",
        lift: "0 12px 32px -12px rgba(16,24,40,0.18)",
      },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
      },
      animation: {
        "fade-up": "fade-up .35s ease-out both",
        "fade-in": "fade-in .25s ease-out both",
      },
    },
  },
  plugins: [],
};
export default config;

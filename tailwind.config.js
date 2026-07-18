/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        aethel: {
          bg: "#050505",
          ink: "#0a0a0c",
          glass: "rgba(255,255,255,0.05)",
          line: "rgba(255,255,255,0.10)",
          accent: "#3b82f6",
          accent2: "#818cf8",
        },
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        glow: "0 0 30px rgba(59,130,246,0.30)",
        glowSoft: "0 0 60px rgba(59,130,246,0.20)",
        ring: "inset 0 0 0 1px rgba(255,255,255,0.06)",
      },
      keyframes: {
        floatY: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.9)", opacity: "0.6" },
          "70%": { transform: "scale(1.4)", opacity: "0" },
          "100%": { transform: "scale(1.4)", opacity: "0" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        caret: {
          "0%,49%": { opacity: "1" },
          "50%,100%": { opacity: "0" },
        },
      },
      animation: {
        floatY: "floatY 6s ease-in-out infinite",
        pulseRing: "pulseRing 2.6s cubic-bezier(0.16,1,0.3,1) infinite",
        shimmer: "shimmer 2.4s linear infinite",
        caret: "caret 1.1s steps(2) infinite",
      },
      transitionTimingFunction: {
        aethel: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

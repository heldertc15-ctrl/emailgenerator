import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        workspace: {
          bg:       "#0c0c0e",
          raised:   "#141416",
          panel:    "#1a1a1e",
          input:    "#111113",
        },
        border: {
          DEFAULT:  "#27272c",
          dim:      "#1f1f23",
        },
        ink: {
          DEFAULT:  "#ededef",
          muted:    "#7c7c86",
          faint:    "#4e4e58",
        },
        accent: {
          DEFAULT:  "#6c5ce7",
          soft:     "rgba(108, 92, 231, 0.12)",
          glow:     "rgba(108, 92, 231, 0.15)",
        },
        success:    "#00d68f",
        danger:     "#ff6b6b",
      },
      fontFamily: {
        sans:    ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-monospace", "monospace"],
      },
      animation: {
        "slide-up":  "slide-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in":   "fade-in 0.4s ease both",
        "shimmer":   "shimmer 1.5s infinite",
      },
      keyframes: {
        "slide-up": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
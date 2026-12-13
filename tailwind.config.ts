import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#FAF7F2",
        ink: "#181512",
        surface: "#FFFFFF",
        line: "#E5DFD5",
        accent: { DEFAULT: "#C85A32", strong: "#A8431F" }, // strong = AA for small text
        sage: "#3E5C4B",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],   // Fraunces
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],  // Manrope
      },
      fontSize: {
        hero: ["clamp(3.25rem, 9vw, 8rem)", { lineHeight: "0.95", letterSpacing: "-0.04em" }],
        h1: ["clamp(2.5rem, 5vw, 4.5rem)", { lineHeight: "1", letterSpacing: "-0.03em" }],
        h2: ["clamp(1.75rem, 3vw, 2.75rem)", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
        index: ["0.75rem", { lineHeight: "1", letterSpacing: "0.14em" }],
      },
      spacing: { gutter: "clamp(1rem, 3vw, 2rem)" },
      borderRadius: { card: "0.75rem", pill: "999px" },
      transitionTimingFunction: { spring: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
    },
  },
  plugins: [],
} satisfies Config;

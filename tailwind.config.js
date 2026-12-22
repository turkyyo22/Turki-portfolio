/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}", 
  ],
  theme: {
    extend: {
      // Written as RGB channels so opacity modifiers (bg-cyan/15, border-cyan/25) work.
      // A plain var() colour gives Tailwind nothing to apply the opacity to, so those
      // classes would silently produce no CSS. The channels live in globals.css.
      colors: {
        deep: "rgb(var(--bg-deep-rgb) / <alpha-value>)",
        cyan: "rgb(var(--accent-cyan-rgb) / <alpha-value>)",
        blue: "rgb(var(--accent-blue-rgb) / <alpha-value>)",
        muted: "rgb(var(--text-muted-rgb) / <alpha-value>)",
        // The admin area's colours.
        floor: "rgb(var(--floor-rgb) / <alpha-value>)",
        paper: "rgb(var(--paper-rgb) / <alpha-value>)",
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        soft: "rgb(var(--soft-rgb) / <alpha-value>)",
        rule: "rgb(var(--rule-rgb) / <alpha-value>)",
        edge: "rgb(var(--edge-rgb) / <alpha-value>)",
        tape: "rgb(var(--tape-rgb) / <alpha-value>)",
        "tape-ink": "rgb(var(--tape-ink-rgb) / <alpha-value>)",
        spike: "rgb(var(--spike-rgb) / <alpha-value>)",
        danger: "rgb(var(--danger-rgb) / <alpha-value>)",
        good: "rgb(var(--good-rgb) / <alpha-value>)",
      },
      fontFamily: {
        label: ["var(--font-label)", "sans-serif"],
        // For code. Tailwind's own list ends in Courier New, whose Arabic is hard to read.
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "Liberation Mono", "var(--font-label)", "monospace"],
      },
      backgroundColor: {
        glass: "var(--glass-panel)",
      },
      borderColor: {
        glass: "var(--glass-border)",
      }
    },
  },
  plugins: [],
};
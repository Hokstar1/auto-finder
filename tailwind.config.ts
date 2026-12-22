import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          black: "#0A0A0A",
          red: "#E10600",
          "red-dark": "#B80500",
          white: "#FFFFFF",
          gray: "#F4F4F4",
          "gray-border": "#E2E2E2",
          muted: "#525252",
        },
      },
      fontFamily: {
        display: [
          "var(--font-display)",
          "Barlow Condensed",
          "Impact",
          "Arial Narrow",
          "sans-serif",
        ],
        sans: [
          "var(--font-sans)",
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 4px 20px -4px rgba(10, 10, 10, 0.08)",
        "card-hover": "0 12px 28px -6px rgba(10, 10, 10, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;

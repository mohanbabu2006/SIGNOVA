/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0b1020",
        foreground: "#f1f5f9",

        card: "rgba(25, 32, 55, 0.72)",
        input: "rgba(15, 23, 42, 0.8)",

        border: "rgba(148, 163, 184, 0.15)",

        primary: "#67e8f9",
        electric: "#818cf8",
        accent: "#c084fc",

        muted: "rgba(51, 65, 85, 0.65)",
        "muted-foreground": "#94a3b8",

        ink: "#f1f5f9",

        brand: {
          DEFAULT: "#67e8f9",
          dark: "#0891b2",
          soft: "rgba(103, 232, 249, 0.12)",
        },
      },

      fontFamily: {
        sans: ["Inter", "Segoe UI", "system-ui", "sans-serif"],
      },

      borderRadius: {
        xl: "0.9rem",
        "2xl": "1.2rem",
      },

      boxShadow: {
        glow: "0 0 30px rgba(103, 232, 249, 0.12)",
      },
    },
  },
  plugins: [],
};
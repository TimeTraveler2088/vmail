import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        cyan: {
          50: "#f0f8ff",
          100: "#e0f0fe",
          200: "#bae0fd",
          300: "#7cc8fc",
          400: "#38aaf8",
          500: "#1694f6",
          600: "#0070dc",
          700: "#0052b4",
          800: "#064491",
          900: "#0b3875",
          950: "#0c1d36",
        },
        blue: {
          50: "#f0f7ff",
          100: "#e0effe",
          200: "#baddfd",
          300: "#7dc2fc",
          400: "#38a3f8",
          500: "#1694f6",
          600: "#0070dc",
          700: "#0052b4",
          800: "#08448f",
          900: "#132b4c",
          950: "#0c1d36",
        },
        slate: {
          50: "#f8fbff",
          100: "#edf5ff",
          200: "#d9e6f5",
          300: "#b8cde4",
          400: "#7288a2",
          500: "#526780",
          600: "#394f6b",
          700: "#243b59",
          800: "#132b4c",
          900: "#0c1d36",
          950: "#071224",
        },
      },
    },
  },
  plugins: [typography],
} satisfies Config;

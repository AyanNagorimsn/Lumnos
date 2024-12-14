import autoprefixer from "autoprefixer";

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        black: "rgb(var(--black) / <alpha-value>)",
        white: "rgb(var(--white) / <alpha-value>)",

        primary: "rgb(var(--primary) / <alpha-value>)",
        text: "rgb(var(--text) / <alpha-value>)",
      },
    },
  },
  plugins: [autoprefixer],
};

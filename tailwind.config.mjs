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
        black: "rgb(var(--black))",
        white: "rgb(var(--white))",

        primary: "rgb(var(--primary))",
        text: "rgb(var(--text))",
      },
    },
  },
  plugins: [autoprefixer],
};

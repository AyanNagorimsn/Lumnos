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
      screens: {
        xs: "480px",
        "2xl": "1400px",
        "3xl": "1800px",
        "4xl": "2500px",

        // These already exist
        // sm: "640px",
        // md: "768px",
        // lg: "1024px",
        // xl: "1280px",
      },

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

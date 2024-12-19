import autoprefixer from 'autoprefixer';

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    extend: {
      screens: {
        xs: '480px',
        '2xl': '1400px',
        '3xl': '1800px',
        '4xl': '2500px'
      },

      colors: {
        black: 'rgb(var(--black))',
        white: 'rgb(var(--white))',
        footerBg: 'rgb(var(--footerBg))',

        primary: 'rgb(var(--primary))',
        text: 'rgb(var(--text))'
      },

      fontFamily: {
        sans: ['var(--font-inter)'],
        coolvetica: ['var(--font-coolvetica)'],
        serif: ['var(--font-serif)'],
        montserrat: ['var(--font-montserrat)']
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      }
    }
  },
  plugins: [autoprefixer, require('tailwindcss-animate')]
};

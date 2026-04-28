/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        coffee: {
          50: '#faf7f2',
          100: '#f0e6d8',
          200: '#e0cdb8',
          300: '#cfb097',
          400: '#b88d6a',
          500: '#9b6b42',
          600: '#7e5334',
          700: '#634128',
          800: '#4b3120',
          900: '#362418',
        },
      },
    },
  },
  plugins: [],
}


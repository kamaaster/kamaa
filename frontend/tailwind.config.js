/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        coffee: {
          50:  '#fdf6ee',
          100: '#f9e8d0',
          200: '#f2cfa0',
          300: '#e9b06e',
          400: '#de8f3e',
          500: '#c97a2a',
          600: '#a85f1f',
          700: '#86491a',
          800: '#6b3a18',
          900: '#572f16',
        },
        coop: {
          50:  '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

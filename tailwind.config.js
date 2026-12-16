/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef2f9',
          100: '#d9e2f2',
          200: '#b3c5e5',
          500: '#2c4a8a',
          600: '#1f3a73',
          700: '#172d5a',
          800: '#10224a',
          900: '#0a1733',
        },
        saffron: {
          50: '#fff6ec',
          100: '#ffe8cf',
          400: '#ffa94d',
          500: '#ff9933',
          600: '#e8821a',
          700: '#c46a10',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Tamil', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

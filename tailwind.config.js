/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0b0d10',
        surface: '#14181d',
        surface2: '#1a2028',
        border: '#252c36',
        muted: '#8b96a3',
        accent: '#7dd3a8',
        accent2: '#6fb6ff',
        warn: '#f2c078',
        danger: '#f08a8a',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(0,0,0,0.25), 0 8px 24px rgba(0,0,0,0.2)',
      },
    },
  },
  plugins: [],
}

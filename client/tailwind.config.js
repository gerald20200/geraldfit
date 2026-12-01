/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: {
      turf: '#10B981', pitch: '#0F172A', locker: '#1E293B', gold: '#38BDF8', light: '#F8FAFC', muted: '#94A3B8',
      amber: {
        50: '#F0F9FF', 100: '#E0F2FE', 200: '#BAE6FD', 300: '#7DD3FC',
        400: '#38BDF8', 500: '#0EA5E9', 600: '#0284C7', 700: '#0369A1',
        800: '#075985', 900: '#0C4A6E', 950: '#082F49'
      }
    },
    fontFamily: { display: ['Barlow Condensed', 'sans-serif'], sans: ['DM Sans', 'sans-serif'] },
  } },
  plugins: [],
};
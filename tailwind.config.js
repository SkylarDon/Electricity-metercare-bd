/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { navy: { 700: '#1b2d52', 800: '#14233f', 900: '#0d1830', 950: '#0a1226' } },
      fontFamily: { sans: ['"IBM Plex Sans"', '"Noto Sans Bengali"', '"Hind Siliguri"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}

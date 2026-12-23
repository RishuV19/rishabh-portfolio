/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        bebas: ['"Bebas Neue"', '"Arial Narrow"', 'sans-serif'],
        sans: ['"Instrument Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'serif'],
        mono: ['"DM Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        cream: '#F6F1E7',
        creamDark: '#EDE4D3',
        burgundy: '#6E1423',
        burgundyDeep: '#520B17',
        burgundySoft: '#8E2537',
        ink: '#1C1817',
        inkMuted: '#635954',
      },
    },
  },
  plugins: [],
};

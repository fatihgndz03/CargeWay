/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        baslik: ['"Archivo CW"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      // Renk kontrastı (27 Aralık 2026, Lighthouse / WCAG AA 4.5:1): varsayılan gray-500 (#6b7280) ve zinc-500 (#71717a)
      // siyah zeminde 4,3:1 kalıyordu; biraz açılmış tonlar siyah, gray-950 ve gray-900 zeminde 4,5:1'i geçer.
      colors: {
        gray: { 500: '#7d8491' },
        zinc: { 500: '#82828c' },
      },
      spacing: {
        18: '4.5rem',
      },
    },
  },
  plugins: [],
};

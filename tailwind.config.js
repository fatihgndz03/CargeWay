/** Tema değişkeninden renk (alfa destekli). */
const v = (ad) => `rgb(var(--${ad}) / <alpha-value>)`;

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
      // Açık / koyu tema (site sahibinin isteği, 28 Aralık 2026): koyu zemin, metin ve kenarlık tonları CSS değişkeninden
      // okunur (src/index.css → :root koyu, html.acik açık). Arka plan / metin / kenarlık ayrı eşlenir: `bg-white` (ürün
      // fotoğrafı zemini), `text-black` (yeşil düğmeler) ve yeşil zeminler iki temada da aynı kalır.
      backgroundColor: {
        black: v('z-black'),
        gray: { 700: v('z-gray-700'), 800: v('z-gray-800'), 900: v('z-gray-900'), 950: v('z-gray-950') },
        zinc: { 800: v('z-zinc-800'), 900: v('z-zinc-900') },
        green: { 950: v('z-green-950') },
      },
      gradientColorStops: {
        gray: { 900: v('z-gray-900'), 950: v('z-gray-950') },
      },
      textColor: {
        white: v('m-white'),
        gray: Object.fromEntries([100, 200, 300, 400, 500, 600, 700].map((n) => [n, v(`m-gray-${n}`)])),
        zinc: Object.fromEntries([400, 500, 600].map((n) => [n, v(`m-zinc-${n}`)])),
        green: Object.fromEntries([100, 300, 400, 500].map((n) => [n, v(`m-green-${n}`)])),
        amber: Object.fromEntries([100, 200, 300, 400].map((n) => [n, v(`m-amber-${n}`)])),
        yellow: Object.fromEntries([200, 300, 400, 500].map((n) => [n, v(`m-yellow-${n}`)])),
        red: { 300: v('m-red-300'), 400: v('m-red-400') },
        sky: { 400: v('m-sky-400') },
        orange: { 400: v('m-orange-400') },
        blue: { 200: v('m-blue-200') },
      },
      borderColor: {
        gray: { 600: v('k-gray-600'), 700: v('k-gray-700'), 800: v('k-gray-800'), 900: v('k-gray-900') },
        zinc: { 700: v('k-zinc-700'), 800: v('k-zinc-800') },
      },
    },
  },
  plugins: [],
};

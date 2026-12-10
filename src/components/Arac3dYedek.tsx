import type { Varyant } from '../arac3d/sahne';

/** Renkler: Arac3dGorunum → PARCA_SIRASI ile aynı. */
const R = {
  batarya: '#22c55e',
  motor: '#f59e0b',
  inverter: '#60a5fa',
  obc: '#a78bfa',
  soket: '#f472b6',
  kablo: '#f97316',
} as const;

type Etiketler = Record<keyof typeof R, string>;

/**
 * Adım 10 — WebGL yoksa (ya da 3D yüklenemezse) gösterilen statik yan görünüm (SVG, kodla çizilmiş).
 * Markasız, temsili: alt gövdede batarya, seçili yerleşime göre motor(lar) + inverter, OBC ve soket.
 * Ön taraf sağda. Yandan bakıldığı için soketin sol/sağ ayrımı görünmez; yalnızca ön/arka.
 */
export default function Arac3dYedek({ varyant, etiketler }: { varyant: Varyant; etiketler: Etiketler }) {
  const motorlar = varyant.cekis === 'arka' ? [95] : varyant.cekis === 'on' ? [305] : [95, 305];
  const soketX = varyant.soket.startsWith('arka') ? 47 : 352;
  const obc = { x: 58, y: 92 };
  return (
    <figure className="flex w-full flex-col items-center gap-3 px-4 pt-12">
      <svg viewBox="0 0 400 165" className="w-full max-w-xl" role="img" aria-labelledby="arac-yedek-baslik">
        <title id="arac-yedek-baslik">{Object.values(etiketler).join(', ')}</title>
        {/* platform */}
        <ellipse cx="200" cy="146" rx="185" ry="12" fill="#1f2937" stroke="#22c55e" strokeOpacity="0.6" />
        {/* gövde (genel crossover silüeti) */}
        <path
          d="M38 120 L38 96 Q40 80 58 76 L118 69 L158 44 Q168 37 184 37 L268 37 Q284 37 296 47 L332 71 L360 77 Q373 81 373 96 L373 120 Z"
          fill="#111827"
          stroke="#4b5563"
          strokeWidth="1.5"
        />
        {/* camlar */}
        <path d="M126 68 L162 46 Q169 42 180 42 L222 42 L222 68 Z" fill="#0b1220" stroke="#374151" />
        <path d="M228 42 L266 42 Q279 42 289 50 L314 68 L228 68 Z" fill="#0b1220" stroke="#374151" />
        {/* tekerlek boşlukları + tekerlekler */}
        {[95, 305].map((x) => (
          <g key={x}>
            <circle cx={x} cy="122" r="31" fill="#000" />
            <circle cx={x} cy="122" r="24" fill="#1f2937" stroke="#6b7280" strokeWidth="3" />
            <circle cx={x} cy="122" r="8" fill="#4b5563" />
          </g>
        ))}
        {/* yüksek gerilim kabloları: batarya → inverter(ler), soket → OBC → batarya */}
        <g fill="none" stroke={R.kablo} strokeWidth="2" strokeLinecap="round">
          {motorlar.map((x) => (
            <path key={x} d={`M${x < 200 ? 120 : 280} 108 Q${x < 200 ? 118 : 282} 98 ${x < 200 ? x + 18 : x - 18} 98`} />
          ))}
          <path d={`M${soketX} 86 Q${(soketX + obc.x) / 2} 80 ${obc.x + 10} ${obc.y}`} />
          <path d={`M${obc.x + 10} ${obc.y + 10} Q${obc.x + 20} 108 120 110`} />
        </g>
        {/* batarya paketi (modüller) */}
        <rect x="118" y="103" width="164" height="15" rx="3" fill={R.batarya} fillOpacity="0.25" stroke={R.batarya} />
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x={123 + i * 26.5} y="106" width="22" height="9" rx="1.5" fill={R.batarya} fillOpacity="0.7" />
        ))}
        {/* motor(lar) + inverter */}
        {motorlar.map((x) => (
          <g key={x}>
            <circle cx={x} cy="122" r="11" fill={R.motor} stroke="#000" strokeWidth="1.5" />
            <rect x={x < 200 ? x + 12 : x - 30} y="91" width="18" height="12" rx="2" fill={R.inverter} />
          </g>
        ))}
        {/* OBC + soket */}
        <rect x={obc.x} y={obc.y} width="20" height="12" rx="2" fill={R.obc} />
        <circle cx={soketX} cy="86" r="5" fill={R.soket} stroke="#000" strokeWidth="1.5" />
      </svg>
      <figcaption className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-gray-400">
        {(Object.keys(R) as (keyof typeof R)[]).map((k) => (
          <span key={k} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: R[k] }} aria-hidden />
            {etiketler[k]}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

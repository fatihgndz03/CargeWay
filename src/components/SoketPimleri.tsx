import { useDil } from '../i18n';
import { SOKET_PIM_METINLERI, type PimGrubu } from '../data/parcaBilgileri';

/**
 * F adım 19 — şarj girişinin pim grupları (Tip 2 + CCS2), önden temsili çizim.
 * Satır düzeni standarttaki gibidir (üstte PP/CP, ortada güç · PE · güç, altta iki güç pimi,
 * tabanda iki DC pimi); ölçüler ve L1/L2/L3/N'nin tek tek yeri temsilidir.
 * `akim` verilirse o şarjda kullanılan pimler renkli, kullanılmayanlar soluk gösterilir.
 */
const RENK: Record<PimGrubu, string> = {
  sinyal: '#e5e7eb',
  pe: '#9ca3af',
  ac: '#fbbf24', // AKIM_RENGI.ac ile aynı
  dc: '#22c55e', // AKIM_RENGI.dc ile aynı
};
const SOLUK = '#262b31';

const PIMLER: { x: number; y: number; r: number; grup: PimGrubu }[] = [
  { x: 36, y: 25, r: 4, grup: 'sinyal' },
  { x: 64, y: 25, r: 4, grup: 'sinyal' },
  { x: 29, y: 46, r: 6.5, grup: 'ac' },
  { x: 50, y: 46, r: 6.5, grup: 'pe' },
  { x: 71, y: 46, r: 6.5, grup: 'ac' },
  { x: 38.5, y: 67, r: 6.5, grup: 'ac' },
  { x: 61.5, y: 67, r: 6.5, grup: 'ac' },
  { x: 32, y: 112, r: 10, grup: 'dc' },
  { x: 68, y: 112, r: 10, grup: 'dc' },
];

function kullanilir(grup: PimGrubu, akim?: 'ac' | 'dc') {
  if (!akim) return true;
  if (grup === 'sinyal' || grup === 'pe') return true;
  return grup === akim;
}

export default function SoketPimleri({ akim }: { akim?: 'ac' | 'dc' }) {
  const dil = useDil();
  const m = SOKET_PIM_METINLERI[dil];
  const gruplar: PimGrubu[] = ['sinyal', 'pe', 'ac', 'dc'];
  return (
    <figure className="relative mt-3 rounded-lg border border-gray-800 bg-black/40 p-2.5" data-soket-pimleri={akim ?? 'genel'}>
      <figcaption className="text-xs font-semibold text-gray-200">{m.baslik}</figcaption>
      <div className="mt-2 flex items-start gap-3">
        <svg viewBox="0 0 100 140" className="h-[7.5rem] w-auto shrink-0" role="img" aria-label={m.sekilAdi}>
          {/* Tip 2 bölümü: üstü düz kesilmiş daire */}
          <path d="M 26.2 19 L 73.8 19 A 36 36 0 1 1 26.2 19 Z" fill="#0b0d10" stroke="#f472b6" strokeWidth="2.5" />
          {/* CCS2 DC bölümü */}
          <rect x="12" y="92" width="76" height="40" rx="12" fill="#0b0d10" stroke="#f472b6" strokeWidth="2.5" />
          {PIMLER.map((p) => {
            const acik = kullanilir(p.grup, akim);
            return (
              <circle
                key={`${p.x}-${p.y}`}
                cx={p.x}
                cy={p.y}
                r={p.r}
                fill={acik ? RENK[p.grup] : SOLUK}
                stroke={acik ? 'none' : '#4b5563'}
                strokeWidth="1"
              />
            );
          })}
        </svg>
        <ul className="min-w-0 flex-1 space-y-1.5 text-[11px] leading-snug">
          {gruplar.map((g) => {
            const acik = kullanilir(g, akim);
            return (
              <li key={g} className={`flex items-start gap-1.5 ${acik ? 'text-gray-300' : 'text-gray-500'}`}>
                <span
                  className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: acik ? RENK[g] : SOLUK, boxShadow: acik ? undefined : 'inset 0 0 0 1px #4b5563' }}
                  aria-hidden
                />
                <span>
                  {m.gruplar[g]}
                  {akim && <span className="sr-only"> — {acik ? m.kullanilan : m.kullanilmayan}</span>}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="mt-2 text-[11px] text-gray-500">{akim ? m.not[akim] : m.not.genel}</p>
    </figure>
  );
}

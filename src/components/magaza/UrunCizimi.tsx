import type { MagazaUrunu } from '../../data/magaza';

/**
 * Markasız ürün çizimi — yalnızca kaynaklı fotoğrafı olmayan üründe kullanılır (fotoğraflar: src/data/fotograflar.ts).
 * Wallbox: yuvarlatılmış gövde + LED şerit + soket ya da sarılı kablo. Kablo: kıvrılmış kablo ve iki Tip 2 fiş.
 */
export default function UrunCizimi({ urun, className = '' }: { urun: MagazaUrunu; className?: string }) {
  // Kablo, taşınabilir cihaz, adaptör ve aksesuarlarda (fotoğrafı yoksa) kablo çizimi
  if (urun.kategori !== 'wallbox' && urun.kategori !== 'inverter') {
    return (
      <svg viewBox="0 0 200 160" className={className} role="img" aria-hidden="true">
        <defs>
          <linearGradient id="kablo-g" x1="0" x2="1">
            <stop offset="0" stopColor="#1f2937" />
            <stop offset="1" stopColor="#374151" />
          </linearGradient>
        </defs>
        <ellipse cx="100" cy="88" rx="58" ry="40" fill="none" stroke="url(#kablo-g)" strokeWidth="9" />
        <ellipse cx="100" cy="88" rx="44" ry="29" fill="none" stroke="#2b3440" strokeWidth="8" />
        <path d="M44 92 C 30 120, 40 140, 60 142" fill="none" stroke="#2b3440" strokeWidth="8" strokeLinecap="round" />
        <path d="M156 84 C 172 60, 166 34, 146 26" fill="none" stroke="#2b3440" strokeWidth="8" strokeLinecap="round" />
        {[
          { x: 48, y: 132, r: -20 },
          { x: 132, y: 14, r: 200 },
        ].map((f) => (
          <g key={f.x} transform={`translate(${f.x} ${f.y}) rotate(${f.r} 14 14)`}>
            <rect x="0" y="4" width="30" height="22" rx="8" fill="#111827" stroke="#4b5563" />
            <circle cx="22" cy="15" r="6" fill="#0b0f14" stroke="#22c55e" strokeWidth="1.5" />
          </g>
        ))}
      </svg>
    );
  }
  if (urun.kategori === 'inverter') {
    // Markasız inverter: yassı kutu, soğutma kanatları, küçük ekran, altta kablo girişleri
    return (
      <svg viewBox="0 0 200 160" className={className} role="img" aria-hidden="true">
        <defs>
          <linearGradient id={`inv-${urun.slug}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e5e7eb" />
            <stop offset="1" stopColor="#b8bec5" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={136} y={30 + i * 15} width="10" height="9" rx="2" fill="#6b7280" />
        ))}
        <rect x="46" y="18" width="94" height="118" rx="10" fill={`url(#inv-${urun.slug})`} />
        <rect x="70" y="40" width="46" height="22" rx="4" fill="#0b0f14" />
        <rect x="76" y="48" width="20" height="5" rx="2.5" fill="#22c55e" />
        <circle cx="93" cy="82" r="3" fill="#22c55e" />
        <circle cx="83" cy="82" r="3" fill="#9ca3af" />
        <circle cx="103" cy="82" r="3" fill="#9ca3af" />
        {[62, 78, 94, 110].map((x) => (
          <rect key={x} x={x} y="136" width="8" height="12" rx="2" fill="#1f2937" />
        ))}
        <path d="M18 34 l10 -10 M14 46 h12 M18 58 l10 10" stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      </svg>
    );
  }
  const kablolu = urun.baglanti === 'kablolu';
  return (
    <svg viewBox="0 0 200 160" className={className} role="img" aria-hidden="true">
      <defs>
        <linearGradient id={`govde-${urun.slug}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3f4f6" />
          <stop offset="1" stopColor="#c7ccd1" />
        </linearGradient>
      </defs>
      <rect x="62" y="18" width="76" height="104" rx="18" fill={`url(#govde-${urun.slug})`} />
      <rect x="70" y="26" width="60" height="88" rx="12" fill="#e5e7eb" opacity="0.6" />
      <rect x="84" y="44" width="32" height="5" rx="2.5" fill="#22c55e" />
      <circle cx="100" cy="64" r="4" fill="#9ca3af" />
      {kablolu ? (
        <>
          <path d="M100 122 C 100 140, 70 146, 60 132 C 48 116, 36 120, 34 136" fill="none" stroke="#1f2937" strokeWidth="7" strokeLinecap="round" />
          <rect x="22" y="132" width="24" height="18" rx="6" fill="#111827" stroke="#4b5563" />
        </>
      ) : (
        <>
          <circle cx="100" cy="94" r="15" fill="#111827" />
          <circle cx="100" cy="94" r="10" fill="#0b0f14" stroke="#4b5563" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={100 + 5.5 * Math.cos((i * 2 * Math.PI) / 5 - Math.PI / 2)} cy={94 + 5.5 * Math.sin((i * 2 * Math.PI) / 5 - Math.PI / 2)} r="1.4" fill="#6b7280" />
          ))}
        </>
      )}
    </svg>
  );
}

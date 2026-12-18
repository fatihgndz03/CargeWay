import { useState } from 'react';
import { Expand } from 'lucide-react';
import { bicim, useT } from '../../i18n';
import FotoGoruntuleyici, { type Foto } from './FotoGoruntuleyici';

/**
 * Ürün / araç sayfası vitrini: büyük fotoğraf + altında küçük resimler. Küçük resim büyük fotoğrafı değiştirir;
 * büyük fotoğrafa tıklanınca tam ekran görüntüleyici o fotoğraftan açılır.
 * `not`: kaynak satırının altında kısa açıklama (araç sayfasında "opsiyonel donanım görülebilir"; odak planı adım 43).
 */
export default function FotoVitrin({ fotolar, oran = 'aspect-[16/10]', not }: { fotolar: Foto[]; oran?: string; not?: string }) {
  const t = useT();
  const g = t.galeri;
  const [secili, setSecili] = useState(0);
  const [acik, setAcik] = useState(false);
  const f = fotolar[Math.min(secili, fotolar.length - 1)];
  if (!f) return null;
  return (
    <div>
      <button
        type="button"
        onClick={() => setAcik(true)}
        title={g.buyut}
        aria-label={`${f.alt} — ${g.buyut}`}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-3xl border border-gray-800 bg-gray-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500"
      >
        <img src={f.src} alt={f.alt} className={`${oran} w-full object-cover transition duration-300 group-hover:scale-[1.02]`} />
        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-black/70 px-2 py-1 text-xs font-semibold text-white">
          <Expand className="h-3.5 w-3.5" aria-hidden="true" />
          {fotolar.length > 1 ? bicim(g.sayac, { i: secili + 1, n: fotolar.length }) : g.buyut}
        </span>
      </button>
      {fotolar.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {fotolar.map((k, j) => (
            <button
              key={k.src}
              type="button"
              onClick={() => setSecili(j)}
              aria-label={bicim(g.kucukResim, { n: j + 1 })}
              aria-current={j === secili ? 'true' : undefined}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg ring-2 transition ${
                j === secili ? 'ring-green-500' : 'ring-gray-800 opacity-70 hover:opacity-100'
              }`}
            >
              <img src={k.kucuk ?? k.src} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {f.kaynak && (
        <p className="mt-2 text-xs text-gray-500">
          {f.kaynak.url ? (
            <a href={f.kaynak.url} target="_blank" rel="noopener noreferrer" className="hover:text-green-400 hover:underline">
              {bicim(g.kaynak, { k: f.kaynak.ad })}
            </a>
          ) : (
            bicim(g.kaynak, { k: f.kaynak.ad })
          )}
        </p>
      )}
      {not && <p className="mt-1 text-xs text-gray-500">{not}</p>}
      {acik && <FotoGoruntuleyici fotolar={fotolar} baslangic={secili} onKapat={() => setAcik(false)} />}
    </div>
  );
}

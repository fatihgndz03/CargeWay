import { useState } from 'react';
import { Expand } from 'lucide-react';
import { bicim, useT } from '../../i18n';
import FotoGoruntuleyici, { type Foto } from './FotoGoruntuleyici';

/**
 * Fotoğraf ızgarası: her fotoğraf bir düğme, tıklanınca görüntüleyici açılır ve diğer fotoğraflar gezilebilir.
 * `enFazla` verilirse ızgarada o kadarı görünür; son kutu "+N fotoğraf" olur ve kalanlardan ilkini açar.
 * İlk fotoğraf `ilkGenis` ile iki sütun kaplar.
 */
export default function FotoIzgara({
  fotolar,
  enFazla,
  ilkGenis = false,
  altYazi = true,
}: {
  fotolar: Foto[];
  enFazla?: number;
  ilkGenis?: boolean;
  altYazi?: boolean;
}) {
  const t = useT();
  const g = t.galeri;
  const [acik, setAcik] = useState<number | null>(null);
  const sinir = enFazla && fotolar.length > enFazla ? enFazla : fotolar.length;
  const kalan = fotolar.length - sinir;
  const gorunen = fotolar.slice(0, sinir);

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {gorunen.map((f, j) => {
          const genis = ilkGenis && j === 0;
          const sonKutu = kalan > 0 && j === sinir - 1;
          return (
            <li key={f.src} className={genis ? 'col-span-2' : ''}>
              <figure className="h-full overflow-hidden rounded-2xl border border-gray-800 bg-gray-950">
                <button
                  type="button"
                  onClick={() => setAcik(j)}
                  title={g.buyut}
                  aria-label={sonKutu ? bicim(g.dahaFazla, { n: kalan + 1 }) : `${f.alt} — ${g.buyut}`}
                  className="group relative block w-full cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500"
                >
                  <img
                    src={f.kucuk ?? f.src}
                    alt={sonKutu ? '' : f.alt}
                    loading="lazy"
                    decoding="async"
                    className={`w-full object-cover transition duration-300 group-hover:scale-[1.03] ${
                      genis ? 'aspect-[16/9] lg:aspect-[8/3]' : 'aspect-[4/3]'
                    }`}
                  />
                  {sonKutu ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/65 text-lg font-bold text-white">
                      {bicim(g.dahaFazla, { n: kalan + 1 })}
                    </span>
                  ) : (
                    <span className="absolute right-2 top-2 rounded-md bg-black/60 p-1.5 text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">
                      <Expand className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </button>
                {altYazi && !sonKutu && <figcaption className="px-3 py-2 text-xs text-gray-400">{f.aciklama ?? f.alt}</figcaption>}
                {altYazi && sonKutu && <figcaption className="px-3 py-2 text-xs text-gray-400">{bicim(g.fotoSayisi, { n: fotolar.length })}</figcaption>}
              </figure>
            </li>
          );
        })}
      </ul>
      {acik !== null && <FotoGoruntuleyici fotolar={fotolar} baslangic={acik} onKapat={() => setAcik(null)} />}
    </>
  );
}

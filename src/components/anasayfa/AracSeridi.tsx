import { useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from '../DilLink';
import { bicim, useDil, useT } from '../../i18n';
import { sayiBicimle } from '../../i18n/bicim';
import { MARKALAR, MODELLER } from '../../data/araclar';
import { aracBul, markaAdi, type AracDetayi } from '../../data/aracDetaylari';
import { fotograflar } from '../../data/fotograflar';

/** Her markadan bir model; Çinli markalara ağırlık (site sahibinin kararı, 22 Aralık 2026). "Popüler" iddiası yok. */
const SERIT = [
  'xiaomi-su7', 'byd-dolphin-surf', 'tesla-model-s', 'xpeng-g9', 'renault-5-e-tech', 'zeekr-001',
  'nio-et5', 'bmw-i5', 'geely-ex5', 'hyundai-inster', 'mg-mg4', 'volvo-es90',
]
  .map(aracBul)
  .filter((a): a is AracDetayi => !!a);

export default function AracSeridi() {
  const t = useT();
  const dil = useDil();
  const h = t.ana;
  const serit = useRef<HTMLUListElement>(null);
  const kay = (yon: 1 | -1) => serit.current?.scrollBy({ left: yon * serit.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <section id="araclar" data-belir className="scroll-mt-16 border-t border-gray-800 bg-black py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-balance text-3xl font-black text-white sm:text-5xl">
            {bicim(h.aracBaslik, { modeller: MODELLER.length, markalar: MARKALAR.length })}
          </h2>
          <div className="hidden shrink-0 gap-2 sm:flex">
            {([-1, 1] as const).map((yon) => (
              <button
                key={yon}
                type="button"
                onClick={() => kay(yon)}
                aria-label={yon < 0 ? h.oncekiAraclar : h.sonrakiAraclar}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-gray-700 text-white hover:border-green-400 hover:text-green-400"
              >
                {yon < 0 ? <ArrowLeft className="h-5 w-5" /> : <ArrowRight className="h-5 w-5" />}
              </button>
            ))}
          </div>
        </div>
        <ul
          ref={serit}
          className="-mx-4 mt-8 flex snap-x gap-4 overflow-x-auto scroll-px-4 px-4 pb-3 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {SERIT.map((a) => {
            const model = a.gorunenModel ?? a.model;
            const f = fotograflar('araclar', a.slug, `${markaAdi(a.marka)} ${model}`)[0];
            const bilgi = [a.bataryaKwh && `${sayiBicimle(a.bataryaKwh, dil)} kWh`, a.dcKw && `DC ${sayiBicimle(a.dcKw, dil)} kW`].filter(Boolean);
            return (
              <li key={a.slug} className="w-[78vw] max-w-[340px] shrink-0 snap-start">
                <Link to={`/araclar/${a.slug}`} className="tema-koyu group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-gray-900">
                  {f && (
                    <img
                      src={f.kucuk ?? f.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  )}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                  <span className="absolute inset-x-5 bottom-5">
                    <span className="block text-sm font-semibold text-gray-200">{markaAdi(a.marka)}</span>
                    <span className="block font-baslik text-2xl font-extrabold leading-tight text-white group-hover:text-green-400">{model}</span>
                    {bilgi.length > 0 && <span className="mt-1 block text-sm text-gray-200">{bilgi.join(' · ')}</span>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <nav aria-label={t.araclarSayfa.tumMarkalar} className="mt-8">
          <ul className="flex flex-wrap gap-x-5 gap-y-1 sm:gap-x-7">
            {MARKALAR.map((m) => (
              <li key={m.slug}>
                <Link to={`/araclar/marka/${m.slug}`} className="block py-1.5 font-semibold text-gray-300 hover:text-green-400">
                  {m.ad}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:gap-8">
          <Link to="/araclar" className="inline-flex items-center gap-2 font-bold text-green-400 hover:text-green-300">
            {h.tumAraclar} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/araclar/sarj-tablosu" className="inline-flex items-center gap-2 font-bold text-green-400 hover:text-green-300">
            {h.sarjTablosu} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

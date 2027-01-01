import { ArrowUpRight } from 'lucide-react';
import IlgiliRehberler from '../IlgiliRehberler';
import { HABERLER, formatTarih } from '../../data/haberler';

/** Türkiye haberleri (yalnızca Türkçe sayfada): kısa liste + rehber bağlantıları. */
export default function Haberler() {
  if (HABERLER.length === 0) return null;
  return (
    <section id="haberler" data-belir className="scroll-mt-16 bg-black py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-14 lg:px-8">
        <div>
          <h2 className="text-3xl font-black text-white sm:text-4xl">Türkiye'den haberler</h2>
          <ul className="mt-6 divide-y divide-gray-800 border-y border-gray-800">
            {HABERLER.slice(0, 4).map((h) => (
              <li key={h.id}>
                <a href={h.kaynakUrl} target="_blank" rel="noopener noreferrer" className="group flex items-start justify-between gap-4 py-4">
                  <span className="min-w-0">
                    <span className="block font-semibold leading-snug text-white group-hover:text-green-400">{h.baslik}</span>
                    <span className="mt-1 block text-sm text-gray-400">
                      <time dateTime={h.tarih}>{formatTarih(h.tarih)}</time> · {h.kaynakAdi}
                    </span>
                  </span>
                  <ArrowUpRight className="mt-0.5 h-5 w-5 shrink-0 text-gray-500 group-hover:text-green-400" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <IlgiliRehberler
          className="self-start"
          sluglar={['evde-sarj-unitesi-wallbox-kurulumu', 'apartman-ve-sitelerde-sarj-unitesi', 'dogru-sarj-unitesi-secimi', 'isyeri-ve-otoparklara-sarj-istasyonu']}
        />
      </div>
    </section>
  );
}

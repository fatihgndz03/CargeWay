import { ArrowRight } from 'lucide-react';
import { Link } from '../DilLink';
import { useT } from '../../i18n';
import { MAGAZA_URUNLERI } from '../../data/magaza';
import UrunKarti from '../magaza/UrunKarti';

/** Öne çıkan ürünler: geniş ekranda dört sütun, telefonda yana kayan şerit. */
export default function UrunSeridi() {
  const t = useT();
  return (
    <section id="urunler" data-belir className="scroll-mt-16 border-t border-gray-800 bg-black py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-balance text-3xl font-black text-white sm:text-5xl">{t.ana.urunBaslik}</h2>
            <p className="mt-3 max-w-xl text-gray-300">{t.ana.urunMetin}</p>
          </div>
          <Link to="/urunler" className="inline-flex items-center gap-2 font-bold text-green-400 hover:text-green-300">
            {t.magaza.tumUrunler} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="-mx-4 mt-8 flex snap-x gap-4 overflow-x-auto scroll-px-4 px-4 pb-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
          {MAGAZA_URUNLERI.filter((u) => u.one)
            .slice(0, 4)
            .map((u) => (
              <li key={u.slug} className="w-[78vw] max-w-[320px] shrink-0 snap-start sm:w-auto sm:max-w-none [&>article]:h-full">
                <UrunKarti urun={u} />
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}

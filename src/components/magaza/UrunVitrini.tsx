import { Link } from '../DilLink';
import { ArrowRight } from 'lucide-react';
import { useT } from '../../i18n';
import { MAGAZA_URUNLERI } from '../../data/magaza';
import UrunKarti from './UrunKarti';

/** Ana sayfa: öne çıkan ürünler (ana sayfanın ürün satışına odaklanması, 9 Aralık 2026). */
export default function UrunVitrini() {
  const t = useT();
  const m = t.magaza;
  const urunler = MAGAZA_URUNLERI.filter((u) => u.one).slice(0, 4);
  return (
    <section id="urunler" className="bg-black py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-green-500 text-sm font-semibold tracking-widest uppercase">{m.ust}</span>
            <h2 className="text-3xl sm:text-4xl font-black text-white mt-2">{m.oneCikan}</h2>
            <p className="mt-3 text-gray-400 max-w-2xl">{m.aciklama}</p>
          </div>
          <Link to="/urunler" className="inline-flex items-center gap-1.5 font-semibold text-green-400 hover:text-green-300">
            {m.tumUrunler} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {urunler.map((u) => (
            <UrunKarti key={u.slug} urun={u} />
          ))}
        </div>
      </div>
    </section>
  );
}

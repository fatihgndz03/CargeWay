import { Info } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Arac3dGorunum from '../components/Arac3dGorunum';
import { Link } from '../components/DilLink';
import { useSeo } from '../lib/seo';
import { useT } from '../i18n';
import { ARAC_DETAYLARI, markaAdi } from '../data/aracDetaylari';

/**
 * Deneme sayfası: /deneme/arac-3d — noindex, menüde ve sitemap'te yok.
 * Yol haritası: docs/arac-3d-plan.md. Site sahibi onaylayınca araç sayfalarına bağlanacak.
 */
export default function Arac3dDenemePage() {
  const t = useT();
  const m = t.arac3d;
  useSeo(m.seo, m.aciklama, { noindex: true });

  return (
    <div className="bg-black min-h-screen flex flex-col overflow-x-clip">
      <Header />
      <main className="flex-1 pt-28 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-green-500 text-sm font-semibold tracking-widest uppercase">{m.rozet}</span>
          <h1 className="text-3xl sm:text-5xl font-black text-white mt-2">{m.baslik}</h1>
          <p className="mt-4 text-gray-400 max-w-2xl">{m.aciklama}</p>

          <Arac3dGorunum adresteSakla />

          <p className="mt-4 flex gap-2 text-sm text-gray-500 max-w-3xl">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            {m.denemeNotu}
          </p>

          {/* Adım 9: araç sayfaları da henüz deneme (noindex; araç listesinden bağlantı yok) */}
          <section className="mt-8 rounded-2xl border border-gray-800 bg-gray-950/60 p-4">
            <h2 className="text-sm font-semibold text-white">{t.aracDetay.denemeListeBaslik}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {ARAC_DETAYLARI.map((a) => (
                <li key={a.slug}>
                  <Link
                    to={`/araclar/${a.slug}`}
                    className="inline-flex rounded-lg border border-gray-700 px-3 py-1.5 text-sm text-gray-200 hover:border-green-500 hover:text-green-400"
                  >
                    {markaAdi(a.marka)} {a.model}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}

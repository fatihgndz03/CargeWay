import { useState } from 'react';
import { Link } from '../components/DilLink';
import { ArrowRight, BookOpen, CheckCircle2, Info, Sun } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import InstallCta from '../components/InstallCta';
import UrunKarti from '../components/magaza/UrunKarti';
import { useSeo } from '../lib/seo';
import { useDil, useT } from '../i18n';
import { MAGAZA_SATIS_ACIK, MAGAZA_URUNLERI, type MagazaKategori } from '../data/magaza';
import { KATEGORILER } from '../data/urunler';

/**
 * Mağaza (kullanıcı kararı, 9 Aralık 2026): markalı ürünler, üretici teknik bilgileriyle; fiyatsız.
 * Online satış (sepet / ödeme) MAGAZA_SATIS_ACIK ile açılır; o zamana kadar "Fiyat iste".
 * Altta Türkçe seçim kriterleri (src/data/urunler.ts — yalnızca TR içerik).
 */
export default function ProductsPage() {
  const t = useT();
  const dil = useDil();
  const m = t.magaza;
  useSeo(m.seoBaslik, m.seoAciklama);
  const [secili, setSecili] = useState<MagazaKategori | 'tumu' | 'gunes'>('tumu');
  const urunler = MAGAZA_URUNLERI.filter(
    (u) => secili === 'tumu' || (secili === 'gunes' ? Boolean(u.gunes) : u.kategori === secili),
  );
  const sekmeler: { slug: MagazaKategori | 'tumu' | 'gunes'; ad: string }[] = [
    { slug: 'tumu', ad: m.tumu },
    { slug: 'wallbox', ad: m.kategoriler.wallbox },
    { slug: 'gunes', ad: m.gunesSekme },
    { slug: 'inverter', ad: m.kategoriler.inverter },
    { slug: 'tasinabilir', ad: m.kategoriler.tasinabilir },
    { slug: 'kablo', ad: m.kategoriler.kablo },
    { slug: 'adaptor', ad: m.kategoriler.adaptor },
    { slug: 'aksesuar', ad: m.kategoriler.aksesuar },
  ];

  return (
    <div className="bg-black min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-green-500 text-sm font-semibold tracking-widest uppercase">{m.ust}</span>
          <h1 className="text-4xl sm:text-5xl font-black text-white mt-2">{m.baslik}</h1>
          <p className="mt-4 text-gray-400 max-w-2xl">{m.aciklama}</p>

          {!MAGAZA_SATIS_ACIK && (
            <p className="mt-6 flex gap-2 rounded-xl border border-green-500/25 bg-green-500/5 px-4 py-3 text-sm text-green-100/90 max-w-3xl">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-green-400" />
              {m.satisKapali}
            </p>
          )}

          <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label={m.ust}>
            {sekmeler.map((k) => (
              <button
                key={k.slug}
                type="button"
                role="tab"
                aria-selected={secili === k.slug}
                onClick={() => setSecili(k.slug)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                  secili === k.slug
                    ? 'bg-green-500 text-black border-green-500'
                    : 'border-gray-700 text-gray-300 hover:border-green-500/50'
                }`}
              >
                {k.ad}
              </button>
            ))}
          </div>

          {(secili === 'gunes' || secili === 'inverter') && (
            <p className="mt-5 flex gap-2 text-sm text-gray-400 max-w-3xl">
              <Sun className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>
                {secili === 'inverter' ? m.inverterNotu : t.gunes.unitelerAciklama}{' '}
                <Link to="/gunes-enerjisi" className="text-green-400 underline underline-offset-2 hover:text-green-300">
                  {m.gesSayfasi}
                </Link>
                {/* Odak planı adım 19: güneş sayfasındaki ilgili bölüme doğrudan bağlantı */}
                {' · '}
                <Link
                  to={secili === 'inverter' ? '/gunes-enerjisi#hibrit-inverterler' : '/gunes-enerjisi#gunes-uniteler'}
                  className="inline-flex items-center gap-1 text-green-400 hover:underline"
                >
                  {secili === 'inverter' ? t.gunes.inverterBaslik : t.gunes.gerekTablo.baslik}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </span>
            </p>
          )}
          <h2 className="sr-only">{m.urunListesi}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {urunler.map((u) => (
              <UrunKarti key={u.slug} urun={u} />
            ))}
          </div>
          <p className="mt-4 text-xs text-gray-500 max-w-3xl">
            {m.kaynakAciklama} {m.gorselNotu}
          </p>

          {/* Seçim kriterleri: Türkçe içerik (rehberlerle bağlantılı) */}
          {dil === 'tr' && (
            <section className="mt-16">
              <h2 className="text-2xl font-bold text-white">{m.rehberBaslik}</h2>
              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                {KATEGORILER.filter((k) => k.slug !== 'adaptor').map((k) => (
                  <div key={k.slug} className="rounded-2xl border border-gray-800 bg-gray-900/60 p-5">
                    <h3 className="font-semibold text-white">{k.ad}</h3>
                    <ul className="mt-3 space-y-2 text-sm text-gray-300">
                      {k.kriterler.map((x) => (
                        <li key={x} className="flex gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-green-400" /> {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <Link
                to="/rehber/dogru-sarj-unitesi-secimi"
                className="mt-4 inline-flex items-center gap-1.5 text-sm text-green-400 hover:underline"
              >
                <BookOpen className="w-4 h-4" /> {m.rehberLink}
              </Link>
            </section>
          )}
        </div>
        <InstallCta />
      </main>
      <Footer />
    </div>
  );
}

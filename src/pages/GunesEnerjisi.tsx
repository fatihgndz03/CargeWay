import { Link } from '../components/DilLink';
import { ArrowRight, BatteryCharging, CheckCircle2, Info, PlugZap, Sun, Zap } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import UrunKarti from '../components/magaza/UrunKarti';
import { KURULUM_YOLU } from '../components/InstallCta';
import { useSeo } from '../lib/seo';
import { useT } from '../i18n';
import { MAGAZA_URUNLERI } from '../data/magaza';

/**
 * /gunes-enerjisi — GES + şarj tanıtım sayfası (kullanıcı kararı, 10 Aralık 2026: ağırlık araç modelleri,
 * şarj üniteleri ve solar yapılar). Tasarruf / geri ödeme rakamı YOK (kaynaklı veri olmadan yazılmaz).
 * Ürünler src/data/magaza.ts'den: güneşle şarj bilgisi üretici kaynağında olan üniteler ve hibrit inverterler.
 */
export default function GunesEnerjisiSayfasi() {
  const t = useT();
  const g = t.gunes;
  useSeo(g.seoBaslik, g.seoAciklama);
  const uniteler = MAGAZA_URUNLERI.filter((u) => u.kategori === 'wallbox' && u.gunes);
  const inverterler = MAGAZA_URUNLERI.filter((u) => u.kategori === 'inverter');
  const ikonlar = [Sun, Zap, BatteryCharging];
  const teklifYolu = `${KURULUM_YOLU}?ges=1`;

  return (
    <div className="bg-black min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 text-amber-400 text-sm font-semibold tracking-widest uppercase">
            <Sun className="w-4 h-4" /> {g.ust}
          </span>
          <h1 className="mt-2 max-w-3xl text-4xl sm:text-5xl font-black text-white leading-tight">{g.baslik}</h1>
          <p className="mt-4 max-w-2xl text-gray-400">{g.aciklama}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to={teklifYolu}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-green-500 hover:bg-green-400 text-black font-bold"
            >
              <PlugZap className="w-4 h-4" /> {g.teklif}
            </Link>
            <a
              href="#gunes-uniteler"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-gray-700 text-gray-200 hover:border-green-500/50 hover:text-green-400 font-semibold"
            >
              {g.urunlereGit} <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <section className="mt-16">
            <h2 className="text-2xl font-bold text-white">{g.nasilBaslik}</h2>
            <ol className="mt-6 grid gap-4 md:grid-cols-3">
              {g.adimlar.map((adim, i) => {
                const Ikon = ikonlar[i] ?? Sun;
                return (
                  <li key={adim.baslik} className="rounded-2xl border border-gray-800 bg-gray-950 p-6">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
                      <Ikon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-semibold text-white">
                      {i + 1}. {adim.baslik}
                    </h3>
                    <p className="mt-2 text-sm text-gray-400">{adim.metin}</p>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="mt-14 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-6">
              <h2 className="text-xl font-bold text-white">{g.gerekBaslik}</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-gray-300">
                {g.gerekler.map((x) => (
                  <li key={x} className="flex gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-green-400" /> {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-amber-400/25 bg-amber-400/5 p-6">
              <p className="flex gap-2 text-sm text-gray-200">
                <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" /> {g.dikkat}
              </p>
              <h3 className="mt-6 font-semibold text-white">{g.ekipBaslik}</h3>
              <p className="mt-2 text-sm text-gray-400">{g.ekipMetin}</p>
              <Link to={KURULUM_YOLU} className="mt-3 inline-flex items-center gap-1.5 text-sm text-green-400 hover:underline">
                {g.ekipLink} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </section>

          <section id="gunes-uniteler" className="mt-16 scroll-mt-28">
            <h2 className="text-2xl font-bold text-white">{g.unitelerBaslik}</h2>
            <p className="mt-2 max-w-3xl text-sm text-gray-400">{g.unitelerAciklama}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {uniteler.map((u) => (
                <UrunKarti key={u.slug} urun={u} />
              ))}
            </div>
          </section>

          <section className="mt-16">
            <h2 className="text-2xl font-bold text-white">{g.inverterBaslik}</h2>
            <p className="mt-2 max-w-3xl text-sm text-gray-400">
              {g.inverterAciklama} {t.magaza.inverterNotu}
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {inverterler.map((u) => (
                <UrunKarti key={u.slug} urun={u} />
              ))}
            </div>
            <p className="mt-4 text-xs text-gray-500 max-w-3xl">
              {t.magaza.kaynakAciklama} {t.magaza.gorselNotu}
            </p>
          </section>

          <div className="mt-16 flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 rounded-2xl border border-green-500/20 bg-green-500/5">
            <p className="text-gray-200 flex-1 font-semibold">{g.teklif}</p>
            <Link
              to={teklifYolu}
              className="inline-flex items-center gap-2 px-5 py-3 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl"
            >
              <PlugZap className="w-4 h-4" /> {t.ortak.ucretsizTeklif}
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

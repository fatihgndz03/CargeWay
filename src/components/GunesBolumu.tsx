import { Link } from './DilLink';
import { ArrowRight, BatteryCharging, PlugZap, Sun } from 'lucide-react';
import { bicim, useT } from '../i18n';
import { MAGAZA_URUNLERI } from '../data/magaza';
import { KURULUM_YOLU } from './InstallCta';

/**
 * Ana sayfa "Güneş enerjisi + şarj" bölümü (odak planı adım 3, 10 Aralık 2026).
 * Metinler güneş sayfasıyla aynı (messages.ts → gunes); sayılar mağaza verisinden (güneş işareti yalnızca üretici kaynağıyla).
 * Tasarruf / üretim / geri ödeme rakamı yok (kaynaksız yazılmaz).
 */
const IKONLAR = [Sun, BatteryCharging, PlugZap];

export default function GunesBolumu() {
  const t = useT();
  const g = t.gunes;
  const uyumlu = MAGAZA_URUNLERI.filter((u) => u.kategori === 'wallbox' && u.gunes).length;
  const inverter = MAGAZA_URUNLERI.filter((u) => u.kategori === 'inverter').length;

  return (
    <section id="gunes-enerjisi" className="bg-black border-t border-gray-800 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="relative overflow-hidden rounded-3xl border border-amber-400/20 bg-gradient-to-br from-amber-400/10 via-green-500/5 to-transparent p-6 sm:p-10">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-2 text-amber-300 text-sm font-semibold tracking-widest uppercase">
                <Sun className="h-4 w-4" /> {g.ust}
              </span>
              <h2 className="mt-3 text-3xl sm:text-4xl font-black text-white">{g.baslik}</h2>
              <p className="mt-4 text-gray-300">{g.anaMetin}</p>
              <ul className="mt-5 flex flex-wrap gap-2 text-sm">
                {/* Odak planı adım 21: sayılar güneş sayfasındaki ilgili bölüme götürür */}
                <li>
                  <Link
                    to="/gunes-enerjisi#gunes-uniteler"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-800 bg-black/40 px-3 py-1.5 text-gray-200 hover:border-green-500/50 hover:text-green-300 transition-colors"
                  >
                    {bicim(g.uyumluSayi, { n: uyumlu })} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </li>
                <li>
                  <Link
                    to="/gunes-enerjisi#hibrit-inverterler"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gray-800 bg-black/40 px-3 py-1.5 text-gray-200 hover:border-green-500/50 hover:text-green-300 transition-colors"
                  >
                    {bicim(g.inverterSayi, { n: inverter })} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </li>
              </ul>
              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <Link
                  to={`${KURULUM_YOLU}?ges=1`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-green-500 hover:bg-green-400 text-black font-bold"
                >
                  {g.teklif} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/gunes-enerjisi"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-gray-700 hover:border-green-500/50 text-white font-semibold"
                >
                  {g.sayfaya}
                </Link>
              </div>
            </div>
            <ol className="grid gap-3 min-w-0">
              {g.adimlar.map((adim, i) => {
                const Ikon = IKONLAR[i % IKONLAR.length];
                return (
                  <li key={adim.baslik} className="flex gap-4 rounded-2xl border border-gray-800 bg-black/50 p-4 sm:p-5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-green-500/20 bg-green-500/10">
                      <Ikon className="h-5 w-5 text-green-400" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-white">
                        <span className="text-green-400">{i + 1}.</span> {adim.baslik}
                      </h3>
                      <p className="mt-1 text-sm text-gray-400">{adim.metin}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

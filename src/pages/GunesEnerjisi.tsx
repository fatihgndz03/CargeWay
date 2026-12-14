import { useLocation } from 'react-router-dom';
import { Link } from '../components/DilLink';
import { ArrowRight, BatteryCharging, CheckCircle2, Info, PlugZap, Sun, Zap } from 'lucide-react';
import Header from '../components/Header';
import GesGalerisi from '../components/galeri/GesGalerisi';
import Footer from '../components/Footer';
import UrunKarti from '../components/magaza/UrunKarti';
import { KURULUM_YOLU } from '../components/InstallCta';
import { useSeo } from '../lib/seo';
import { useHashKaydir } from '../lib/useHashKaydir';
import { useDil, useT } from '../i18n';
import { bataryaMetni, fazMetni, gucMetni, verimMetni } from '../components/magaza/ozellikler';
import { MAGAZA_URUNLERI } from '../data/magaza';

/**
 * /gunes-enerjisi — GES + şarj tanıtım sayfası (kullanıcı kararı, 10 Aralık 2026: ağırlık araç modelleri,
 * şarj üniteleri ve solar yapılar). Tasarruf / geri ödeme rakamı YOK (kaynaklı veri olmadan yazılmaz).
 * Ürünler src/data/magaza.ts'den: güneşle şarj bilgisi üretici kaynağında olan üniteler ve hibrit inverterler.
 */
export default function GunesEnerjisiSayfasi() {
  const t = useT();
  const g = t.gunes;
  const dil = useDil();
  const gt = g.gerekTablo;
  const m = t.magaza;
  useSeo(g.seoBaslik, g.seoAciklama);
  // Odak planı adım 17: başka sayfadan /gunes-enerjisi#gunes-uniteler ile gelindiğinde bölüme kaydır
  useHashKaydir();
  // Odak planı adım 24: ürün sayfasından #unite-<slug> / #inverter-<slug> ile gelindiğinde o satır vurgulanır
  const { hash } = useLocation();
  const secili = decodeURIComponent(hash.slice(1));
  // scroll-mt: satır ekranın üçte birine gelir, tablo başlığı da görünür kalır
  const satirSinifi = (id: string) => (id === secili ? 'scroll-mt-[35vh] bg-green-950' : 'scroll-mt-[35vh]');
  const basSinifi = (id: string) =>
    `sticky left-0 z-10 px-4 py-3 text-left font-semibold text-white min-w-[10rem] ${id === secili ? 'bg-green-950 shadow-[inset_3px_0_0_#22c55e]' : 'bg-gray-950'}`;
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

          {/* Site sahibinin isteği (14 Aralık 2026): kurulum ekibinin GES projelerinden gerçek fotoğraflar (firmanın kataloğu), tıklayınca büyür */}
          <section id="ges-projeleri" aria-labelledby="ges-projeleri-baslik" className="mt-16 scroll-mt-28">
            <span className="text-green-500 text-sm font-semibold tracking-widest uppercase">{g.referansUst}</span>
            <h2 id="ges-projeleri-baslik" className="mt-1 text-2xl font-bold text-white">
              {g.referansBaslik}
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-gray-400">{g.referansMetin}</p>
            <div className="mt-6">
              <GesGalerisi yalnizGes />
            </div>
            <p className="mt-3 max-w-3xl text-xs text-gray-500">{t.kurulumEkibi.not}</p>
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

            {/* Odak planı adım 15 (12 Aralık 2026): güneşle şarj için gereken ek donanım tek tabloda — yalnızca üretici kaynağındaki adlar */}
            <h3 className="mt-6 text-lg font-semibold text-white">{gt.baslik}</h3>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-gray-800 bg-gray-950">
              <table className="w-full min-w-[680px] text-sm">
                <thead>
                  <tr className="border-b border-gray-800 text-left text-xs uppercase tracking-wider text-gray-500">
                    <th scope="col" className="sticky left-0 z-10 bg-gray-950 px-4 py-3 font-semibold">{gt.unite}</th>
                    <th scope="col" className="px-3 py-3 font-semibold">{gt.guc}</th>
                    <th scope="col" className="px-3 py-3 font-semibold">{gt.gereken}</th>
                    <th scope="col" className="px-3 py-3 font-semibold">{gt.fazGecisi}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {uniteler.map((u) => (
                    <tr key={u.slug} id={`unite-${u.slug}`} className={satirSinifi(`unite-${u.slug}`)} aria-current={secili === `unite-${u.slug}` ? 'true' : undefined}>
                      <th scope="row" className={basSinifi(`unite-${u.slug}`)}>
                        <Link to={`/urunler/${u.slug}`} className="hover:text-green-400">
                          <span className="block text-xs font-normal text-gray-500">{u.marka}</span>
                          {u.model}
                        </Link>
                      </th>
                      <td className="px-3 py-3 text-gray-300 whitespace-nowrap">{gucMetni(u, dil) ?? '—'}</td>
                      <td className="px-3 py-3">
                        <span className={u.gunes!.gerekli.tur === 'belirsiz' ? 'text-amber-300' : 'text-gray-200'}>{gt.turler[u.gunes!.gerekli.tur]}</span>
                        {u.gunes!.gerekli.ad && <span className="block text-xs text-gray-400">{u.gunes!.gerekli.ad}</span>}
                        {u.gunes!.gerekli.tur === 'belirsiz' && <span className="block text-xs text-gray-500">{gt.belirsizNot}</span>}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {u.gunes!.fazGecisi ? <span className="font-semibold text-green-400">{gt.var}</span> : <span className="text-gray-500">{gt.yok}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 max-w-3xl text-xs text-gray-500">{gt.not}</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {uniteler.map((u) => (
                <UrunKarti key={u.slug} urun={u} />
              ))}
            </div>
          </section>

          <section id="hibrit-inverterler" className="mt-16 scroll-mt-28">
            <h2 className="text-2xl font-bold text-white">{g.inverterBaslik}</h2>
            <p className="mt-2 max-w-3xl text-sm text-gray-400">
              {g.inverterAciklama} {t.magaza.inverterNotu}
            </p>

            {/* Odak planı adım 23 (14 Aralık 2026): karşılaştırma tablosu — yalnızca mağaza verisinde zaten kaynaklı alanlar */}
            <h3 className="mt-6 text-lg font-semibold text-white">{g.inverterTablo.baslik}</h3>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-gray-800 bg-gray-950">
              <table className="w-full min-w-[820px] text-sm">
                <thead>
                  <tr className="border-b border-gray-800 text-left text-xs uppercase tracking-wider text-gray-500">
                    <th scope="col" className="sticky left-0 z-10 bg-gray-950 px-4 py-3 font-semibold">{g.inverterTablo.inverter}</th>
                    <th scope="col" className="px-3 py-3 font-semibold">{m.alanlar.gucInverter}</th>
                    <th scope="col" className="px-3 py-3 font-semibold">{m.alanlar.faz}</th>
                    <th scope="col" className="px-3 py-3 font-semibold">{m.alanlar.mppt}</th>
                    <th scope="col" className="px-3 py-3 font-semibold">{m.alanlar.verim}</th>
                    <th scope="col" className="px-3 py-3 font-semibold">{m.alanlar.koruma}</th>
                    <th scope="col" className="px-3 py-3 font-semibold">{m.alanlar.batarya}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {inverterler.map((u) => (
                    <tr key={u.slug} id={`inverter-${u.slug}`} className={satirSinifi(`inverter-${u.slug}`)} aria-current={secili === `inverter-${u.slug}` ? 'true' : undefined}>
                      <th scope="row" className={basSinifi(`inverter-${u.slug}`)}>
                        <Link to={`/urunler/${u.slug}`} className="hover:text-green-400">
                          <span className="block text-xs font-normal text-gray-500">{u.marka}</span>
                          {u.model}
                        </Link>
                      </th>
                      <td className="px-3 py-3 text-gray-300 min-w-[8rem]">{gucMetni(u, dil) ?? '—'}</td>
                      <td className="px-3 py-3 text-gray-300 whitespace-nowrap">{fazMetni(u, m) ?? '—'}</td>
                      <td className="px-3 py-3 text-gray-300">{u.mppt ?? '—'}</td>
                      <td className="px-3 py-3 text-gray-300 whitespace-nowrap">{verimMetni(u, dil) ?? '—'}</td>
                      <td className="px-3 py-3 text-gray-300">{u.ip ?? '—'}</td>
                      <td className="px-3 py-3 text-gray-300 min-w-[14rem]">{bataryaMetni(u, dil) ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 max-w-3xl text-xs text-gray-500">{g.inverterTablo.not}</p>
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

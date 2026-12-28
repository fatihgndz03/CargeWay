import { useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Link } from '../components/DilLink';
import Header from '../components/Header';
import Footer from '../components/Footer';
import AracKarti from '../components/AracKarti';
import InstallCta from '../components/InstallCta';
import NotFoundPage from './NotFound';
import { MARKALAR, MODELLER, type Marka } from '../data/araclar';
import { ARAC_DETAYLARI, aracAdi } from '../data/aracDetaylari';
import { fotograflar } from '../data/fotograflar';
import { aracAcMaks, evSarjSureleri, sureParcalari, yeterliUnite } from '../lib/uyum';
import { bicim, useDil, useT, useYol } from '../i18n';
import { sayiBicimle } from '../i18n/bicim';
import { SITE_URL, useJsonLd, useSeo } from '../lib/seo';

/**
 * /araclar/marka/:marka (site sahibinin onayı, 22 Aralık 2026): bir markanın tüm modelleri, fotoğraf ve kaynaklı
 * değerlerle; altta evde şarj karşılaştırması. Boş hücre = üretici kaynağında yok.
 */
export default function MarkaSayfasi() {
  const { marka: slug } = useParams();
  const marka = MARKALAR.find((m) => m.slug === slug);
  return marka ? <Icerik key={marka.slug} marka={marka} /> : <NotFoundPage />;
}

function Icerik({ marka }: { marka: Marka }) {
  const t = useT();
  const dil = useDil();
  const lp = useYol();
  const m = t.markaSayfa;
  const d = t.aracDetay;
  const sayi = (n: number) => sayiBicimle(n, dil);
  const modeller = MODELLER.filter((x) => x.marka === marka.slug).map((x) => ({
    ad: x.ad,
    detay: ARAC_DETAYLARI.find((a) => a.marka === x.marka && a.model === x.ad),
  }));
  const detaylar = modeller.flatMap((x) => (x.detay ? [x.detay] : []));
  const adlar = [...new Set(detaylar.map((a) => a.gorunenModel ?? a.model))];
  useSeo(bicim(m.seoBaslik, { marka: marka.ad }), bicim(m.seoAciklama, { marka: marka.ad, n: modeller.length, modeller: adlar.slice(0, 5).join(', ') }));
  useJsonLd('marka-jsonld', {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: bicim(m.baslik, { marka: marka.ad }),
    itemListElement: detaylar.map((a, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: aracAdi(a),
      url: `${SITE_URL}${lp(`/araclar/${a.slug}`)}`,
    })),
  });
  const kapak = detaylar.map((a) => fotograflar('araclar', a.slug, '')[0]).find(Boolean);
  const tablo = detaylar.filter((a) => a.bataryaKwh || a.acKw?.length || a.dcKw);
  const sure = (a: (typeof detaylar)[number]) => {
    const u = yeterliUnite(a);
    const saat = u && evSarjSureleri(a)?.find((s) => s.uniteKw === u.kw)?.saat;
    if (!u || !saat) return undefined;
    const { sa, dk } = sureParcalari(saat);
    const metin = bicim(sa && dk ? d.sureSaatDk : sa ? d.sureSaat : d.sureDk, { s: sa, d: dk });
    return `${metin} (${sayi(u.kw)} kW)`;
  };

  return (
    <div className="flex min-h-screen flex-col bg-black">
      <Header />
      <main className="flex-1 pb-24">
        <div className="tema-koyu relative isolate overflow-hidden pt-18">
          {kapak && (
            <img src={kapak.src} alt="" {...{ fetchpriority: 'high' }} className="absolute inset-0 -z-10 h-full w-full object-cover" />
          )}
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/60 to-black/40" />
          <div className="mx-auto max-w-7xl px-4 pb-10 pt-28 sm:px-6 sm:pt-52 lg:px-8">
            <Link to="/araclar" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-green-400">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.araclarSayfa.tumMarkalar}
            </Link>
            <h1 className="mt-3 text-balance text-4xl font-black text-white sm:text-6xl">{bicim(m.baslik, { marka: marka.ad })}</h1>
            <p className="mt-3 max-w-2xl text-gray-100">{bicim(m.aciklama, { n: modeller.length })}</p>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="sr-only">{bicim(t.araclarSayfa.modelSayisi, { n: modeller.length })}</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {modeller.map((x, i) => (
              <AracKarti key={x.ad} markaAd={marka.ad} model={x.ad} detay={x.detay} sira={i} />
            ))}
          </div>

          {tablo.length > 1 && (
            <section className="mt-16">
              <h2 className="text-2xl font-black text-white sm:text-3xl">{m.tabloBaslik}</h2>
              <p className="mt-2 max-w-3xl text-sm text-gray-400">{m.tabloNot}</p>
              <div className="mt-5 overflow-x-auto rounded-2xl border border-gray-800">
                <table className="w-full min-w-[640px] text-sm">
                  <thead>
                    <tr className="border-b border-gray-800 text-left text-gray-400">
                      {[t.sarjTablosu.arac, t.araclarSayfa.batarya, 'AC', 'DC', m.evdeSure].map((b) => (
                        <th key={b} scope="col" className="px-4 py-3 font-semibold">{b}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800 text-gray-200">
                    {tablo.map((a) => (
                      <tr key={a.slug}>
                        <th scope="row" className="px-4 py-3 text-left font-semibold">
                          <Link to={`/araclar/${a.slug}`} className="text-white hover:text-green-400">{a.gorunenModel ?? a.model}</Link>
                        </th>
                        <td className="px-4 py-3">{a.bataryaKwh ? `${sayi(a.bataryaKwh)} kWh` : '—'}</td>
                        <td className="px-4 py-3">{aracAcMaks(a) ? `${a.acKw!.map(sayi).join(' / ')} kW` : '—'}</td>
                        <td className="px-4 py-3">{a.dcKw ? `${sayi(a.dcKw)} kW` : '—'}</td>
                        <td className="px-4 py-3">{sure(a) ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <nav aria-label={m.digerMarkalar} className="mt-16">
            <h2 className="text-2xl font-black text-white sm:text-3xl">{m.digerMarkalar}</h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
              {MARKALAR.filter((x) => x.slug !== marka.slug).map((x) => (
                <li key={x.slug}>
                  <Link to={`/araclar/marka/${x.slug}`} className="block py-1.5 font-semibold text-gray-300 hover:text-green-400">{x.ad}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-12">
            <InstallCta variant="compact" />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

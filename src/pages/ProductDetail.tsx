import { useParams } from 'react-router-dom';
import { Link } from '../components/DilLink';
import { ArrowLeft, ExternalLink, Info, PlugZap } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import UrunCizimi from '../components/magaza/UrunCizimi';
import { fiyatIstemeYolu, teknikSatirlar } from '../components/magaza/ozellikler';
import { useSeo } from '../lib/seo';
import { useDil, useT } from '../i18n';
import { MAGAZA_SATIS_ACIK, magazaUrunuBul } from '../data/magaza';
import NotFoundPage from './NotFound';

/** /urunler/:slug — ürün detayı: teknik bilgiler (üretici kaynaklı), fiyat / kurulumlu teklif isteği. */
export default function ProductDetailPage() {
  const { slug } = useParams();
  const urun = magazaUrunuBul(slug);
  const t = useT();
  const dil = useDil();
  const m = t.magaza;
  useSeo(
    urun ? `${urun.marka} ${urun.model} | CargeWay` : m.bulunamadi,
    urun ? `${urun.marka} ${urun.model} — ${m.teknik}. ${m.seoAciklama}` : m.seoAciklama,
  );
  if (!urun) return <NotFoundPage />;
  const satirlar = teknikSatirlar(urun, m, dil);
  const tarih = new Date(urun.kaynak.erisim).toLocaleDateString(dil === 'en' ? 'en-GB' : dil === 'az' ? 'az-Latn-AZ' : 'tr-TR');

  return (
    <div className="bg-black min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/urunler" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-green-400">
            <ArrowLeft className="w-4 h-4" /> {m.geri}
          </Link>
          <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-2 items-start">
            <div className="min-w-0">
              <div className="rounded-3xl border border-gray-800 bg-gradient-to-b from-gray-900 to-gray-950 p-6 sm:p-10">
                <UrunCizimi urun={urun} className="mx-auto h-auto w-full max-w-xs" />
              </div>
              <p className="mt-2 text-xs text-gray-500">{m.gorselNotu}</p>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-green-400">
                {urun.marka} · {m.kategoriler[urun.kategori]}
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-black text-white leading-tight">{urun.model}</h1>
              <p className="mt-4 text-lg font-semibold text-gray-300">
                {MAGAZA_SATIS_ACIK && urun.fiyat ? `${urun.fiyat.tl.toLocaleString('tr-TR')} TL` : m.fiyatYok}
              </p>
              {!MAGAZA_SATIS_ACIK && (
                <p className="mt-3 flex gap-2 text-sm text-gray-400">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-green-400" /> {m.satisKapali}
                </p>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={fiyatIstemeYolu(urun, m.talepNotu)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-green-500 hover:bg-green-400 text-black font-bold"
                >
                  {m.fiyatIste}
                </Link>
                {urun.kategori === 'wallbox' && (
                  <Link
                    to={fiyatIstemeYolu(urun, m.talepNotu)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-green-500/40 text-green-400 hover:bg-green-500/10 font-semibold"
                  >
                    <PlugZap className="w-4 h-4" /> {m.kurulumluTeklif}
                  </Link>
                )}
              </div>

              <h2 className="mt-10 text-xl font-bold text-white">{m.teknik}</h2>
              <dl className="mt-3 divide-y divide-gray-800 rounded-2xl border border-gray-800 bg-gray-950">
                {satirlar.map(([ad, deger]) => (
                  <div key={ad} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-2.5 text-sm">
                    <dt className="text-gray-400">{ad}</dt>
                    <dd className="text-white">{deger}</dd>
                  </div>
                ))}
              </dl>

              {urun.notlar && urun.notlar.length > 0 && (
                <>
                  <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-gray-400">{m.notlar}</h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-gray-300 list-disc pl-5">
                    {urun.notlar.map((n) => (
                      <li key={n.tr}>{n[dil]}</li>
                    ))}
                  </ul>
                </>
              )}

              <p className="mt-6 text-xs text-gray-500">
                {m.kaynak}:{' '}
                <a href={urun.kaynak.url} target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline inline-flex items-center gap-1">
                  {m.kaynakTuru[urun.kaynak.tur]} <ExternalLink className="w-3 h-3" />
                </a>{' '}
                ({m.erisim} {tarih}). {m.kaynakAciklama}
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

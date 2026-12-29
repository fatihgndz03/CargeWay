import { useLocation, useParams } from 'react-router-dom';
import { Link } from '../components/DilLink';
import { ArrowLeft, CarFront, Clock, ExternalLink, Info, PlugZap, Sun, Table2 } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import UrunCizimi from '../components/magaza/UrunCizimi';
import FotoVitrin from '../components/galeri/FotoVitrin';
import AracKucukFoto from '../components/galeri/AracKucukFoto';
import { fotograflar } from '../data/fotograflar';
import { fiyatIstemeYolu, teknikSatirlar, verimMetni } from '../components/magaza/ozellikler';
import { SITE_URL, useJsonLd, useSeo } from '../lib/seo';
import { bicim, useDil, useT, veriMetni } from '../i18n';
import { isoTarihBicimle, sayiBicimle } from '../i18n/bicim';
import { MAGAZA_SATIS_ACIK, magazaUrunuBul, type MagazaUrunu } from '../data/magaza';
import { ARAC_DETAYLARI, aracAdi } from '../data/aracDetaylari';
import { sureParcalari, uniteIleSure, uniteyeUygunAraclar } from '../lib/uyum';
import NotFoundPage from './NotFound';
import SayiBirim from '../components/tablo/SayiBirim';
import KarsilastirDugmesi from '../components/karsilastirma/KarsilastirDugmesi';

/**
 * Yapılandırılmış veri (odak planı adım 14, 12 Aralık 2026): schema.org Product, yalnızca üretici kaynaklı alanlar
 * (güç seçenekleri, faz, IP, IK, kablo, verim, MPPT). Fiyat / stok / yorum yok → offers, review, aggregateRating eklenmez
 * (Google'ın ürün zengin sonucu için yeterli olmaz; amaç ürünün ne olduğunu arama motoruna doğru tanıtmak).
 */
const KATEGORI_SEMA: Record<MagazaUrunu['kategori'], string> = {
  wallbox: 'Electric vehicle charger (AC wallbox)',
  kablo: 'Electric vehicle charging cable',
  inverter: 'Solar hybrid inverter',
  tasinabilir: 'Portable electric vehicle charger',
  adaptor: 'Electric vehicle charging adapter',
  aksesuar: 'Electric vehicle charger accessory (stand / cable holder)',
};

function urunJsonLd(u: MagazaUrunu, url: string, resimler: string[]): Record<string, unknown> {
  const ozellikler: Record<string, unknown>[] = [];
  const ekle = (name: string, value: string | number, unitCode?: string) =>
    ozellikler.push({ '@type': 'PropertyValue', name, value, ...(unitCode ? { unitCode } : {}) });
  const gucAdi = u.kategori === 'wallbox' ? 'Charging power' : 'Power'; // sitedeki "Güç" satırıyla aynı (inverterde kaynaktaki tanımı ayrıca yazılmaz)
  u.gucKw?.forEach((kw) => ekle(gucAdi, kw, 'KWT'));
  if (u.faz) ekle('Phases', u.faz === '1/3' ? '1 or 3' : u.faz);
  if (u.ip) ekle('Ingress protection', u.ip);
  if (u.ik) ekle('Impact protection', u.ik);
  if (u.kabloM) ekle('Cable length (m)', u.kabloM);
  const verim = verimMetni(u, 'en'); // yapılandırılmış veri İngilizce (diğer alan adları gibi)
  if (verim) ekle('Maximum efficiency', verim);
  if (u.mppt) ekle('MPPT count', u.mppt);
  if (u.gunes) ekle('Solar surplus charging', 'yes (manufacturer source; extra hardware may be required)');
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${u.marka} ${u.model}`,
    brand: { '@type': 'Brand', name: u.marka },
    model: u.model,
    category: KATEGORI_SEMA[u.kategori],
    url,
    // Adım 53 (20 Aralık 2026): ürün fotoğrafı varsa (üreticinin TR dokümanından) ilk 4'ün tam adresi; sitemap ile aynı
    ...(resimler.length ? { image: resimler } : {}),
    ...(ozellikler.length ? { additionalProperty: ozellikler } : {}),
  };
}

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
  const { pathname } = useLocation();
  const fotolar = urun ? fotograflar('urunler', urun.slug, `${urun.marka} ${urun.model}`) : [];
  const jsonLdResimleri = fotolar.slice(0, 4).map((f) => new URL(f.src, SITE_URL).href);
  useJsonLd('urun-jsonld', urun ? urunJsonLd(urun, `${SITE_URL}${pathname.replace(/\/+$/, '')}`, jsonLdResimleri) : null);
  if (!urun) return <NotFoundPage />;
  const satirlar = teknikSatirlar(urun, m, dil);
  const uygunAraclar = urun.kategori === 'wallbox' ? uniteyeUygunAraclar(ARAC_DETAYLARI, urun) : [];
  const d = t.aracDetay;
  const sayi = (n: number) => sayiBicimle(n, dil);
  const sureMetni = (saat: number) => {
    const { sa, dk } = sureParcalari(saat);
    if (sa === 0) return bicim(d.sureDk, { d: dk });
    if (dk === 0) return bicim(d.sureSaat, { s: sa });
    return bicim(d.sureSaatDk, { s: sa, d: dk });
  };
  // Uygun araçların bu ünitedeki yaklaşık süreleri (odak planı adım 8): süresi hesaplananlar kısadan uzuna, sonra bataryası kaynakta olmayanlar
  const sureliAraclar = uygunAraclar
    .map((a, i) => ({ a, i, s: uniteIleSure(urun, a)! }))
    .sort((x, y) => (x.s.saat ?? Infinity) - (y.s.saat ?? Infinity) || x.i - y.i);
  const bataryasizVar = sureliAraclar.some((x) => x.s.saat === undefined);
  const brutVar = sureliAraclar.some((x) => x.s.saat !== undefined && x.a.bataryaTuru === 'brut');
  const paketVar = sureliAraclar.some((x) => (x.a.acKw?.length ?? 0) > 1);
  const tarih = isoTarihBicimle(urun.kaynak.erisim, dil);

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
              {/* Gerçek fotoğraf varsa galeri (tıklayınca büyür); yoksa markasız çizim (src/data/fotograflar.ts) */}
              {fotolar.length > 0 ? (
                <FotoVitrin fotolar={fotolar} oran="aspect-square" />
              ) : (
                <>
                  <div className="rounded-3xl border border-gray-800 bg-gradient-to-b from-gray-900 to-gray-950 p-6 sm:p-10">
                    <UrunCizimi urun={urun} className="mx-auto h-auto w-full max-w-xs" />
                  </div>
                  <p className="mt-2 text-xs text-gray-500">{m.gorselNotu}</p>
                </>
              )}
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
                <KarsilastirDugmesi tur="urun" slug={urun.slug} className="px-5 py-3" />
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

              {urun.gunes && (
                <div className="mt-6 rounded-2xl border border-amber-400/25 bg-amber-400/5 p-4">
                  <h3 className="flex items-center gap-2 font-semibold text-white">
                    <Sun className="w-4 h-4 text-amber-400" /> {m.alanlar.gunes}
                  </h3>
                  <p className="mt-2 text-sm text-gray-300">{veriMetni(urun.gunes.not, dil)}</p>
                  <p className="mt-2 text-xs text-gray-500">
                    <a href={urun.gunes.kaynakUrl} target="_blank" rel="noopener noreferrer" className="text-green-400 hover:underline inline-flex items-center gap-1">
                      {m.gunesKaynak} <ExternalLink className="w-3 h-3" />
                    </a>{' '}
                    ·{' '}
                    <Link to={`/gunes-enerjisi#unite-${urun.slug}`} className="text-green-400 underline underline-offset-2 hover:text-green-300">
                      {m.gunesTablodaGor}
                    </Link>
                  </p>
                </div>
              )}
              {urun.kategori === 'inverter' && (
                <p className="mt-6 text-sm text-gray-400">
                  {m.inverterNotu}{' '}
                  <Link to={`/gunes-enerjisi#inverter-${urun.slug}`} className="text-green-400 underline underline-offset-2 hover:text-green-300">
                    {m.inverterTablodaGor} →
                  </Link>
                </p>
              )}

              {urun.notlar && urun.notlar.length > 0 && (
                <>
                  <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-gray-400">{m.notlar}</h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-gray-300 list-disc pl-5">
                    {urun.notlar.map((n) => (
                      <li key={n.tr}>{veriMetni(n, dil)}</li>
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

          {uygunAraclar.length > 0 && (
            <section className="mt-14">
              <h2 className="flex items-center gap-2 text-xl font-bold text-white">
                <CarFront className="w-5 h-5 text-green-400" /> {m.uygunAraclar}
              </h2>
              <p className="mt-2 max-w-3xl text-sm text-gray-400">{m.uygunAraclarAciklama}</p>
              <div className="mt-4 overflow-x-auto rounded-2xl border border-gray-800">
                <table className="w-full min-w-[520px] sm:min-w-[600px] text-left text-sm">
                  <thead className="bg-gray-950 text-gray-400">
                    <tr>
                      <th scope="col" className="sticky left-0 bg-gray-950 px-4 py-3 font-semibold">{m.sureArac}</th>
                      <th scope="col" className="px-4 py-3 text-right font-semibold">{m.sureBatarya}</th>
                      <th scope="col" className="px-4 py-3 text-right font-semibold">{d.sureAracGucu}</th>
                      <th scope="col" className="px-4 py-3 font-semibold">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-4 w-4 text-green-400" /> {d.sureSure}
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {sureliAraclar.map(({ a, s }) => (
                      <tr key={a.slug} className="bg-black">
                        <th scope="row" className="sticky left-0 bg-black px-4 py-3 font-semibold">
                          <Link to={`/araclar/${a.slug}`} className="inline-flex items-center gap-3 align-middle text-white hover:text-green-400">
                            {/* Odak planı adım 46: küçük fotoğraf (mobilde gizli) */}
                            <AracKucukFoto slug={a.slug} ad={aracAdi(a)} />
                            <span>{aracAdi(a)}</span>
                          </Link>
                          {/* Odak planı adım 28: aracın evde şarj tablosundaki satırına (yalnızca tabloda olan araçlar: batarya + AC kaynaklı) */}
                          {a.bataryaKwh !== undefined && (
                            <Link
                              to={`/araclar/sarj-tablosu?marka=${a.marka}#arac-${a.slug}`}
                              aria-label={bicim(t.sarjTablosu.satiraGitEtiket, { a: aracAdi(a) })}
                              className="ml-2 inline-flex items-center gap-1 whitespace-nowrap text-xs font-normal text-gray-500 hover:text-green-400"
                            >
                              <Table2 className="h-3.5 w-3.5" aria-hidden="true" /> {t.sarjTablosu.satiraGit}
                            </Link>
                          )}
                        </th>
                        <td className="px-4 py-3 text-right text-gray-300">
                          {a.bataryaKwh ? <SayiBirim deger={`${sayi(a.bataryaKwh)} kWh${a.bataryaTuru ? ` (${t.araclarSayfa[a.bataryaTuru]})` : ''}`} /> : '—'}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-300">
                          <SayiBirim deger={`${sayi(s.aracKw)} kW`} />
                        </td>
                        <td className="px-4 py-3">
                          {s.saat !== undefined ? (
                            <span className="font-semibold text-green-400">≈ {sureMetni(s.saat)}</span>
                          ) : (
                            <span className="text-gray-500">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="mt-3 max-w-3xl space-y-1 text-xs text-gray-500 list-disc pl-5">
                <li>{m.sureNotu}</li>
                {d.sureVarsayimlar.map((v) => (
                  <li key={v}>{v}</li>
                ))}
                {brutVar && <li>{m.sureBrut}</li>}
                {paketVar && <li>{m.surePaket}</li>}
                {bataryasizVar && <li>{m.sureBataryaYok}</li>}
              </ul>
              <Link to="/araclar/sarj-tablosu" className="mt-3 inline-block text-sm text-green-400 hover:underline">
                {t.sarjTablosu.tabloyaGit}
              </Link>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

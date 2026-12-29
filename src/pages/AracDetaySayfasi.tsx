import { useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { Link } from '../components/DilLink';
import { ArrowLeft, Clock, ExternalLink, Info, PlugZap, Sun } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import UrunKarti from '../components/magaza/UrunKarti';
import FotoVitrin from '../components/galeri/FotoVitrin';
import MarkaninDigerModelleri from '../components/MarkaninDigerModelleri';
import { fotograflar } from '../data/fotograflar';
import { KURULUM_YOLU } from '../components/InstallCta';
import { SITE_URL, useJsonLd, useSeo } from '../lib/seo';
import { useHashKaydir } from '../lib/useHashKaydir';
import { bicim, useDil, useT, veriMetni } from '../i18n';
import { isoTarihBicimle, sayiBicimle } from '../i18n/bicim';
import { ARAC_DETAYLARI, aracAdi, aracBul, digerSurumler, markaAdi, type AracDetayi } from '../data/aracDetaylari';
import { ARAC_GORSELLERI } from '../data/aracGorselleri';
import { MAGAZA_URUNLERI } from '../data/magaza';
import { AC_SINIFLARI, aracAcMaks, aracAcSinifindaMi, aracaUygunUniteler, evSarjSureleri, sureParcalari, TEK_FAZ_SINIRI_KW } from '../lib/uyum';
import NotFoundPage from './NotFound';
import KarsilastirDugmesi from '../components/karsilastirma/KarsilastirDugmesi';

/**
 * /araclar/:slug — araç sayfası (kullanıcı kararı, 10 Aralık 2026: ağırlık araç modelleri ve şarj üniteleri).
 * Üretici kaynaklı teknik bilgiler + aracın AC şarj sınırına göre mağazadaki uygun şarj üniteleri + teklif.
 * 3D görünüm yok (3D çalışması PR #5'te bekliyor).
 */
/**
 * Yapılandırılmış veri (odak planı adım 10, 11 Aralık 2026): schema.org Car, yalnızca kaynaklı alanlar.
 * Batarya / AC / DC gücü additionalProperty (UN/CEFACT birim kodları: KWH, KWT); kaynakta olmayan alan eklenmez.
 */
const CEKIS_SEMA = {
  arka: 'https://schema.org/RearWheelDriveConfiguration',
  on: 'https://schema.org/FrontWheelDriveConfiguration',
  dortCeker: 'https://schema.org/AllWheelDriveConfiguration',
} as const;

/**
 * Adım 36 (16 Aralık 2026): araçta resmi TR broşüründen fotoğraf varsa `image` (tam adres, en fazla 4) eklenir;
 * fotoğraf yoksa alan yazılmaz (temsili görsel yapılandırılmış veriye girmez).
 */
function aracJsonLd(arac: AracDetayi, ad: string, url: string, resimler: string[]): Record<string, unknown> {
  const ozellik = (name: string, value: number, unitCode: string) => ({ '@type': 'PropertyValue', name, value, unitCode });
  const ozellikler: Record<string, unknown>[] = [];
  if (arac.bataryaKwh)
    ozellikler.push(
      ozellik(arac.bataryaTuru === 'brut' ? 'Battery capacity (gross)' : arac.bataryaTuru === 'net' ? 'Battery capacity (net)' : 'Battery capacity', arac.bataryaKwh, 'KWH'),
    );
  if (arac.acKw?.length) ozellikler.push(ozellik('Maximum AC charging power', Math.max(...arac.acKw), 'KWT'));
  if (arac.dcKw) ozellikler.push(ozellik('Maximum DC charging power', arac.dcKw, 'KWT'));
  return {
    '@context': 'https://schema.org',
    '@type': 'Car',
    name: ad,
    brand: { '@type': 'Brand', name: markaAdi(arac.marka) },
    model: arac.gorunenModel ?? arac.model,
    url,
    ...(resimler.length ? { image: resimler } : {}),
    ...(arac.cekis ? { driveWheelConfiguration: CEKIS_SEMA[arac.cekis] } : {}),
    ...(ozellikler.length ? { additionalProperty: ozellikler } : {}),
  };
}

export default function AracDetaySayfasi() {
  const { slug } = useParams();
  const arac = aracBul(slug);
  const t = useT();
  const dil = useDil();
  const d = t.aracDetay;
  const a = t.araclarSayfa;
  const ad = arac ? aracAdi(arac) : '';
  useSeo(arac ? bicim(d.seoBaslik, { arac: ad }) : t.bulunamadi.baslik, arac ? bicim(d.seoAciklama, { arac: ad }) : undefined);
  const { pathname } = useLocation();
  // Odak planı adım 18: uygun üniteleri güneşle şarj uyumlu olanlarla sınırlama (adres değişmez → #uygun-uniteler kaydırması bozulmaz)
  // Başka araca geçince süzgeç sıfırlanır (seçim araç slug'ına bağlı)
  const [gunesSlug, setGunesSlug] = useState<string | null>(null);
  const yalnizGunes = gunesSlug !== null && gunesSlug === slug;
  // Şarj tablosundaki "uygun ünite" bağlantısı (#uygun-uniteler) ilgili bölüme kaydırır
  useHashKaydir([slug]);
  const jsonLdResimleri = arac
    ? fotograflar('araclar', arac.slug, ad)
        .slice(0, 4)
        .map((f) => new URL(f.src, SITE_URL).href)
    : [];
  useJsonLd('arac-jsonld', arac ? aracJsonLd(arac, ad, `${SITE_URL}${pathname.replace(/\/+$/, '')}`, jsonLdResimleri) : null);
  if (!arac) return <NotFoundPage />;

  const sayi = (n: number) => sayiBicimle(n, dil);
  const tarih = (s: string) => isoTarihBicimle(s, dil);

  const satirlar: [string, string][] = [];
  if (arac.bataryaKwh)
    satirlar.push([a.batarya, `${sayi(arac.bataryaKwh)} kWh${arac.bataryaTuru ? ` (${a[arac.bataryaTuru]})` : ''}`]);
  if (arac.acKw?.length) satirlar.push([a.acSarj, `${arac.acKw.map(sayi).join(' / ')} kW`]);
  if (arac.dcKw) satirlar.push([a.dcSarj, `${sayi(arac.dcKw)} kW`]);
  if (arac.menzilKm) satirlar.push([a.menzil, `${sayi(arac.menzilKm)} km${arac.menzilOlcumu ? ` (${arac.menzilOlcumu})` : ''}`]);
  if (arac.kasa) satirlar.push([a.kasa, a.kasalar[arac.kasa]]);
  if (arac.cekis) satirlar.push([a.cekis, a.cekisler[arac.cekis]]);
  if (arac.motorSayisi) satirlar.push([a.motor, String(arac.motorSayisi)]);
  if (arac.soket) satirlar.push([a.soket, arac.soket]);

  const ac = aracAcMaks(arac);
  const uygun = ac !== undefined ? aracaUygunUniteler(MAGAZA_URUNLERI, arac) : MAGAZA_URUNLERI.filter((u) => u.kategori === 'wallbox');
  const gunesVar = uygun.some((u) => u.gunes);
  const gunesSayisi = uygun.filter((u) => u.gunes).length;
  const suzgecVar = gunesSayisi > 0 && gunesSayisi < uygun.length;
  const gosterilen = suzgecVar && yalnizGunes ? uygun.filter((u) => u.gunes) : uygun;
  const kwMetni = ac !== undefined ? `${sayi(ac)} kW` : '';
  const teklifYolu = `${KURULUM_YOLU}?urun=${encodeURIComponent(bicim(d.teklifNotu, { arac: ad }))}`;
  const sureler = evSarjSureleri(arac);
  const sureMetni = (saat: number) => {
    // 5 dakikaya yuvarlanır (yaklaşık değer)
    const { sa, dk } = sureParcalari(saat);
    if (sa === 0) return bicim(d.sureDk, { d: dk });
    if (dk === 0) return bicim(d.sureSaat, { s: sa });
    return bicim(d.sureSaatDk, { s: sa, d: dk });
  };
  // Aynı ev şarj gücü sınıfındaki diğer araçlar (odak planı adım 9) → /araclar?ac=… filtresi
  const siniflar = AC_SINIFLARI.filter((sn) => aracAcSinifindaMi(arac, sn)).map((sn) => ({
    sn,
    n: ARAC_DETAYLARI.filter((x) => x !== arac && aracAcSinifindaMi(x, sn)).length,
  })).filter(({ n }) => n > 0);
  const fotolar = fotograflar('araclar', arac.slug, `${markaAdi(arac.marka)} ${arac.gorunenModel ?? arac.model}`);
  const gorsel = ARAC_GORSELLERI[Math.max(0, ARAC_DETAYLARI.indexOf(arac)) % ARAC_GORSELLERI.length];

  return (
    <div className="bg-black min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/araclar" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-green-400">
            <ArrowLeft className="w-4 h-4" /> {d.geri}
          </Link>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-2 items-start">
            <div className="min-w-0">
              {/* Gerçek fotoğraf varsa galeri (tıklayınca büyür); yoksa temsili görsel (src/data/fotograflar.ts) */}
              {fotolar.length > 0 ? (
                <FotoVitrin fotolar={fotolar} not={t.galeri.aracNotu} />
              ) : (
                <>
                  <div className="relative overflow-hidden rounded-3xl border border-gray-800">
                    <img src={gorsel} alt="" className="aspect-[16/9] w-full object-cover" />
                    <span className="absolute left-3 top-3 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-green-400">
                      {a.temsili}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-gray-500">{a.temsiliNot}</p>
                </>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold uppercase tracking-wider text-green-400">
                {markaAdi(arac.marka)} · {d.ust}
              </p>
              <h1 className="mt-2 text-3xl sm:text-4xl font-black text-white leading-tight">{arac.gorunenModel ?? arac.model}</h1>

              <h2 className="mt-8 text-xl font-bold text-white">{d.bilgiler}</h2>
              <p className="mt-1 text-sm text-gray-400">{d.bilgiAciklama}</p>
              {satirlar.length > 0 ? (
                <dl className="mt-3 divide-y divide-gray-800 rounded-2xl border border-gray-800 bg-gray-950">
                  {satirlar.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-2.5 text-sm">
                      <dt className="text-gray-400">{k}</dt>
                      <dd className="font-semibold text-white">{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-3 text-sm text-gray-500">{a.bilgiYok}</p>
              )}

              {siniflar.length > 0 && (
                <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm text-gray-400">
                  <span>{d.ayniSinif}</span>
                  {siniflar.map(({ sn, n }) => (
                    <Link
                      key={sn}
                      to={`/araclar?ac=${sn}`}
                      className="rounded-md border border-green-500/30 bg-green-500/5 px-2 py-0.5 text-xs font-semibold text-green-400 hover:bg-green-500/10"
                    >
                      {bicim(d.ayniSinifBag, { sinif: a.acSecenekler[sn], n })}
                    </Link>
                  ))}
                </p>
              )}

              {digerSurumler(arac).length > 0 && (
                <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm text-gray-400">
                  <span>{d.digerSurumler}</span>
                  {digerSurumler(arac).map((x) => (
                    <Link
                      key={x.slug}
                      to={`/araclar/${x.slug}`}
                      className="rounded-md border border-gray-700 bg-gray-900 px-2 py-0.5 text-xs font-semibold text-gray-200 hover:border-green-500/40 hover:text-green-400"
                    >
                      {x.gorunenModel ?? x.model}
                    </Link>
                  ))}
                </p>
              )}

              {arac.notlar && arac.notlar.length > 0 && (
                <>
                  <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-gray-400">{d.notlar}</h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-gray-300 list-disc pl-5">
                    {arac.notlar.map((n) => (
                      <li key={n.tr}>{veriMetni(n, dil)}</li>
                    ))}
                  </ul>
                </>
              )}

              <h3 className="mt-6 text-sm font-semibold uppercase tracking-wider text-gray-400">{d.kaynaklar}</h3>
              <ul className="mt-2 space-y-2 text-sm">
                {arac.kaynaklar.map((k, i) => (
                  <li key={`${k.url}-${i}`}>
                    <a
                      href={k.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-1.5 text-green-400 hover:underline break-words"
                    >
                      <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span className="min-w-0">{k.ad}</span>
                    </a>
                    <span className="block pl-5 text-xs text-gray-500">
                      {k.tarih ? `${d.belgeTarihi}: ${tarih(k.tarih)} · ` : ''}
                      {d.erisim}: {tarih(k.erisim)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <Link
                  to={teklifYolu}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-green-500 hover:bg-green-400 text-black font-bold"
                >
                  <PlugZap className="w-4 h-4" /> {d.teklif}
                </Link>
                <KarsilastirDugmesi tur="arac" slug={arac.slug} className="ml-3 py-3" />
              </div>
            </div>
          </div>

          {/* Evde yaklaşık şarj süresi (kaynaklı batarya ÷ AC gücü; varsayımlar açık) */}
          {sureler && arac.bataryaKwh && (
            <section className="mt-16">
              <h2 className="flex items-center gap-2 text-2xl font-bold text-white">
                <Clock className="h-6 w-6 text-green-400" /> {d.sureBaslik}
              </h2>
              <p className="mt-3 max-w-3xl text-sm text-gray-300">
                {bicim(d.sureAciklama, { kwh: `${sayi(arac.bataryaKwh)} kWh` })}
              </p>
              <div className="mt-5 max-w-3xl overflow-hidden rounded-2xl border border-gray-800 bg-gray-950">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-900 text-xs uppercase tracking-wider text-gray-400">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">{d.sureUnite}</th>
                      <th scope="col" className="px-4 py-3 font-semibold">{d.sureAracGucu}</th>
                      <th scope="col" className="px-4 py-3 font-semibold">{d.sureSure}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {sureler.map((r) => (
                      <tr key={r.uniteKw}>
                        <th scope="row" className="px-4 py-3 font-semibold text-white">
                          {sayi(r.uniteKw)} kW <span className="block text-xs font-normal text-gray-500 sm:inline">({d.fazEtiket[r.faz]})</span>
                        </th>
                        {r.saat !== undefined && r.aracKw !== undefined ? (
                          <>
                            <td className="px-4 py-3 text-gray-300">{sayi(r.aracKw)} kW</td>
                            <td className="px-4 py-3 font-semibold text-green-400">≈ {sureMetni(r.saat)}</td>
                          </>
                        ) : (
                          <td colSpan={2} className="px-4 py-3 text-xs text-gray-500">
                            {d.sureBos}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ul className="mt-4 max-w-3xl list-disc space-y-1 pl-5 text-xs text-gray-400">
                {d.sureVarsayimlar.map((v) => (
                  <li key={v}>{v}</li>
                ))}
                {arac.bataryaTuru === 'brut' && <li>{d.sureBrut}</li>}
                {(arac.acKw?.length ?? 0) > 1 && <li>{bicim(d.surePaket, { kw: `${arac.acKw!.map(sayi).join(' / ')} kW` })}</li>}
              </ul>
              {/* Odak planı adım 22: tablo aracın markasıyla süzülü açılır; tüm araçlar ayrı bağlantı.
                  Adım 27: iki bağlantıda da tablo bu aracın satırına iner ve satırı vurgular (#arac-<slug>). */}
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <Link to={`/araclar/sarj-tablosu?marka=${arac.marka}#arac-${arac.slug}`} className="text-green-400 underline underline-offset-2 hover:text-green-300">
                  {bicim(t.sarjTablosu.tabloyaGitMarka, { m: markaAdi(arac.marka) })} →
                </Link>
                <Link to={`/araclar/sarj-tablosu#arac-${arac.slug}`} className="text-gray-400 hover:text-green-400 hover:underline">
                  {t.sarjTablosu.tabloyaGitTumu}
                </Link>
              </p>
            </section>
          )}

          {/* Bu araca uygun şarj üniteleri */}
          <section id="uygun-uniteler" className="mt-16 scroll-mt-28">
            <h2 className="text-2xl font-bold text-white">{d.uygunUniteler}</h2>
            <div className="mt-3 max-w-3xl space-y-2 text-sm text-gray-300">
              {ac !== undefined ? (
                <>
                  <p>{bicim(d.oneri, { kw: kwMetni })}</p>
                  <p className="flex gap-2 text-gray-400">
                    <Info className="w-4 h-4 shrink-0 mt-0.5 text-green-400" />
                    {ac > TEK_FAZ_SINIRI_KW + 1e-9 ? bicim(d.ucFaz, { kw: kwMetni }) : d.tekFaz}
                  </p>
                </>
              ) : (
                <p>{d.acYok}</p>
              )}
              {gunesVar && (
                <p className="flex gap-2 text-gray-400">
                  <Sun className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                  <span>
                    {d.gunesNotu}{' '}
                    <Link to="/gunes-enerjisi#gunes-uniteler" className="text-green-400 underline underline-offset-2 hover:text-green-300">
                      {t.magaza.gesSayfasi}
                    </Link>
                  </span>
                </p>
              )}
            </div>
            {suzgecVar && (
              <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={d.uniteSuzgec.etiket}>
                {[
                  { gunes: false, ad: d.uniteSuzgec.hepsi, n: uygun.length },
                  { gunes: true, ad: d.uniteSuzgec.gunes, n: gunesSayisi },
                ].map((s) => {
                  const aktif = yalnizGunes === s.gunes;
                  return (
                    <button
                      key={String(s.gunes)}
                      type="button"
                      onClick={() => setGunesSlug(s.gunes ? (slug ?? null) : null)}
                      aria-pressed={aktif}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                        aktif ? 'bg-green-500 text-black' : 'bg-gray-900 border border-gray-800 text-gray-300 hover:border-green-500/50'
                      }`}
                    >
                      {s.gunes && <Sun className={`w-4 h-4 ${aktif ? 'text-black' : 'text-amber-400'}`} />}
                      {s.ad} <span className={aktif ? 'text-black/75' : 'text-gray-500'}>{s.n}</span>
                    </button>
                  );
                })}
              </div>
            )}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {gosterilen.map((u) => (
                <UrunKarti key={u.slug} urun={u} gunesBaglantisi />
              ))}
            </div>
            <Link to="/urunler" className="mt-4 inline-flex items-center gap-1.5 text-sm text-green-400 hover:underline">
              {d.tumUniteler}
            </Link>
          </section>

          {/* Odak planı adım 49: aynı markanın diğer modelleri (iç bağlantı; fotoğraflı olanlar önce) */}
          <MarkaninDigerModelleri arac={arac} />
        </div>
      </main>
      <Footer />
    </div>
  );
}

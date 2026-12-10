import { useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, Info, PlugZap } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import Arac3dGorunum from '../components/Arac3dGorunum';
import YoutubeVideo from '../components/YoutubeVideo';
import SarjSuresi from '../components/SarjSuresi';
import { Link } from '../components/DilLink';
import { KURULUM_YOLU } from '../components/InstallCta';
import { useSeo } from '../lib/seo';
import { bicim, useDil, useT, type Dil } from '../i18n';
import { aracAdi, aracBul, DETAY_METINLERI, type AracAlani, type AracDetayi } from '../data/aracDetaylari';
import type { AkisTuru, Varyant } from '../arac3d/sahne';
import NotFoundPage from './NotFound';

const YEREL: Record<Dil, string> = { tr: 'tr-TR', en: 'en-GB', az: 'az-Latn-AZ' };
const ALAN_SIRASI: AracAlani[] = ['cekis', 'motorSayisi', 'bataryaKwh', 'acKw', 'dcKw', 'soket', 'soketYeri'];
/** 3D sahnede kaynakta olmayan yarı için kullanılan genel yerleşim (deneme sayfasının varsayılanı). */
const GENEL: Varyant = { cekis: 'arka', soket: 'arkaSol' };

/**
 * Araç detay sayfası: /araclar/:slug (F adım 9). Üretici kaynaklı şarj bilgileri + temsili 3D +
 * wallbox teklif çağrısı + (varsa) tıklayınca yüklenen resmi video.
 * Site sahibi onaylayana kadar noindex; araç listesinden bağlantı yok, sitemap'te yok.
 */
export default function AracDetayPage() {
  const { slug } = useParams();
  const arac = aracBul(slug);
  if (!arac) return <NotFoundPage />;
  return <AracDetayIcerik arac={arac} />;
}

function AracDetayIcerik({ arac }: { arac: AracDetayi }) {
  const t = useT();
  const a = t.aracDetay;
  const dil = useDil();
  const u = DETAY_METINLERI[dil];
  const ad = aracAdi(arac);
  // F adım 15: form araç adını (ve kaynaklı AC sınırını) önceden doldurur
  const teklifYolu = `${KURULUM_YOLU}?arac=${encodeURIComponent(arac.slug)}`;
  useSeo(bicim(a.seoBaslik, { ad }), bicim(a.seoAciklama, { ad }), { noindex: true });

  const sayi = (n: number) => n.toLocaleString(YEREL[dil], { maximumFractionDigits: 2 });
  // Belgede yalnızca ay yazıyorsa (YYYY-AA) gün gösterilmez
  const tarih = (s: string) =>
    s.length === 7
      ? new Date(`${s}-15T12:00:00Z`).toLocaleDateString(YEREL[dil], { month: 'long', year: 'numeric' })
      : new Date(`${s}T12:00:00Z`).toLocaleDateString(YEREL[dil], { day: 'numeric', month: 'long', year: 'numeric' });
  const acMetni = arac.acKw?.map(sayi).join(' / ');

  const deger = (alan: AracAlani): string | null => {
    switch (alan) {
      case 'motorSayisi':
        return arac.motorSayisi != null ? sayi(arac.motorSayisi) : null;
      case 'cekis':
        return arac.cekis ? a.cekisAdlari[arac.cekis] : null;
      case 'bataryaKwh':
        return arac.bataryaKwh != null
          ? `${sayi(arac.bataryaKwh)} kWh${arac.bataryaTuru ? ` (${a[arac.bataryaTuru]})` : ''}`
          : null;
      case 'acKw':
        return acMetni ? `${acMetni} kW${(arac.acKw?.length ?? 0) > 1 ? ` (${a.donanimaGore})` : ''}` : null;
      case 'dcKw':
        return arac.dcKw != null ? `${sayi(arac.dcKw)} kW` : null;
      case 'soket':
        return arac.soket ?? null;
      case 'soketYeri':
        return arac.soketYeri ? t.arac3d.soketAdlari[arac.soketYeri] : null;
    }
  };

  // 3D: kaynakta olan çekiş / soket yeri kullanılır, olmayan yarı genel yerleşimle
  const varyant: Varyant = { cekis: arac.cekis ?? GENEL.cekis, soket: arac.soketYeri ?? GENEL.soket };
  const kaynakli = [
    arac.cekis && a.cekisAdlari[arac.cekis],
    arac.soketYeri && bicim(a.soketYeriEtiket, { yer: t.arac3d.soketAdlari[arac.soketYeri].toLocaleLowerCase(YEREL[dil]) }),
  ].filter(Boolean);
  const yerlesimAciklamasi = [
    kaynakli.length ? bicim(u.yerlesimKaynakli, { ozellik: kaynakli.join(', ') }) : '',
    !(arac.cekis && arac.soketYeri) ? u.yerlesimGenel : '',
  ]
    .filter(Boolean)
    .join(' ');

  // F adım 16: akış kartlarında bu aracın kaynaklı değerleri (kaynakta yoksa o akışta ek yok)
  const kaynakAdi = (alan: AracAlani) => {
    const k = arac.kaynaklar.find((x) => x.alanlar.includes(alan));
    return k ? bicim(u.akisKaynak, { kaynak: k.ad }) : undefined;
  };
  const surusDegeri = [deger('cekis'), arac.motorSayisi != null ? `${a.alanlar.motorSayisi}: ${deger('motorSayisi')}` : null]
    .filter(Boolean)
    .join(', ');
  const akisEki: Partial<Record<AkisTuru, { metin: string; kaynak?: string }>> = {};
  if (surusDegeri)
    akisEki.surus = {
      metin: bicim(u.akisSurus, { ad, deger: surusDegeri.charAt(0).toLocaleLowerCase(YEREL[dil]) + surusDegeri.slice(1) }),
      kaynak: kaynakAdi(arac.cekis ? 'cekis' : 'motorSayisi'),
    };
  if (acMetni) akisEki.ac = { metin: bicim(u.akisAc, { ad, kw: deger('acKw') ?? '' }), kaynak: kaynakAdi('acKw') };
  if (arac.dcKw != null) akisEki.dc = { metin: bicim(u.akisDc, { ad, kw: deger('dcKw') ?? '' }), kaynak: kaynakAdi('dcKw') };

  return (
    <div className="bg-black min-h-screen flex flex-col overflow-x-clip">
      <Header />
      <main className="flex-1 pt-28 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/araclar" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-green-400">
            <ArrowLeft className="h-4 w-4" />
            {a.geri}
          </Link>
          <span className="mt-6 block text-green-500 text-sm font-semibold tracking-widest uppercase">{a.rozet}</span>
          <h1 className="text-3xl sm:text-5xl font-black text-white mt-2 break-words">{ad}</h1>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
            {/* Şarj bilgileri */}
            <section className="rounded-2xl border border-gray-800 bg-gray-950/60 p-5" aria-labelledby="bilgi-baslik">
              <h2 id="bilgi-baslik" className="text-lg font-bold text-white">
                {a.bilgiBaslik}
              </h2>
              <p className="mt-1 text-sm text-gray-400">{u.bilgiAciklama}</p>
              <dl className="mt-4 divide-y divide-gray-800">
                {ALAN_SIRASI.map((alan) => {
                  const d = deger(alan);
                  return (
                    <div key={alan} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2.5">
                      <dt className="text-sm text-gray-400">{a.alanlar[alan]}</dt>
                      <dd className={d ? 'text-sm font-semibold text-white' : 'text-sm italic text-gray-400'}>
                        {d ?? a.kaynaktaYok}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>

            {/* Wallbox teklif çağrısı */}
            <section
              className="flex flex-col rounded-2xl border border-green-500/30 bg-green-500/5 p-5"
              aria-labelledby="wallbox-baslik"
            >
              <PlugZap className="h-6 w-6 text-green-400" aria-hidden />
              <h2 id="wallbox-baslik" className="mt-3 text-lg font-bold text-white">
                {a.wallboxBaslik}
              </h2>
              <p className="mt-2 flex-1 text-sm text-gray-300">
                {acMetni ? bicim(u.wallboxAc, { kw: deger('acKw') ?? '' }) : u.wallboxAcYok}
              </p>
              <Link
                to={teklifYolu}
                className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-green-500 px-5 py-3 font-bold text-black hover:bg-green-400"
              >
                {a.teklifAl}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          </div>

          {/* F adım 22: kaynaklı batarya + AC gücüyle yaklaşık ev şarjı süresi */}
          {arac.bataryaKwh != null && arac.acKw && arac.acKw.length > 0 && (
            <SarjSuresi bataryaKwh={arac.bataryaKwh} bataryaTuru={arac.bataryaTuru} acKw={arac.acKw} teklifYolu={teklifYolu} />
          )}

          {/* Kaynaklar ve notlar */}
          <section className="mt-6 rounded-2xl border border-gray-800 bg-gray-950/60 p-5" aria-labelledby="kaynak-baslik">
            <h2 id="kaynak-baslik" className="text-sm font-semibold text-white">
              {a.kaynaklarBaslik}
            </h2>
            <ul className="mt-3 space-y-3">
              {arac.kaynaklar.map((k) => (
                <li key={k.url} className="text-sm">
                  <a
                    href={k.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-1.5 font-semibold text-green-400 hover:text-green-300 hover:underline break-words"
                  >
                    <span className="min-w-0">{k.ad}</span>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                  </a>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {[k.tarih && bicim(a.belgeTarihi, { t: tarih(k.tarih) }), bicim(a.okunma, { t: tarih(k.erisim) })]
                      .filter(Boolean)
                      .join(' · ')}
                    {' · '}
                    {k.alanlar.map((x) => a.alanlar[x]).join(', ')}
                  </p>
                </li>
              ))}
            </ul>
            {arac.notlar && arac.notlar.length > 0 && (
              <>
                <h3 className="mt-5 text-sm font-semibold text-white">{a.notlarBaslik}</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-gray-400 list-disc pl-5 marker:text-green-500">
                  {arac.notlar.map((n) => (
                    <li key={n.tr}>{n[dil]}</li>
                  ))}
                </ul>
              </>
            )}
          </section>

          {/* Temsili 3D */}
          <section className="mt-10" aria-labelledby="uc3d-baslik">
            <h2 id="uc3d-baslik" className="text-2xl font-bold text-white">
              {a.uc3dBaslik}
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-gray-400">{u.uc3dAciklama}</p>
            <Arac3dGorunum varyant={varyant} varyantSecimi={false} adresteSakla teklifYolu={teklifYolu} akisEki={akisEki} />
            <p className="mt-3 flex gap-2 text-xs text-gray-400 max-w-3xl">
              <Info className="h-4 w-4 shrink-0" />
              {yerlesimAciklamasi}
            </p>
          </section>

          {/* Resmi video (yalnızca doğrulanmış üretici kanalı; tıklayınca yüklenir) */}
          {arac.video && (
            <section className="mt-10" aria-labelledby="video-baslik">
              <h2 id="video-baslik" className="text-2xl font-bold text-white">
                {a.videoBaslik}
              </h2>
              <p className="mt-2 text-sm text-gray-400">{u.videoAciklama}</p>
              <div className="mt-4 max-w-3xl">
                <YoutubeVideo id={arac.video.id} baslik={`${arac.video.baslik} — ${arac.video.kanal}`} oynatMetni={a.videoOynat} />
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

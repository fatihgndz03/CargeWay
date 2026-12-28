import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Sun } from 'lucide-react';
import { Link } from '../components/DilLink';
import Header from '../components/Header';
import Footer from '../components/Footer';
import KarsilastirmaTablosu, { type KarsilastirmaSatiri, type KarsilastirmaSutunu } from '../components/karsilastirma/KarsilastirmaTablosu';
import { useSeo } from '../lib/seo';
import { useDil, useT, veriMetni } from '../i18n';
import { MAGAZA_URUNLERI, type MagazaUrunu } from '../data/magaza';
import { fotograflar, kartKapla } from '../data/fotograflar';
import { fiyatIstemeYolu, teknikSatirlar } from '../components/magaza/ozellikler';
import { KARSILASTIRMA_SINIRI, useKarsilastirma } from '../lib/karsilastirma';

/**
 * /urunler/karsilastir?s=slug1,slug2,slug3 — şarj ünitesi ve ürün karşılaştırma (site sahibinin isteği, 28 Aralık 2026).
 * Satırlar ürün sayfasındaki teknik tabloyla aynı (ozellikler.ts → teknikSatirlar); yalnızca üretici kaynaklı değerler.
 */
export default function UrunKarsilastir() {
  const t = useT();
  const dil = useDil();
  const k = t.karsilastir;
  const m = t.magaza;
  useSeo(k.urunSeo, k.urunAciklama, { noindex: true });
  const [params, setParams] = useSearchParams();
  const secim = useKarsilastirma('urun');

  const adresteki = useMemo(
    () =>
      (params.get('s') ?? '')
        .split(',')
        .filter((s) => MAGAZA_URUNLERI.some((x) => x.slug === s))
        .slice(0, KARSILASTIRMA_SINIRI),
    [params],
  );
  useEffect(() => {
    if (adresteki.length) {
      if (adresteki.join(',') !== secim.liste.join(',')) secim.yaz(adresteki);
    } else if (secim.liste.length) {
      setParams({ s: secim.liste.join(',') }, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adresteki, secim.liste]);
  const guncelle = (liste: string[]) => {
    secim.yaz(liste);
    setParams(liste.length ? { s: liste.join(',') } : {}, { replace: true });
  };

  const urunler = adresteki.map((s) => MAGAZA_URUNLERI.find((x) => x.slug === s)!) as MagazaUrunu[];
  const sutunlar: KarsilastirmaSutunu[] = urunler.map((u) => ({
    slug: u.slug,
    ust: u.marka,
    baslik: u.model,
    yol: `/urunler/${u.slug}`,
    foto: fotograflar('urunler', u.slug, u.model)[0]?.kucuk,
    kapla: kartKapla('urunler', u.slug),
    ek: (
      <Link
        to={fiyatIstemeYolu(u, m.talepNotu)}
        className="inline-flex items-center rounded-lg bg-green-500 px-3 py-1.5 text-xs font-bold text-black hover:bg-green-400"
      >
        {m.fiyatIste}
      </Link>
    ),
  }));

  // Teknik satırlar ürünler arasında ada göre hizalanır (sıra ürün sayfasındaki tabloyla aynı)
  const tablolar = urunler.map((u) => new Map(teknikSatirlar(u, m, dil)));
  const adlar: string[] = [];
  for (const tb of tablolar) for (const ad of tb.keys()) if (!adlar.includes(ad)) adlar.push(ad);
  // Ürün sayfasındaki tablo sırası (ozellikler.ts → teknikSatirlar)
  const f = m.alanlar;
  const SIRA = [f.guc, f.gucInverter, f.verim, f.mppt, f.batarya, f.akim, f.faz, f.baglanti, f.kablo, f.koruma, f.dc6ma, f.baglanabilirlik, f.ocpp, f.rfid, f.yuk, f.olculer, f.agirlik, f.garanti];
  adlar.sort((x, y) => SIRA.indexOf(x) - SIRA.indexOf(y));
  const gucMaks = urunler.map((u) => (u.gucKw?.length ? Math.max(...u.gucKw) : undefined));

  const satirlar: KarsilastirmaSatiri[] = [
    { ad: k.kategori, degerler: urunler.map((u) => m.kategoriler[u.kategori]) },
    ...adlar.map((ad) => ({
      ad,
      degerler: tablolar.map((tb) => tb.get(ad)),
      ...(ad === m.alanlar.guc || ad === m.alanlar.gucInverter ? { sayilar: gucMaks, enIyi: 'max' as const } : {}),
    })),
    {
      ad: m.alanlar.gunes,
      metinler: urunler.map((u) => (u.gunes ? 'evet' : undefined)),
      degerler: urunler.map((u) =>
        u.gunes ? (
          <span className="inline-flex items-start gap-1 text-amber-200">
            <Sun className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {veriMetni(u.gunes.not, dil)}
          </span>
        ) : undefined,
      ),
    },
    {
      ad: t.araclarSayfa.kaynak,
      metinler: urunler.map((u) => u.kaynak.url),
      degerler: urunler.map((u) => (
        <a href={u.kaynak.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1 text-xs text-green-400 hover:underline">
          <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" /> {new URL(u.kaynak.url).hostname.replace(/^www\./, '')}
        </a>
      )),
    },
  ];
  const secenekler = MAGAZA_URUNLERI.map((u) => ({ slug: u.slug, ad: `${u.marka} ${u.model}`, grup: m.kategoriler[u.kategori] }));

  return (
    <div className="bg-black min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/urunler" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-green-400">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {m.ust}
          </Link>
          <h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">{k.urunBaslik}</h1>
          <p className="mt-4 max-w-3xl text-gray-400">{k.urunAciklama}</p>
          <KarsilastirmaTablosu
            sutunlar={sutunlar}
            satirlar={satirlar}
            onKaldir={(s) => guncelle(adresteki.filter((x) => x !== s))}
            eklemeSecenekleri={secenekler}
            onEkle={(s) => guncelle([...adresteki, s])}
            eklemeEtiketi={k.urunEkle}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}

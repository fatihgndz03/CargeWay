import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { Link } from '../components/DilLink';
import Header from '../components/Header';
import Footer from '../components/Footer';
import KarsilastirmaTablosu, { type KarsilastirmaSatiri, type KarsilastirmaSutunu } from '../components/karsilastirma/KarsilastirmaTablosu';
import { useSeo } from '../lib/seo';
import { bicim, useDil, useT } from '../i18n';
import { sayiBicimle } from '../i18n/bicim';
import { ARAC_DETAYLARI, type AracDetayi } from '../data/aracDetaylari';
import { MARKALAR } from '../data/araclar';
import { fotograflar } from '../data/fotograflar';
import { aracAcMaks, evSarjSureleri, sureParcalari, SURE_UNITELERI } from '../lib/uyum';
import { KARSILASTIRMA_SINIRI, useKarsilastirma } from '../lib/karsilastirma';

const markaAdi = (slug: string) => MARKALAR.find((m) => m.slug === slug)?.ad ?? slug;

/**
 * /araclar/karsilastir?s=slug1,slug2,slug3 — araç karşılaştırma (site sahibinin isteği, 28 Aralık 2026).
 * Değerler yalnızca src/data/aracDetaylari.ts (üretici kaynaklı); evde şarj süresi araç sayfasıyla aynı hesap.
 */
export default function AracKarsilastir() {
  const t = useT();
  const dil = useDil();
  const k = t.karsilastir;
  const a = t.araclarSayfa;
  const d = t.aracDetay;
  useSeo(k.aracSeo, k.aracAciklama, { noindex: true });
  const [params, setParams] = useSearchParams();
  const secim = useKarsilastirma('arac');

  const adresteki = useMemo(
    () =>
      (params.get('s') ?? '')
        .split(',')
        .filter((s) => ARAC_DETAYLARI.some((x) => x.slug === s))
        .slice(0, KARSILASTIRMA_SINIRI),
    [params],
  );
  // Adreste seçim yoksa kayıtlı seçim adrese yazılır; adresteki seçim kayıtlı seçimi günceller (paylaşılan bağlantı).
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

  const araclar = adresteki.map((s) => ARAC_DETAYLARI.find((x) => x.slug === s)!) as AracDetayi[];
  const sayi = (n: number) => sayiBicimle(n, dil);
  const sure = (saat: number) => {
    const { sa, dk } = sureParcalari(saat);
    return sa === 0 ? bicim(d.sureDk, { d: dk }) : dk === 0 ? bicim(d.sureSaat, { s: sa }) : bicim(d.sureSaatDk, { s: sa, d: dk });
  };

  const sutunlar: KarsilastirmaSutunu[] = araclar.map((x) => {
    const ad = `${markaAdi(x.marka)} ${x.gorunenModel ?? x.model}`;
    return { slug: x.slug, ust: markaAdi(x.marka), baslik: x.gorunenModel ?? x.model, yol: `/araclar/${x.slug}`, foto: fotograflar('araclar', x.slug, ad)[0]?.kucuk, kapla: true };
  });
  const sureler = araclar.map((x) => evSarjSureleri(x));
  const ayniMenzilOlcumu = new Set(araclar.filter((x) => x.menzilKm).map((x) => x.menzilOlcumu)).size <= 1;
  const satirlar: KarsilastirmaSatiri[] = [
    {
      ad: a.batarya,
      degerler: araclar.map((x) => (x.bataryaKwh ? `${sayi(x.bataryaKwh)} kWh${x.bataryaTuru ? ` (${a[x.bataryaTuru]})` : ''}` : undefined)),
      sayilar: araclar.map((x) => x.bataryaKwh),
      enIyi: 'max',
    },
    {
      ad: a.menzil,
      degerler: araclar.map((x) => (x.menzilKm ? `${sayi(x.menzilKm)} km${x.menzilOlcumu ? ` (${x.menzilOlcumu})` : ''}` : undefined)),
      sayilar: araclar.map((x) => x.menzilKm),
      // Farklı test standartları (WLTP / CLTC / EPA) karşılaştırılamaz: o durumda vurgu yok
      enIyi: ayniMenzilOlcumu ? 'max' : undefined,
    },
    {
      ad: a.acSarj,
      degerler: araclar.map((x) => (x.acKw?.length ? `${x.acKw.map(sayi).join(' / ')} kW` : undefined)),
      sayilar: araclar.map((x) => aracAcMaks(x)),
      enIyi: 'max',
    },
    {
      ad: a.dcSarj,
      degerler: araclar.map((x) => (x.dcKw ? `${sayi(x.dcKw)} kW` : undefined)),
      sayilar: araclar.map((x) => x.dcKw),
      enIyi: 'max',
    },
    ...SURE_UNITELERI.map(({ kw }, j) => ({
      ad: bicim(k.evdeSure, { kw: sayi(kw) }),
      degerler: sureler.map((s) => (s?.[j]?.saat ? sure(s[j].saat!) : undefined)),
      sayilar: sureler.map((s) => s?.[j]?.saat),
      enIyi: 'min' as const,
    })),
    { ad: a.cekis, degerler: araclar.map((x) => (x.cekis ? a.cekisler[x.cekis] : undefined)) },
    { ad: a.motor, degerler: araclar.map((x) => (x.motorSayisi ? String(x.motorSayisi) : undefined)) },
    { ad: a.kasa, degerler: araclar.map((x) => (x.kasa ? a.kasalar[x.kasa] : undefined)) },
    { ad: a.soket, degerler: araclar.map((x) => x.soket) },
    {
      ad: a.kaynak,
      metinler: araclar.map((x) => x.slug),
      degerler: araclar.map((x) =>
        x.kaynaklar.length ? (
          <ul className="space-y-1">
            {/* Aynı belge farklı tarihlerde okunduysa (ayrı kaynak girdisi) bir kez listelenir. */}
            {x.kaynaklar.filter((kk, i, l) => l.findIndex((o) => o.url === kk.url) === i).map((kk) => (
              <li key={kk.url}>
                <a href={kk.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1 text-xs text-green-400 hover:underline">
                  <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" /> {kk.ad}
                </a>
              </li>
            ))}
          </ul>
        ) : undefined,
      ),
    },
  ];
  const secenekler = ARAC_DETAYLARI.map((x) => ({ slug: x.slug, ad: `${markaAdi(x.marka)} ${x.gorunenModel ?? x.model}`, grup: markaAdi(x.marka) }));

  return (
    <div className="bg-black min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/araclar" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-green-400">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t.ust.araclar}
          </Link>
          <h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">{k.aracBaslik}</h1>
          <p className="mt-4 max-w-3xl text-gray-400">{k.aracAciklama}</p>
          <KarsilastirmaTablosu
            sutunlar={sutunlar}
            satirlar={satirlar}
            onKaldir={(s) => guncelle(adresteki.filter((x) => x !== s))}
            eklemeSecenekleri={secenekler}
            onEkle={(s) => guncelle([...adresteki, s])}
            eklemeEtiketi={k.aracEkle}
          />
          <p className="mt-4 max-w-3xl text-xs text-gray-500">{k.sureNotu} {a.menzilNotu}</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}

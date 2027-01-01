import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from '../components/DilLink';
import { ArrowLeft, Clock, MapPin, Search, SlidersHorizontal, X } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useSeo } from '../lib/seo';
import { bicim, useDil, useT } from '../i18n';
import { sayiBicimle } from '../i18n/bicim';
import InstallCta from '../components/InstallCta';
import IlgiliRehberler from '../components/IlgiliRehberler';
import { MARKALAR, MODELLER } from '../data/araclar';
import { ARAC_DETAYLARI, ARAC_KASALARI, teknikBilgiVar, type AracCekis, type AracDetayi } from '../data/aracDetaylari';
import AracKarti from '../components/AracKarti';
import ListeAyrinti, { type ListeOgesi } from '../components/ListeAyrinti';
import MarkaKartlari from '../components/MarkaKartlari';
import { fotografiVar, fotograflar } from '../data/fotograflar';
import { AC_SINIFLARI, aracAcSinifindaMi, type AcSinifi } from '../lib/uyum';

const detayBul = (marka: string, model: string) => ARAC_DETAYLARI.find((d) => d.marka === marka && d.model === model);
const KAYNAKLI_SAYI = ARAC_DETAYLARI.filter(teknikBilgiVar).length;
const FOTOGRAFLI_SAYI = ARAC_DETAYLARI.filter((d) => fotografiVar('araclar', d.slug)).length;

// Ek filtreler ve sıralamalar (site sahibinin isteği, 28 Aralık 2026). Yalnızca üretici kaynağındaki değerlerle çalışır.
const BATARYA_SINIFLARI = ['k50', 'o50', 'b80'] as const;
type BataryaSinifi = (typeof BATARYA_SINIFLARI)[number];
const bataryaSinifinda = (d: AracDetayi | undefined, s: BataryaSinifi) => {
  const b = d?.bataryaKwh;
  if (!b) return false;
  return s === 'k50' ? b < 50 : s === 'o50' ? b >= 50 && b < 80 : b >= 80;
};
const DC_SINIFLARI = ['d100', 'd150', 'd250'] as const;
type DcSinifi = (typeof DC_SINIFLARI)[number];
const dcSinifinda = (d: AracDetayi | undefined, s: DcSinifi) => (d?.dcKw ?? 0) >= Number(s.slice(1));
const CEKISLER: AracCekis[] = ['on', 'arka', 'dortCeker'];
const MENZIL_SINIFLARI = ['m300', 'm450', 'm600', 'u600'] as const;
type MenzilSinifi = (typeof MENZIL_SINIFLARI)[number];
const menzilSinifinda = (d: AracDetayi | undefined, s: MenzilSinifi) => {
  const m = d?.menzilKm;
  if (!m) return false;
  return s === 'm300' ? m < 300 : s === 'm450' ? m >= 300 && m < 450 : s === 'm600' ? m >= 450 && m < 600 : m >= 600;
};
// Menzil / kasa filtreleri yalnızca kaynaklı verisi olan model varken görünür (veri her çalışmada doldurulur)
const MENZILLI_VAR = ARAC_DETAYLARI.some((d) => d.menzilKm);
const KASALAR = ARAC_KASALARI.filter((k) => ARAC_DETAYLARI.some((d) => d.kasa === k));
const SIRALAR = ['marka', 'dc', 'batarya', 'ac', 'menzil'] as const;
type Siralama = (typeof SIRALAR)[number];
const siraDegeri: Record<Exclude<Siralama, 'marka'>, (d: AracDetayi | undefined) => number> = {
  dc: (d) => d?.dcKw ?? -1,
  batarya: (d) => d?.bataryaKwh ?? -1,
  ac: (d) => (d?.acKw?.length ? Math.max(...d.acKw) : -1),
  menzil: (d) => d?.menzilKm ?? -1,
};
const gecerli = <T extends string>(liste: readonly T[], deger: string | null): T | null =>
  deger && (liste as readonly string[]).includes(deger) ? (deger as T) : null;

// "Ioniq"/"ioniq" ve "İstanbul"/"istanbul" gibi yazımlar eşleşsin diye ı/i farkı yok sayılır.
const normalize = (s: string) => s.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/̇/g, '');

export default function VehiclesPage() {
  const t = useT();
  const dil = useDil();
  const a = t.araclarSayfa;
  useSeo(
    a.seoBaslik,
    a.seoAciklama,
  );

  const [arama, setArama] = useState('');
  // AC filtresi, "yalnızca kaynaklı" ve sıralama adreste tutulur (ör. ana sayfadan /araclar?ac=k22 bağlantısı)
  const [params, setParams] = useSearchParams();
  const acParam = params.get('ac');
  const ac: AcSinifi | null = AC_SINIFLARI.includes(acParam as AcSinifi) ? (acParam as AcSinifi) : null;
  const yalnizKaynakli = params.get('kaynakli') === '1';
  const yalnizFotografli = params.get('foto') === '1';
  const bat = gecerli(BATARYA_SINIFLARI, params.get('bat'));
  const dc = gecerli(DC_SINIFLARI, params.get('dc'));
  const cekis = gecerli(CEKISLER, params.get('cekis'));
  const menzil = gecerli(MENZIL_SINIFLARI, params.get('menzil'));
  const kasa = gecerli(KASALAR, params.get('kasa'));
  const sira: Siralama = gecerli(SIRALAR, params.get('sira')) ?? 'marka';
  const [panelAcik, setPanelAcik] = useState(false);
  // Odak planı adım 51: marka da adreste (/araclar?marka=byd)
  const markaParam = params.get('marka');
  const marka = markaParam && MARKALAR.some((b) => b.slug === markaParam) ? markaParam : 'tumu';
  // Mobilde marka düğmeleri yatay kaydırılır: adresten gelen seçili marka görünür alana getirilir (sayfa dikeyde kaymaz)
  const markaSatiri = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const satir = markaSatiri.current;
    const dugme = satir?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!satir || !dugme || satir.scrollWidth <= satir.clientWidth) return;
    const fark = dugme.getBoundingClientRect().left - satir.getBoundingClientRect().left;
    satir.scrollLeft += fark - satir.clientWidth / 2 + dugme.offsetWidth / 2;
  }, [marka]);
  const paramAyarla = (ad: string, deger: string | null) => {
    const yeni = new URLSearchParams(params);
    if (deger) yeni.set(ad, deger);
    else yeni.delete(ad);
    setParams(yeni, { replace: true });
  };
  const filtreSayisi = [ac, bat, dc, cekis, menzil, kasa].filter(Boolean).length + (yalnizKaynakli ? 1 : 0) + (yalnizFotografli ? 1 : 0);
  const filtreVar = filtreSayisi > 0 || sira !== 'marka' || marka !== 'tumu' || !!arama;
  // Odak planı adım 106: liste + ayrıntı denemesi yalnızca ?gorunum=liste ile (geniş ekran); filtre temizlenince de korunur
  const listeDuzeni = params.get('gorunum') === 'liste';
  const temizle = () => {
    setArama('');
    setParams(listeDuzeni ? new URLSearchParams({ gorunum: 'liste' }) : new URLSearchParams(), { replace: true });
  };

  // Süzgeç, arama ya da sıralama yokken tüm model kartları (MODELLER.length) yerine marka kartları (site sahibinin onayı, 22 Aralık 2026)
  const markaGorunumu = !filtreVar && !listeDuzeni;
  // Marka dışındaki filtrelerden geçen modeller (marka düğmelerindeki sayılar bunlardan)
  const filtreli = useMemo(() => {
    const q = normalize(arama.trim());
    return MODELLER.map((v) => ({ v, detay: detayBul(v.marka, v.ad), markaAd: MARKALAR.find((b) => b.slug === v.marka)?.ad ?? v.marka }))
      .filter(({ v, detay, markaAd }) => {
        if (q && !normalize(`${markaAd} ${v.ad}`).includes(q)) return false;
        if (yalnizKaynakli && !(detay && teknikBilgiVar(detay))) return false;
        if (yalnizFotografli && !(detay && fotografiVar('araclar', detay.slug))) return false;
        if (ac && !aracAcSinifindaMi(detay, ac)) return false;
        if (bat && !bataryaSinifinda(detay, bat)) return false;
        if (dc && !dcSinifinda(detay, dc)) return false;
        if (cekis && detay?.cekis !== cekis) return false;
        if (menzil && !menzilSinifinda(detay, menzil)) return false;
        if (kasa && detay?.kasa !== kasa) return false;
        return true;
      });
  }, [arama, yalnizKaynakli, yalnizFotografli, ac, bat, dc, cekis, menzil, kasa]);

  const sayilar = useMemo(() => {
    const m: Record<string, number> = {};
    for (const { v } of filtreli) m[v.marka] = (m[v.marka] ?? 0) + 1;
    return m;
  }, [filtreli]);

  // Marka dışında bir süzgeç ya da arama varsa sonuçsuz marka düğmeleri gösterilmez (odak planı adım 41).
  const markaSuzuluyor = filtreli.length < MODELLER.length;
  const gizliMarkaSayisi = MARKALAR.filter((b) => b.slug !== marka && !sayilar[b.slug]).length;

  const secili = useMemo(() => filtreli.filter(({ v }) => marka === 'tumu' || v.marka === marka), [filtreli, marka]);

  const gruplar = useMemo(
    () =>
      MARKALAR.map((b) => ({ marka: b, modeller: secili.filter(({ v }) => v.marka === b.slug).map(({ v }) => v) })).filter(
        (g) => g.modeller.length > 0,
      ),
    [secili],
  );

  // Değere göre sıralama (DC / batarya / AC): yüksekten düşüğe; değeri kaynakta olmayanlar sonda (kendi sıralarıyla)
  const degerSirali = useMemo(() => {
    if (sira === 'marka') return [];
    const f = siraDegeri[sira];
    return secili.map((x, i) => ({ ...x, i })).sort((p, q) => f(q.detay) - f(p.detay) || p.i - q.i);
  }, [secili, sira]);

  const hizliSecimler: { ad: string; param: string; deger: string; aktif: boolean }[] = [
    { ad: a.hizli.b80, param: 'bat', deger: 'b80', aktif: bat === 'b80' },
    { ad: a.hizli.dc150, param: 'dc', deger: 'd150', aktif: dc === 'd150' },
    { ad: a.hizli.k22, param: 'ac', deger: 'k22', aktif: ac === 'k22' },
    { ad: a.hizli.dortCeker, param: 'cekis', deger: 'dortCeker', aktif: cekis === 'dortCeker' },
  ];
  const grupSinifi = (aktif: boolean) =>
    `px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
      aktif ? 'bg-green-500 text-black' : 'bg-gray-900 border border-gray-800 text-gray-300 hover:border-green-500/50'
    }`;
  const secenekGrubu = <T extends string>(
    id: string,
    baslik: string,
    liste: readonly T[],
    deger: T | null,
    ad: (s: T | 'tumu') => string,
    param: string,
  ) => (
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-500" id={id}>
        {baslik}
      </p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby={id}>
        {([null, ...liste] as (T | null)[]).map((s) => (
          <button key={s ?? 'tumu'} onClick={() => paramAyarla(param, s)} aria-pressed={deger === s} className={grupSinifi(deger === s)}>
            {ad(s ?? 'tumu')}
          </button>
        ))}
      </div>
    </div>
  );

  const toplam = secili.length;

  // Liste + ayrıntı denemesi için düz liste (sayfadaki sırayla: marka grupları ya da değere göre)
  const listeOgeleri: ListeOgesi[] = !listeDuzeni
    ? []
    : (sira !== 'marka'
        ? degerSirali
        : gruplar.flatMap((g) => g.modeller.map((v) => ({ v, detay: detayBul(v.marka, v.ad), markaAd: g.marka.ad })))
      ).map(({ v, detay, markaAd }) => {
        const ozet = [
          detay?.bataryaKwh ? `${sayiBicimle(detay.bataryaKwh, dil)} kWh` : null,
          detay?.acKw?.length ? `AC ${detay.acKw.map((k) => sayiBicimle(k, dil)).join(' / ')} kW` : null,
          detay?.dcKw ? `DC ${sayiBicimle(detay.dcKw, dil)} kW` : null,
        ].filter(Boolean);
        const foto = detay ? fotograflar('araclar', detay.slug, `${markaAd} ${detay.gorunenModel ?? v.ad}`)[0] : undefined;
        return {
          anahtar: `${v.marka}-${v.ad}`,
          ust: markaAd,
          baslik: detay?.gorunenModel ?? v.ad,
          alt: ozet.length ? ozet.join(' · ') : undefined,
          resim: foto ? (foto.kucuk ?? foto.src) : undefined,
        };
      });
  const listeAyrinti = (anahtar: string) => {
    const v = MODELLER.find((m) => `${m.marka}-${m.ad}` === anahtar);
    if (!v) return null;
    const markaAd = MARKALAR.find((b) => b.slug === v.marka)?.ad ?? v.marka;
    return <AracKarti markaAd={markaAd} model={v.ad} detay={detayBul(v.marka, v.ad)} sira={0} />;
  };

  return (
    <div className="bg-black min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-green-500 text-sm font-semibold tracking-widest uppercase">{a.ust}</span>
          <h1 className="text-4xl sm:text-5xl font-black text-white mt-2">{a.baslik}</h1>
          <p className="mt-4 text-gray-400 max-w-2xl">{a.aciklama}</p>
          <Link
            to="/araclar/sarj-tablosu"
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-2 text-sm font-semibold text-green-400 hover:bg-green-500/20"
          >
            <Clock className="h-4 w-4" /> {t.sarjTablosu.tabloyaGit}
          </Link>

          <div className="mt-8 relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="search"
              value={arama}
              onChange={(e) => setArama(e.target.value)}
              placeholder={a.aramaYer}
              aria-label={a.aramaYer}
              className="w-full bg-gray-900 border border-gray-800 text-white placeholder-gray-500 rounded-xl pl-11 pr-10 py-3 text-sm focus:outline-none focus:border-green-500/60 [&::-webkit-search-cancel-button]:appearance-none"
            />
            {arama && (
              <button
                onClick={() => setArama('')}
                aria-label={a.aramaTemizle}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div ref={markaSatiri} className="mt-5 flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
            {[{ slug: 'tumu', ad: a.tumu, renk: '#22c55e' }, ...MARKALAR].map((b) => {
              const aktif = marka === b.slug;
              const sayi = b.slug === 'tumu' ? filtreli.length : (sayilar[b.slug] ?? 0);
              const bos = !aktif && b.slug !== 'tumu' && sayi === 0;
              // Süzgeç / arama açıkken sonuçsuz markalar gizlenir (mobilde uzun yatay satırı kısaltır); sayısı aşağıda yazar.
              if (bos && markaSuzuluyor) return null;
              // Marka rengi yalnızca vurgu: sol şerit, nokta, seçiliyken çerçeve ve hafif zemin (logo kullanılmaz)
              return (
                <button
                  key={b.slug}
                  onClick={() => paramAyarla('marka', b.slug === 'tumu' ? null : b.slug)}
                  disabled={bos}
                  aria-pressed={aktif}
                  style={{ '--m': b.renk } as CSSProperties}
                  className={`group relative shrink-0 inline-flex items-center gap-2 overflow-hidden rounded-xl border py-2 pl-4 pr-3 text-sm font-bold tracking-wide transition-all ${
                    aktif
                      ? 'border-[var(--m)] bg-[color-mix(in_srgb,var(--m)_18%,rgb(var(--z-gray-950)))] text-white shadow-[0_0_0_1px_var(--m)]'
                      : bos
                        ? 'border-gray-900 bg-gray-950 text-gray-600 cursor-not-allowed'
                        : 'border-gray-800 bg-gradient-to-b from-gray-900 to-gray-950 text-gray-200 hover:border-[color-mix(in_srgb,var(--m)_60%,transparent)] hover:text-white'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-1 ${bos ? 'bg-gray-800' : 'bg-[var(--m)]'}`}
                  />
                  <span>{b.ad}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                      aktif ? 'bg-[var(--m)] text-black' : 'bg-gray-800/80 text-gray-400'
                    }`}
                  >
                    {sayi}
                  </span>
                </button>
              );
            })}
            {markaSuzuluyor && gizliMarkaSayisi > 0 && (
              <span className="shrink-0 self-center px-1 text-xs text-gray-500">
                {bicim(a.gizliMarka, { n: gizliMarkaSayisi })}
              </span>
            )}
          </div>

          {/* Hızlı seçim: tek dokunuşla sık kullanılan filtreler */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-gray-500">{a.hizliSecim}</span>
            {hizliSecimler.map((h) => (
              <button
                key={h.param}
                onClick={() => paramAyarla(h.param, h.aktif ? null : h.deger)}
                aria-pressed={h.aktif}
                className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  h.aktif ? 'border-green-500 bg-green-500 text-black' : 'border-green-500/30 bg-green-500/5 text-green-400 hover:border-green-500/60'
                }`}
              >
                {h.ad}
              </button>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-gray-800 bg-gray-950 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setPanelAcik((x) => !x)}
                aria-expanded={panelAcik}
                aria-controls="arac-filtreleri"
                className="inline-flex items-center gap-2 text-sm font-bold text-white lg:pointer-events-none"
              >
                <SlidersHorizontal className="h-4 w-4 text-green-400" aria-hidden="true" />
                {a.filtreler}
                {filtreSayisi > 0 && (
                  <span className="rounded-full bg-green-500 px-2 text-xs font-bold text-black">{filtreSayisi}</span>
                )}
              </button>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <label className="inline-flex max-w-full min-w-0 items-center gap-2 text-sm text-gray-300">
                  <span className="shrink-0">{a.sirala}</span>
                  <select
                    value={sira}
                    onChange={(e) => paramAyarla('sira', e.target.value === 'marka' ? null : e.target.value)}
                    className="min-w-0 max-w-full rounded-lg border border-gray-800 bg-gray-900 px-3 py-1.5 text-sm text-white focus:border-green-500/60 focus:outline-none"
                  >
                    <option value="marka">{a.siralar.marka}</option>
                    <option value="dc">{a.siralar.dc}</option>
                    <option value="batarya">{a.siraBatarya}</option>
                    <option value="ac">{a.siraAc}</option>
                    {MENZILLI_VAR && <option value="menzil">{a.siraMenzil}</option>}
                  </select>
                </label>
                {filtreVar && (
                  <button onClick={temizle} className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-white">
                    <X className="h-4 w-4" /> {a.filtreTemizle}
                  </button>
                )}
              </div>
            </div>

            <div id="arac-filtreleri" className={`${panelAcik ? 'grid' : 'hidden'} mt-5 gap-5 lg:grid lg:grid-cols-2 xl:grid-cols-4`}>
              {secenekGrubu('ac-filtre-baslik', a.acFiltre, AC_SINIFLARI, ac, (s) => a.acSecenekler[s], 'ac')}
              {secenekGrubu('bat-filtre-baslik', a.bataryaFiltre, BATARYA_SINIFLARI, bat, (s) => a.bataryaSecenekler[s], 'bat')}
              {secenekGrubu('dc-filtre-baslik', a.dcFiltre, DC_SINIFLARI, dc, (s) => a.dcSecenekler[s], 'dc')}
              {secenekGrubu('cekis-filtre-baslik', a.cekisFiltre, CEKISLER, cekis, (s) => a.cekisSecenekler[s], 'cekis')}
              {MENZILLI_VAR &&
                secenekGrubu('menzil-filtre-baslik', a.menzilFiltre, MENZIL_SINIFLARI, menzil, (s) => a.menzilSecenekler[s], 'menzil')}
              {KASALAR.length > 0 &&
                secenekGrubu('kasa-filtre-baslik', a.kasaFiltre, KASALAR, kasa, (s) => (s === 'tumu' ? a.tumu : a.kasalar[s]), 'kasa')}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 lg:col-span-2 xl:col-span-4">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-300">
                  <input
                    type="checkbox"
                    checked={yalnizKaynakli}
                    onChange={(e) => paramAyarla('kaynakli', e.target.checked ? '1' : null)}
                    className="h-4 w-4 accent-green-500"
                  />
                  {a.yalnizKaynakli}
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-300">
                  <input
                    type="checkbox"
                    checked={yalnizFotografli}
                    onChange={(e) => paramAyarla('foto', e.target.checked ? '1' : null)}
                    className="h-4 w-4 accent-green-500"
                  />
                  {a.yalnizFotografli}
                </label>
              </div>
              {ac && <p className="text-xs text-gray-500 lg:col-span-2 xl:col-span-4">{a.acIpucu}</p>}
              {MENZILLI_VAR && <p className="text-xs text-gray-500 lg:col-span-2 xl:col-span-4">{a.menzilNotu}</p>}
              <p className="text-xs text-gray-500 lg:col-span-2 xl:col-span-4">{a.filtreKaynakNotu}</p>
            </div>
          </div>

          {marka !== 'tumu' && (
            <Link to="/araclar" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-green-400 hover:text-green-300">
              <ArrowLeft className="h-4 w-4" /> {a.tumMarkalar}
            </Link>
          )}
          <p className="mt-6 text-sm text-gray-500">
            {bicim(a.modelSayisi, { n: toplam })} · {bicim(a.kaynakliSayi, { n: KAYNAKLI_SAYI })} ·{' '}
            {bicim(a.fotografliSayi, { n: FOTOGRAFLI_SAYI })}
          </p>
          <p className="mt-2 text-xs text-gray-500 max-w-3xl">{a.temsiliNot}</p>

          {listeDuzeni && toplam > 0 && (
            <div className="hidden min-[840px]:block">
              <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                {t.listeAyrinti.deneme}
                <button type="button" onClick={() => paramAyarla('gorunum', null)} className="text-green-400 hover:underline">
                  {t.listeAyrinti.kartlaraDon}
                </button>
              </p>
              <div className="mt-4">
                <ListeAyrinti ogeler={listeOgeleri} ayrinti={listeAyrinti} />
              </div>
            </div>
          )}
          <div className={listeDuzeni ? 'min-[840px]:hidden' : undefined}>
          {toplam === 0 ? (
            <div className="mt-10 text-center text-gray-400">{a.bos}</div>
          ) : markaGorunumu ? (
            <MarkaKartlari />
          ) : sira !== 'marka' ? (
            <>
              <p className="mt-2 text-xs text-gray-500">{sira === 'dc' ? a.dcSonNot : a.siraSonNot}</p>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {degerSirali.map(({ v, detay, markaAd }, i) => (
                  <AracKarti key={`${v.marka}-${v.ad}`} markaAd={markaAd} model={v.ad} detay={detay} sira={i} />
                ))}
              </div>
            </>
          ) : (
            <div className="mt-4 space-y-10">
              {gruplar.map((g) => (
                <section key={g.marka.slug}>
                  <h2 className="text-xl font-bold text-white mb-4">{g.marka.ad}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {g.modeller.map((v, i) => (
                      <AracKarti key={`${v.marka}-${v.ad}`} markaAd={g.marka.ad} model={v.ad} detay={detayBul(v.marka, v.ad)} sira={i} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
          </div>

          <div className="mt-16 flex flex-col sm:flex-row items-start sm:items-center gap-4 p-6 rounded-2xl border border-green-500/20 bg-green-500/5">
            <p className="text-gray-300 flex-1">{a.haritaCta}</p>
            <Link
              to="/sarj-haritasi"
              className="inline-flex items-center gap-2 px-5 py-3 bg-green-500 hover:bg-green-400 text-black font-bold rounded-xl"
            >
              <MapPin className="w-4 h-4" /> {a.haritaDugme}
            </Link>
          </div>
          <div className="mt-4">
            <InstallCta variant="compact" />
          </div>
          <IlgiliRehberler
            className="mt-4"
            sluglar={['dogru-sarj-unitesi-secimi', 'evde-sarj-unitesi-wallbox-kurulumu', 'apartman-ve-sitelerde-sarj-unitesi']}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}

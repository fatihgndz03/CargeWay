import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from '../components/DilLink';
import { ArrowRight, BookOpen, CheckCircle2, Info, Search, SlidersHorizontal, Sun, X } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import InstallCta from '../components/InstallCta';
import UrunKarti from '../components/magaza/UrunKarti';
import ListeAyrinti from '../components/ListeAyrinti';
import { fotograflar } from '../data/fotograflar';
import { useSeo } from '../lib/seo';
import { bicim, useDil, useT } from '../i18n';
import { sayiBicimle } from '../i18n/bicim';
import { normalize } from '../lib/aramaDizini';
import { MAGAZA_SATIS_ACIK, MAGAZA_URUNLERI, type MagazaKategori } from '../data/magaza';
import { KATEGORILER } from '../data/urunler';

/**
 * Mağaza (kullanıcı kararı, 9 Aralık 2026): markalı ürünler, üretici teknik bilgileriyle; fiyatsız.
 * Online satış (sepet / ödeme) MAGAZA_SATIS_ACIK ile açılır; o zamana kadar "Fiyat iste".
 * Altta Türkçe seçim kriterleri (src/data/urunler.ts — yalnızca TR içerik).
 */
export default function ProductsPage() {
  const t = useT();
  const dil = useDil();
  const m = t.magaza;
  useSeo(m.seoBaslik, m.seoAciklama);
  // Filtreler adreste (site sahibinin isteği, 28 Aralık 2026): ?kat=wallbox&marka=go-e&guc=22&faz=uc&bag=soketli&q=…
  const [params, setParams] = useSearchParams();
  const paramAyarla = (ad: string, deger: string | null) => {
    const yeni = new URLSearchParams(params);
    if (deger) yeni.set(ad, deger);
    else yeni.delete(ad);
    setParams(yeni, { replace: true });
  };
  const katParam = params.get('kat');
  const secili: MagazaKategori | 'tumu' | 'gunes' =
    katParam === 'gunes' || MAGAZA_URUNLERI.some((u) => u.kategori === katParam) ? (katParam as MagazaKategori | 'gunes') : 'tumu';
  const markalar = useMemo(() => [...new Set(MAGAZA_URUNLERI.map((u) => u.marka))].sort((x, y) => x.localeCompare(y, 'tr')), []);
  const markaParam = params.get('marka');
  const marka = markaParam && markalar.includes(markaParam) ? markaParam : null;
  const GUCLER = [7.4, 11, 22];
  const guc = GUCLER.find((g) => String(g) === params.get('guc')) ?? null;
  const faz = params.get('faz') === 'tek' || params.get('faz') === 'uc' ? (params.get('faz') as 'tek' | 'uc') : null;
  const bag = params.get('bag') === 'soketli' || params.get('bag') === 'kablolu' ? (params.get('bag') as 'soketli' | 'kablolu') : null;
  const q = params.get('q') ?? '';
  const filtreSayisi = [marka, guc, faz, bag].filter((x) => x !== null).length;
  const urunler = MAGAZA_URUNLERI.filter((u) => {
    if (secili !== 'tumu' && !(secili === 'gunes' ? Boolean(u.gunes) : u.kategori === secili)) return false;
    if (marka && u.marka !== marka) return false;
    // Filtreler yalnızca üreticinin kaynağındaki değerlerle (değeri olmayan ürün o filtrede görünmez)
    if (guc !== null && !u.gucKw?.includes(guc)) return false;
    if (faz && !(u.faz === '1/3' || u.faz === (faz === 'tek' ? '1' : '3'))) return false;
    if (bag && !(u.baglanti === 'ikisi' || u.baglanti === bag)) return false;
    if (q.trim()) {
      const metin = normalize(`${u.marka} ${u.model} ${m.kategoriler[u.kategori]}`);
      if (!normalize(q).split(/\s+/).filter(Boolean).every((w) => metin.includes(w))) return false;
    }
    return true;
  });
  // Odak planı adım 106: liste + ayrıntı denemesi yalnızca ?gorunum=liste ile (geniş ekran); filtre temizlenince de korunur
  const listeDuzeni = params.get('gorunum') === 'liste';
  const temizle = () =>
    setParams(listeDuzeni ? new URLSearchParams({ gorunum: 'liste' }) : new URLSearchParams(), { replace: true });
  const listeOgeleri = !listeDuzeni
    ? []
    : urunler.map((u) => {
        const foto = fotograflar('urunler', u.slug, `${u.marka} ${u.model}`)[0];
        return {
          anahtar: u.slug,
          ust: `${u.marka} · ${m.kategoriler[u.kategori]}`,
          baslik: u.model,
          alt: u.gucKw?.length ? `${u.gucKw.map((g) => sayiBicimle(g, dil)).join(' / ')} kW` : undefined,
          resim: foto ? (foto.kucuk ?? foto.src) : undefined,
          resimKapsa: true,
        };
      });
  const listeAyrinti = (slug: string) => {
    const u = MAGAZA_URUNLERI.find((x) => x.slug === slug);
    return u ? <UrunKarti urun={u} /> : null;
  };
  const cip = (aktif: boolean) =>
    `px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
      aktif ? 'bg-green-500 text-black' : 'bg-gray-900 border border-gray-800 text-gray-300 hover:border-green-500/50'
    }`;
  const sekmeler: { slug: MagazaKategori | 'tumu' | 'gunes'; ad: string }[] = [
    { slug: 'tumu', ad: m.tumu },
    { slug: 'wallbox', ad: m.kategoriler.wallbox },
    { slug: 'gunes', ad: m.gunesSekme },
    { slug: 'inverter', ad: m.kategoriler.inverter },
    { slug: 'tasinabilir', ad: m.kategoriler.tasinabilir },
    { slug: 'kablo', ad: m.kategoriler.kablo },
    { slug: 'adaptor', ad: m.kategoriler.adaptor },
    { slug: 'aksesuar', ad: m.kategoriler.aksesuar },
  ];

  return (
    <div className="bg-black min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-green-500 text-sm font-semibold tracking-widest uppercase">{m.ust}</span>
          <h1 className="text-4xl sm:text-5xl font-black text-white mt-2">{m.baslik}</h1>
          <p className="mt-4 text-gray-400 max-w-2xl">{m.aciklama}</p>

          {!MAGAZA_SATIS_ACIK && (
            <p className="mt-6 flex gap-2 rounded-xl border border-green-500/25 bg-green-500/5 px-4 py-3 text-sm text-green-100/90 max-w-3xl">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-green-400" />
              {m.satisKapali}
            </p>
          )}

          <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label={m.ust}>
            {sekmeler.map((k) => (
              <button
                key={k.slug}
                type="button"
                role="tab"
                aria-selected={secili === k.slug}
                onClick={() => paramAyarla('kat', k.slug === 'tumu' ? null : k.slug)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                  secili === k.slug
                    ? 'bg-green-500 text-black border-green-500'
                    : 'border-gray-700 text-gray-300 hover:border-green-500/50'
                }`}
              >
                {k.ad}
              </button>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-gray-800 bg-gray-950 p-4 sm:p-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
                <SlidersHorizontal className="h-4 w-4 text-green-400" aria-hidden="true" />
                {m.filtreler}
                {filtreSayisi > 0 && <span className="rounded-full bg-green-500 px-2 text-xs font-bold text-black">{filtreSayisi}</span>}
              </span>
              <div className="relative w-full min-w-0 sm:w-auto sm:flex-1 sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden="true" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => paramAyarla('q', e.target.value || null)}
                  placeholder={m.aramaYer}
                  aria-label={m.aramaYer}
                  className="w-full rounded-lg border border-gray-800 bg-gray-900 py-2 pl-9 pr-3 text-sm text-white placeholder-gray-500 focus:border-green-500/60 focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
                />
              </div>
              <label className="inline-flex min-w-0 items-center gap-2 text-sm text-gray-300">
                <span className="shrink-0">{m.marka}</span>
                <select
                  value={marka ?? ''}
                  onChange={(e) => paramAyarla('marka', e.target.value || null)}
                  className="min-w-0 max-w-full rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white focus:border-green-500/60 focus:outline-none"
                >
                  <option value="">{m.tumMarkalar}</option>
                  {markalar.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
              {(filtreSayisi > 0 || q || secili !== 'tumu') && (
                <button onClick={temizle} className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-white">
                  <X className="h-4 w-4" aria-hidden="true" /> {m.filtreTemizle}
                </button>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500" id="guc-filtre">{m.gucFiltre}</p>
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="guc-filtre">
                  <button onClick={() => paramAyarla('guc', null)} aria-pressed={guc === null} className={cip(guc === null)}>{m.tumu}</button>
                  {GUCLER.map((g) => (
                    <button key={g} onClick={() => paramAyarla('guc', String(g))} aria-pressed={guc === g} className={cip(guc === g)}>
                      {sayiBicimle(g, dil)} kW
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500" id="faz-filtre">{m.fazFiltre}</p>
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="faz-filtre">
                  <button onClick={() => paramAyarla('faz', null)} aria-pressed={faz === null} className={cip(faz === null)}>{m.tumu}</button>
                  {(['tek', 'uc'] as const).map((f) => (
                    <button key={f} onClick={() => paramAyarla('faz', f)} aria-pressed={faz === f} className={cip(faz === f)}>
                      {m.fazSecenekler[f]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500" id="bag-filtre">{m.baglantiFiltre}</p>
                <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="bag-filtre">
                  <button onClick={() => paramAyarla('bag', null)} aria-pressed={bag === null} className={cip(bag === null)}>{m.tumu}</button>
                  {(['soketli', 'kablolu'] as const).map((b) => (
                    <button key={b} onClick={() => paramAyarla('bag', b)} aria-pressed={bag === b} className={cip(bag === b)}>
                      {m.baglantiSecenekler[b]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <p className="mt-4 text-xs text-gray-500">{m.filtreKaynakNotu}</p>
          </div>

          {(secili === 'gunes' || secili === 'inverter') && (
            <p className="mt-5 flex gap-2 text-sm text-gray-400 max-w-3xl">
              <Sun className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              <span>
                {secili === 'inverter' ? m.inverterNotu : t.gunes.unitelerAciklama}{' '}
                <Link to="/gunes-enerjisi" className="text-green-400 underline underline-offset-2 hover:text-green-300">
                  {m.gesSayfasi}
                </Link>
                {/* Odak planı adım 19: güneş sayfasındaki ilgili bölüme doğrudan bağlantı */}
                {' · '}
                <Link
                  to={secili === 'inverter' ? '/gunes-enerjisi#hibrit-inverterler' : '/gunes-enerjisi#gunes-uniteler'}
                  className="inline-flex items-center gap-1 text-green-400 hover:underline"
                >
                  {secili === 'inverter' ? t.gunes.inverterBaslik : t.gunes.gerekTablo.baslik}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </span>
            </p>
          )}
          <h2 className="sr-only">{m.urunListesi}</h2>
          <p className="mt-6 text-sm text-gray-500" aria-live="polite">{bicim(m.urunSayisi, { n: urunler.length })}</p>
          {urunler.length === 0 && <p className="mt-6 text-center text-gray-400">{m.bos}</p>}
          {listeDuzeni && urunler.length > 0 && (
            <div className="hidden min-[840px]:block">
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                {t.listeAyrinti.deneme}
                <button type="button" onClick={() => paramAyarla('gorunum', null)} className="text-green-400 hover:underline">
                  {t.listeAyrinti.kartlaraDon}
                </button>
              </p>
              <div className="mt-3">
                <ListeAyrinti ogeler={listeOgeleri} ayrinti={listeAyrinti} />
              </div>
            </div>
          )}
          <div
            className={`mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${listeDuzeni ? 'min-[840px]:hidden' : ''}`}
          >
            {urunler.map((u) => (
              <UrunKarti key={u.slug} urun={u} />
            ))}
          </div>
          <p className="mt-4 text-xs text-gray-500 max-w-3xl">
            {m.kaynakAciklama} {m.gorselNotu}
          </p>

          {/* Seçim kriterleri: Türkçe içerik (rehberlerle bağlantılı) */}
          {dil === 'tr' && (
            <section className="mt-16">
              <h2 className="text-2xl font-bold text-white">{m.rehberBaslik}</h2>
              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                {KATEGORILER.filter((k) => k.slug !== 'adaptor').map((k) => (
                  <div key={k.slug} className="rounded-2xl border border-gray-800 bg-gray-900/60 p-5">
                    <h3 className="font-semibold text-white">{k.ad}</h3>
                    <ul className="mt-3 space-y-2 text-sm text-gray-300">
                      {k.kriterler.map((x) => (
                        <li key={x} className="flex gap-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-green-400" /> {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <Link
                to="/rehber/dogru-sarj-unitesi-secimi"
                className="mt-4 inline-flex items-center gap-1.5 text-sm text-green-400 hover:underline"
              >
                <BookOpen className="w-4 h-4" /> {m.rehberLink}
              </Link>
            </section>
          )}
        </div>
        <InstallCta />
      </main>
      <Footer />
    </div>
  );
}

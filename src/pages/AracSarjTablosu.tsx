import { useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Clock, Info, Search, X } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { Link } from '../components/DilLink';
import { useSeo } from '../lib/seo';
import { useHashKaydir } from '../lib/useHashKaydir';
import { bicim, useDil, useT } from '../i18n';
import { sayiBicimle } from '../i18n/bicim';
import { ARAC_DETAYLARI, aracAdi, markaAdi } from '../data/aracDetaylari';
import { MAGAZA_URUNLERI } from '../data/magaza';
import { fotograflar } from '../data/fotograflar';
import { aracAcMaks, aracaUygunUniteler, evSarjSureleri, sureParcalari, SURE_UNITELERI, yeterliUnite } from '../lib/uyum';

type Sira = 'ad' | 'ac' | 'sure';

// Araçlar sayfasıyla aynı: "ioniq" / "İONİQ" gibi yazımlar eşleşsin diye ı/i farkı yok sayılır.
const normalize = (x: string) => x.toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/\u0307/g, '');

/**
 * /araclar/sarj-tablosu — araç ↔ şarj ünitesi tablosu (odak planı adım 7, 11 Aralık 2026).
 * Yalnızca batarya ve AC gücü üretici kaynağında olan araçlar; hesap araç sayfasındakiyle aynı (src/lib/uyum.ts → evSarjSureleri).
 */
export default function AracSarjTablosu() {
  const t = useT();
  const dil = useDil();
  const s = t.sarjTablosu;
  const d = t.aracDetay;
  useSeo(s.seoBaslik, s.seoAciklama);
  const [sira, setSira] = useState<Sira>('ad');
  // Odak planı adım 27: araç sayfasından #arac-<slug> ile gelindiğinde o aracın satırı vurgulanır ve ekranın üçte birine kayar
  const { hash } = useLocation();
  const secili = decodeURIComponent(hash.slice(1));
  useHashKaydir();
  // Odak planı adım 20: ada göre arama ve marka süzgeci (mobilde uzun listeyi kısaltır)
  const [arama, setArama] = useState('');
  // Odak planı adım 22: marka adreste tutulur (paylaşılabilir bağlantı, ör. /araclar/sarj-tablosu?marka=byd; araç sayfası bu adresle açar)
  const [params, setParams] = useSearchParams();
  const markaParam = params.get('marka');

  const sayi = (n: number) => sayiBicimle(n, dil);
  const sureMetni = (saat: number) => {
    const { sa, dk } = sureParcalari(saat);
    if (sa === 0) return bicim(d.sureDk, { d: dk });
    if (dk === 0) return bicim(d.sureSaat, { s: sa });
    return bicim(d.sureSaatDk, { s: sa, d: dk });
  };

  const satirlar = useMemo(() => {
    const liste = ARAC_DETAYLARI.flatMap((a) => {
      const sureler = evSarjSureleri(a);
      if (!sureler) return [];
      return [{ a, ad: aracAdi(a), ac: aracAcMaks(a)!, sureler, yeterli: yeterliUnite(a)!, uniteSayisi: aracaUygunUniteler(MAGAZA_URUNLERI, a).length }];
    });
    const sure11 = (x: (typeof liste)[number]) => x.sureler.find((r) => r.uniteKw === 11)?.saat ?? Infinity;
    return liste.sort((p, q) =>
      sira === 'ac' ? q.ac - p.ac || p.ad.localeCompare(q.ad, 'tr') : sira === 'sure' ? sure11(p) - sure11(q) || p.ad.localeCompare(q.ad, 'tr') : p.ad.localeCompare(q.ad, 'tr'),
    );
  }, [sira]);

  const markalar = useMemo(() => {
    const sayac = new Map<string, number>();
    for (const { a } of satirlar) sayac.set(a.marka, (sayac.get(a.marka) ?? 0) + 1);
    return [...sayac.entries()]
      .map(([slug, n]) => ({ slug, ad: markaAdi(slug), n }))
      .sort((p, q) => p.ad.localeCompare(q.ad, 'tr'));
  }, [satirlar]);
  const marka = markaParam && markalar.some((b) => b.slug === markaParam) ? markaParam : 'tumu';
  // Odak planı adım 29 (15 Aralık 2026, doğrulandı): setParams adresi yalnızca ?marka ile değiştirir, #arac-… parçası düşer →
  // marka değişince vurgu kalkar (seçili araç yeni süzgeçte olsa da olmasa da). Aramada adres değişmez; satır süzülürse vurgu görünmez.
  const setMarka = (deger: string) => {
    const yeni = new URLSearchParams(params);
    if (deger === 'tumu') yeni.delete('marka');
    else yeni.set('marka', deger);
    setParams(yeni, { replace: true });
  };
  const gorunen = useMemo(() => {
    const q = normalize(arama.trim());
    return satirlar.filter(({ a, ad }) => (marka === 'tumu' || a.marka === marka) && (!q || normalize(ad).includes(q)));
  }, [satirlar, arama, marka]);
  const suzgecVar = marka !== 'tumu' || arama.trim() !== '';

  const disarida = ARAC_DETAYLARI.length - satirlar.length;
  const siralar: [Sira, string][] = [
    ['ad', s.siraAd],
    ['ac', s.siraAc],
    ['sure', s.siraSure],
  ];

  return (
    <div className="bg-black min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-28 pb-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/araclar" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-green-400">
            <ArrowLeft className="w-4 h-4" /> {d.geri}
          </Link>
          <span className="mt-6 block text-green-500 text-sm font-semibold tracking-widest uppercase">{s.ust}</span>
          <h1 className="text-4xl sm:text-5xl font-black text-white mt-2 flex items-center gap-3">
            <Clock className="h-9 w-9 text-green-400 shrink-0" /> {s.baslik}
          </h1>
          <p className="mt-4 text-gray-400 max-w-3xl">{s.aciklama}</p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" aria-hidden="true" />
              <input
                type="search"
                value={arama}
                onChange={(e) => setArama(e.target.value)}
                placeholder={s.aramaYer}
                aria-label={s.aramaYer}
                className="w-full bg-gray-900 border border-gray-800 text-white placeholder-gray-500 rounded-xl pl-10 pr-9 py-2.5 text-sm focus:outline-none focus:border-green-500/60 [&::-webkit-search-cancel-button]:appearance-none"
              />
              {arama && (
                <button
                  type="button"
                  onClick={() => setArama('')}
                  aria-label={t.araclarSayfa.aramaTemizle}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-500">
              <span className="shrink-0">{s.marka}:</span>
              <select
                value={marka}
                onChange={(e) => setMarka(e.target.value)}
                className="w-full sm:w-auto bg-gray-900 border border-gray-800 text-white rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-green-500/60"
              >
                <option value="tumu">
                  {s.tumMarkalar} ({satirlar.length})
                </option>
                {markalar.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.ad} ({b.n})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label={s.siralama}>
            <span className="text-sm text-gray-500 mr-1">{s.siralama}:</span>
            {siralar.map(([k, ad]) => (
              <button
                key={k}
                onClick={() => setSira(k)}
                aria-pressed={sira === k}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                  sira === k ? 'bg-green-500 text-black' : 'bg-gray-900 border border-gray-800 text-gray-300 hover:border-green-500/50'
                }`}
              >
                {ad}
              </button>
            ))}
          </div>

          {suzgecVar && (
            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-400" aria-live="polite">
              {bicim(s.gosterilen, { n: gorunen.length, t: satirlar.length })}
              <button
                type="button"
                onClick={() => {
                  setArama('');
                  setMarka('tumu');
                }}
                className="text-green-400 hover:underline"
              >
                {t.araclarSayfa.filtreTemizle}
              </button>
            </p>
          )}

          {gorunen.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-gray-800 bg-gray-950 px-5 py-8 text-center text-gray-400">{s.sonucYok}</p>
          ) : (
          <div className="mt-5 overflow-x-auto rounded-2xl border border-gray-800 bg-gray-950">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-left text-xs uppercase tracking-wider text-gray-500">
                  <th scope="col" className="sticky left-0 z-10 bg-gray-950 px-4 py-3 font-semibold">{s.arac}</th>
                  <th scope="col" className="px-3 py-3 font-semibold">{s.batarya}</th>
                  <th scope="col" className="px-3 py-3 font-semibold">{s.acMaks}</th>
                  {SURE_UNITELERI.map((u) => (
                    <th key={u.kw} scope="col" className="px-3 py-3 font-semibold">
                      {bicim(s.uniteSutun, { kw: `${sayi(u.kw)} kW`, faz: d.fazEtiket[u.faz] })}
                    </th>
                  ))}
                  <th scope="col" className="px-3 py-3 font-semibold">{s.uygunUnite}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {gorunen.map(({ a, ad, ac, sureler, yeterli, uniteSayisi }) => (
                  <tr
                    key={a.slug}
                    id={`arac-${a.slug}`}
                    className={secili === `arac-${a.slug}` ? 'scroll-mt-[35vh] bg-green-950' : 'scroll-mt-[35vh]'}
                    aria-current={secili === `arac-${a.slug}` ? 'true' : undefined}
                  >
                    <th
                      scope="row"
                      className={`sticky left-0 z-10 px-4 py-3 text-left font-semibold text-white min-w-[9rem] sm:min-w-[14rem] ${
                        secili === `arac-${a.slug}` ? 'bg-green-950 shadow-[inset_3px_0_0_#22c55e]' : 'bg-gray-950'
                      }`}
                    >
                      <Link to={`/araclar/${a.slug}`} className="flex items-center gap-3 hover:text-green-400">
                        {/* Fotoğraflı araçlarda küçük fotoğraf (odak planı adım 44); mobilde tablo dar olduğundan gizli. */}
                        {(() => {
                          const foto = fotograflar('araclar', a.slug, ad)[0];
                          return foto ? (
                            <img
                              src={foto.kucuk}
                              alt=""
                              loading="lazy"
                              decoding="async"
                              width={56}
                              height={36}
                              className="hidden sm:block h-9 w-14 shrink-0 rounded object-cover bg-gray-900"
                            />
                          ) : (
                            <span aria-hidden="true" className="hidden sm:block h-9 w-14 shrink-0 rounded bg-gray-900/60" />
                          );
                        })()}
                        <span>{ad}</span>
                      </Link>
                    </th>
                    <td className="px-3 py-3 text-gray-300 whitespace-nowrap">
                      {sayi(a.bataryaKwh!)} kWh{a.bataryaTuru === 'brut' ? '*' : ''}
                    </td>
                    <td className="px-3 py-3 text-gray-300 whitespace-nowrap">
                      {a.acKw!.length > 1 ? `${a.acKw!.map(sayi).join(' / ')} kW` : `${sayi(ac)} kW`}
                    </td>
                    {sureler.map((r) => (
                      <td key={r.uniteKw} className="px-3 py-3 whitespace-nowrap">
                        {r.saat !== undefined && r.aracKw !== undefined ? (
                          <>
                            <span className="font-semibold text-green-400">≈ {sureMetni(r.saat)}</span>
                            <span className="block text-xs text-gray-500">{sayi(r.aracKw)} kW</span>
                          </>
                        ) : (
                          <span className="text-gray-600" title={d.sureBos}>
                            {s.hesapYok}
                          </span>
                        )}
                      </td>
                    ))}
                    <td className="px-3 py-3 whitespace-nowrap">
                      <span className="font-semibold text-white">
                        {sayi(yeterli.kw)} kW <span className="font-normal text-gray-400">({d.fazEtiket[yeterli.faz]})</span>
                      </span>
                      <Link to={`/araclar/${a.slug}#uygun-uniteler`} className="block text-xs text-green-400 hover:underline">
                        {bicim(s.uniteSayisi, { n: uniteSayisi })} →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}

          <div className="mt-5 rounded-2xl border border-gray-800 bg-gray-950 p-5 text-sm text-gray-400">
            <p className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-green-400" /> {s.hesapYokAciklama}
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-6">
              {d.sureVarsayimlar.map((v) => (
                <li key={v}>{v}</li>
              ))}
              <li>{s.paketNotu}</li>
              <li>{s.yeterliNotu}</li>
              {satirlar.some(({ a }) => a.bataryaTuru === 'brut') && <li>* {d.sureBrut}</li>}
            </ul>
            {disarida > 0 && <p className="mt-3">{bicim(s.dahilDegil, { n: disarida })}</p>}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

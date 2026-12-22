import { Link } from './DilLink';
import { ArrowRight, PlugZap, Table2 } from 'lucide-react';
import { MARKALAR, MODELLER } from '../data/araclar';
import { ARAC_DETAYLARI, markaAdi, teknikBilgiVar } from '../data/aracDetaylari';
import { AC_SINIFLARI, aracAcSinifindaMi } from '../lib/uyum';
import { bicim, useDil, useT } from '../i18n';
import { sayiBicimle } from '../i18n/bicim';
import { fotograflar, fotografiVar } from '../data/fotograflar';
import IlgiliRehberler from './IlgiliRehberler';

/**
 * Ana sayfa "Araçlar" bölümü (odak planı adım 3, 10 Aralık 2026). Ana sayfada tembel yüklenir (araç verisi ana paketi büyütmesin).
 * - AC gücüne göre /araclar?ac=… kısayolları (sayılar yalnızca kaynaklı acKw değerlerinden).
 * - AC kısayollarının altında evde şarj tablosuna küçük bağlantı (odak planı adım 30, 16 Aralık 2026; menü değişmez).
 * - Örnek araç sayfaları: batarya, AC ve DC'si kaynakta olan modellerden her markadan biri (veri sırasıyla; "popüler" iddiası yok).
 *   Odak planı adım 42 (18 Aralık 2026): markanın fotoğraflı modeli varsa o seçilir, fotoğraflı markalar öne alınır ve
 *   kartta aracın ilk fotoğrafı (küçük boy) görünür; kaynak araç sayfasındaki galeride yazılı.
 */
const ORNEKLER = (() => {
  const uygun = ARAC_DETAYLARI.filter((a) => a.bataryaKwh && a.acKw?.length && a.dcKw);
  const markalar = [...new Set(uygun.map((a) => a.marka))];
  const secilen = markalar.map(
    (m) => uygun.find((a) => a.marka === m && fotografiVar('araclar', a.slug)) ?? uygun.find((a) => a.marka === m)!,
  );
  const fotolu = (a: (typeof secilen)[number]) => (fotografiVar('araclar', a.slug) ? 0 : 1);
  return [...secilen].sort((a, b) => fotolu(a) - fotolu(b)).slice(0, 6);
})();

export default function Vehicles() {
  const t = useT();
  const dil = useDil();
  const v0 = t.aracBolum;
  const a = t.araclarSayfa;
  const sayi = (n: number) => sayiBicimle(n, dil);

  return (
    <section id="araclar" className="bg-black py-24 border-t border-gray-800 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
          <div>
            <span className="text-green-500 text-sm font-semibold tracking-widest uppercase">{v0.ust}</span>
            <h2 className="text-4xl sm:text-5xl font-black text-white mt-2">
              {v0.baslik1}
              <br />
              {v0.baslik2}
            </h2>
            <p className="mt-4 text-gray-400 max-w-2xl">{bicim(v0.aciklama, { n: ARAC_DETAYLARI.filter(teknikBilgiVar).length })}</p>
          </div>
          <Link to="/araclar" className="inline-flex items-center gap-2 text-green-400 hover:text-green-300 font-semibold shrink-0 group">
            {bicim(v0.tumu, {
              modeller: MODELLER.length,
              markalar: MARKALAR.length,
            })}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">{v0.acBaslik}</h3>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {AC_SINIFLARI.map((s) => {
            const n = ARAC_DETAYLARI.filter((x) => aracAcSinifindaMi(x, s)).length;
            return (
              <Link
                key={s}
                to={`/araclar?ac=${s}&kaynakli=1`}
                className="group flex items-center gap-4 rounded-2xl border border-gray-800 bg-gray-900 p-5 hover:border-green-500/40 transition-colors"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-green-500/20 bg-green-500/10">
                  <PlugZap className="h-6 w-6 text-green-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-lg font-bold text-white group-hover:text-green-400 transition-colors">{a.acSecenekler[s]}</div>
                  <div className="text-xs text-gray-400">{bicim(v0.modelSayisi, { n })}</div>
                </div>
                <ArrowRight className="h-4 w-4 text-gray-600 group-hover:text-green-400 transition-colors" />
              </Link>
            );
          })}
        </div>
        <Link
          to="/araclar/sarj-tablosu"
          className="mt-4 inline-flex items-start gap-2 text-sm font-semibold text-green-400 hover:text-green-300 group"
        >
          <Table2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{v0.tablo}</span>
          <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 group-hover:translate-x-0.5 transition-transform" />
        </Link>

        <h3 className="mt-10 text-sm font-semibold uppercase tracking-wider text-gray-400">{v0.ornekler}</h3>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ORNEKLER.map((x) => {
            const ad = `${markaAdi(x.marka)} ${x.gorunenModel ?? x.model}`;
            const foto = fotograflar('araclar', x.slug, ad)[0];
            return (
              <Link
                key={x.slug}
                to={`/araclar/${x.slug}`}
                className="group flex flex-col rounded-2xl border border-gray-800 bg-gray-950 p-5 hover:border-green-500/40 transition-colors"
              >
                {foto && (
                  <div className="-mx-5 -mt-5 mb-4 overflow-hidden rounded-t-2xl border-b border-gray-800 bg-gray-900">
                    <img
                      src={foto.kucuk ?? foto.src}
                      alt={ad}
                      loading="lazy"
                      className="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                )}
                <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">{markaAdi(x.marka)}</span>
                <span className="text-lg font-bold text-white group-hover:text-green-400 transition-colors">
                  {x.gorunenModel ?? x.model}
                </span>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-gray-900 px-2 py-2">
                    <dt className="text-[11px] text-gray-500">{a.batarya}</dt>
                    <dd className="text-sm font-semibold text-white">{sayi(x.bataryaKwh!)} kWh</dd>
                  </div>
                  <div className="rounded-lg bg-gray-900 px-2 py-2">
                    <dt className="text-[11px] text-gray-500">AC</dt>
                    <dd className="text-sm font-semibold text-white">{x.acKw!.map(sayi).join(' / ')} kW</dd>
                  </div>
                  <div className="rounded-lg bg-gray-900 px-2 py-2">
                    <dt className="text-[11px] text-gray-500">DC</dt>
                    <dd className="text-sm font-semibold text-white">{sayi(x.dcKw!)} kW</dd>
                  </div>
                </dl>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-green-400">
                  {v0.detay} <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            );
          })}
        </div>

        <IlgiliRehberler className="mt-8 lg:max-w-2xl" sluglar={['dogru-sarj-unitesi-secimi']} />
      </div>
    </section>
  );
}

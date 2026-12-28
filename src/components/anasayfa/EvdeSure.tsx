import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { ArrowRight, ChevronDown, Pause, Play } from 'lucide-react';
import { Link } from '../DilLink';
import { bicim, useDil, useT } from '../../i18n';
import { sayiBicimle } from '../../i18n/bicim';
import { MARKALAR } from '../../data/araclar';
import { ARAC_DETAYLARI, aracAdi, aracBul, type AracDetayi } from '../../data/aracDetaylari';
import { fotograflar } from '../../data/fotograflar';
import { aracAcMaks, evSarjSureleri, sureParcalari, yeterliUnite } from '../../lib/uyum';
import { KURULUM_YOLU } from '../InstallCta';

/**
 * Ana sayfanın girişi (site sahibinin isteği, 22 Aralık 2026: ana sayfa daha ilgi çekici).
 * Soru: "Aracınız evde ne kadar sürede dolar?" — cevap seçilen aracın fotoğrafı üzerinde.
 * Süre, araç sayfası ve şarj tablosundaki hesabın aynısı (src/lib/uyum.ts); batarya ya da AC gücü üretici
 * kaynağında olmayan araç listeye girmez. Dolan çubuk hem şarjı hem sıradaki araca geçişi gösterir.
 */
const sureBul = (a: AracDetayi) => {
  const unite = yeterliUnite(a);
  const saat = unite && evSarjSureleri(a)?.find((s) => s.uniteKw === unite.kw)?.saat;
  return unite && saat ? { unite, saat } : undefined;
};
const SECILEBILIR = ARAC_DETAYLARI.filter((a) => sureBul(a) && fotograflar('araclar', a.slug, '').length > 0);
const GRUPLAR = MARKALAR.map((m) => ({ m, araclar: SECILEBILIR.filter((a) => a.marka === m.slug) })).filter((g) => g.araclar.length);
/** Kendiliğinden sırayla gösterilenler ve fotoğrafta aracın durduğu yer */
const ONE: { slug: string; konum: string }[] = [
  { slug: 'togg-t10x-v2', konum: '62% 60%' },
  { slug: 'mercedes-cla-elektrikli', konum: '60% 65%' },
  { slug: 'xpeng-g6', konum: '50% 70%' },
  { slug: 'volvo-ex60', konum: '60% 70%' },
  { slug: 'byd-sealion-7', konum: '55% 55%' },
].filter((o) => SECILEBILIR.some((a) => a.slug === o.slug));

export default function EvdeSure() {
  const t = useT();
  const dil = useDil();
  const h = t.ana;
  const d = t.aracDetay;
  const [slug, setSlug] = useState(ONE[0].slug);
  const [oynuyor, setOynuyor] = useState(true);
  // Yalnızca gösterilen (ve sıradaki) aracın fotoğrafı indirilir
  const [yuklenen, setYuklenen] = useState<string[]>([ONE[0].slug]);
  const sira = ONE.findIndex((o) => o.slug === slug);
  const sonraki = ONE[(sira + 1) % ONE.length].slug;

  useEffect(() => {
    if (!oynuyor) return;
    const z = window.setTimeout(() => setYuklenen((y) => (y.includes(sonraki) ? y : [...y, sonraki])), 2500);
    return () => window.clearTimeout(z);
  }, [sonraki, oynuyor]);

  const goster = (s: string) => {
    setYuklenen((y) => (y.includes(s) ? y : [...y, s]));
    setSlug(s);
  };
  const sec = (s: string) => {
    setOynuyor(false);
    goster(s);
  };

  const arac = aracBul(slug)!;
  const { unite, saat } = useMemo(() => sureBul(arac)!, [arac]);
  const { sa, dk } = sureParcalari(saat);
  const sayi = (n: number) => sayiBicimle(n, dil);
  const kaynak = fotograflar('araclar', slug, '')[0]?.kaynak;
  const bilgi: [string, string][] = [
    [t.araclarSayfa.batarya, `${sayi(arac.bataryaKwh!)} kWh`],
    ['AC', `${arac.acKw!.map(sayi).join(' / ')} kW`],
    ...(arac.dcKw ? ([['DC', `${sayi(arac.dcKw)} kW`]] as [string, string][]) : []),
  ];

  return (
    <section className="tema-koyu relative isolate overflow-hidden bg-black sm:flex sm:min-h-[min(100svh,900px)] sm:flex-col sm:justify-end">
      <div className="absolute inset-x-0 top-0 -z-10 h-[62svh] max-h-[560px] sm:h-full sm:max-h-none" aria-hidden="true">
        {yuklenen.map((s) => {
          const f = fotograflar('araclar', s, '')[0];
          return (
            <picture key={s}>
              <source media="(max-width: 639px)" srcSet={f.kucuk ?? f.src} />
              <img
                src={f.src}
                alt=""
                {...(s === ONE[0].slug ? { fetchpriority: 'high' } : {})}
                style={{ objectPosition: ONE.find((o) => o.slug === s)?.konum ?? '50% 60%' }}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${s === slug ? 'opacity-100' : 'opacity-0'}`}
              />
            </picture>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent sm:via-black/25 sm:to-transparent" />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-black/85 via-black/50 via-45% to-transparent sm:block" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-[34svh] sm:px-6 sm:pb-14 sm:pt-32 lg:px-8">
        <h1 className="max-w-[15ch] text-balance text-4xl font-black leading-[1.05] text-white sm:text-6xl lg:text-7xl">{h.baslik}</h1>

        <div className="mt-6 max-w-xl sm:mt-8">
          <label className="relative block">
            <span className="text-sm font-medium text-gray-200">{h.aracSec}</span>
            <select
              value={slug}
              onChange={(e) => sec(e.target.value)}
              className="mt-2 w-full cursor-pointer appearance-none rounded-xl border border-white/25 bg-black/70 pl-4 pr-12 py-3.5 text-base font-semibold text-white backdrop-blur focus:border-green-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-400"
            >
              {GRUPLAR.map(({ m, araclar }) => (
                <optgroup key={m.slug} label={m.ad}>
                  {araclar.map((a) => (
                    <option key={a.slug} value={a.slug} className="bg-gray-950">
                      {aracAdi(a)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute bottom-4 right-4 h-5 w-5 text-green-400" aria-hidden="true" />
          </label>

          <div aria-live={oynuyor ? 'off' : 'polite'}>
            <p className="mt-6 flex items-baseline gap-x-3 font-baslik font-black leading-none tabular-nums text-green-400">
              {sa > 0 && (
                <span className="text-7xl sm:text-8xl">
                  {sa}
                  <span className="ml-1.5 text-2xl font-bold sm:text-3xl">{h.saat}</span>
                </span>
              )}
              {dk > 0 && (
                <span className="text-7xl sm:text-8xl">
                  {dk}
                  <span className="ml-1.5 text-2xl font-bold sm:text-3xl">{h.dakika}</span>
                </span>
              )}
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
              <div
                key={`${slug}-${oynuyor}`}
                className={`h-full rounded-full bg-green-400 ${oynuyor ? 'sarj-dolum' : 'sarj-dolum-kisa'}`}
                style={{ '--sure': '8s' } as CSSProperties}
                onAnimationEnd={() => oynuyor && goster(sonraki)}
              />
            </div>
            <p className="mt-3 text-sm text-gray-200">
              {bicim(h.sureAciklama, { kw: sayi(unite.kw), faz: d.fazEtiket[unite.faz] })}
              {arac.acKw!.length > 1 && ` ${bicim(h.paket, { kw: sayi(aracAcMaks(arac)!) })}`}
            </p>
            <dl className="mt-4 flex flex-wrap gap-x-7 gap-y-2">
              {bilgi.map(([ad, deger]) => (
                <div key={ad} className="flex items-baseline gap-2">
                  <dt className="text-sm text-gray-300">{ad}</dt>
                  <dd className="font-bold text-white">{deger}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            to={`/araclar/${slug}#uygun-uniteler`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-500 px-6 py-3.5 font-bold text-black transition-colors hover:bg-green-400"
          >
            {h.uygunUnite} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
          <Link
            to={KURULUM_YOLU}
            className="inline-flex items-center justify-center rounded-xl border border-white/40 bg-black/40 px-6 py-3.5 font-bold text-white transition-colors hover:border-white hover:bg-black/60"
          >
            {h.kurulumTeklif}
          </Link>
          <button
            type="button"
            onClick={() => {
              if (!oynuyor && sira < 0) goster(ONE[0].slug);
              setOynuyor(!oynuyor);
            }}
            aria-label={oynuyor ? h.durdur : h.oynat}
            title={oynuyor ? h.durdur : h.oynat}
            className="hidden h-12 w-12 items-center justify-center rounded-xl text-gray-200 hover:bg-white/10 motion-safe:inline-flex max-sm:absolute max-sm:right-3 max-sm:top-20 max-sm:bg-black/50"
          >
            {oynuyor ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </button>
        </div>
        {kaynak && (
          <p className="mt-6 text-xs text-gray-300">
            {h.fotograf}:{' '}
            <a href={kaynak.url} target="_blank" rel="noopener noreferrer" className="underline decoration-white/30 underline-offset-2 hover:text-white">
              {kaynak.ad}
            </a>
          </p>
        )}
      </div>
    </section>
  );
}

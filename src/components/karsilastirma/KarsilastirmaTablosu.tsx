import { useRef, useState, type ReactNode } from 'react';
import { Check, Copy, Plus, X } from 'lucide-react';
import { Link } from '../DilLink';
import { useT } from '../../i18n';
import { KARSILASTIRMA_SINIRI } from '../../lib/karsilastirma';
import { useYatayKaydirma } from '../../lib/tablo';
import SayiBirim from '../tablo/SayiBirim';

export interface KarsilastirmaSutunu {
  slug: string;
  ust: string;
  baslik: string;
  yol: string;
  foto?: string;
  /** Fotoğraf kutuyu doldursun mu (araç fotoğrafları) yoksa beyaz zeminde ortalansın mı (ürün fotoğrafları). */
  kapla?: boolean;
  ek?: ReactNode;
}
export interface KarsilastirmaSatiri {
  ad: string;
  degerler: (ReactNode | undefined)[];
  /** Karşılaştırılabilir değerler (sayı); en iyisi yeşil vurgulanır. */
  sayilar?: (number | undefined)[];
  /** 'max' büyük iyi (batarya, güç), 'min' küçük iyi (şarj süresi). */
  enIyi?: 'max' | 'min';
  /** Farklı mı kontrolü için düz metin (varsayılan: degerler'in metni). */
  metinler?: (string | undefined)[];
}

/**
 * Yan yana karşılaştırma tablosu (28 Aralık 2026). İlk sütun yapışkan; telefonda tablo yatay kayar.
 * Her sütunun başında fotoğraf, ad ve kaldır düğmesi; tabloda boş alan "—".
 * Adım 102 (29 Aralık 2026, IBM Carbon veri tablosu düzeni): geniş ekranda tablo kendi içinde kayar ve başlık satırı
 * sabit kalır; sayısal satırlarda değerler sağa hizalı, eşit genişlikli rakamlar, birim ayrı ve sönük; yatay kaydırılabilir
 * olduğunda kenarda gölge ve telefonda ipucu.
 */
export default function KarsilastirmaTablosu({
  sutunlar,
  satirlar,
  onKaldir,
  eklemeSecenekleri,
  onEkle,
  eklemeEtiketi,
}: {
  sutunlar: KarsilastirmaSutunu[];
  satirlar: KarsilastirmaSatiri[];
  onKaldir: (slug: string) => void;
  eklemeSecenekleri: { slug: string; ad: string; grup?: string }[];
  onEkle: (slug: string) => void;
  eklemeEtiketi: string;
}) {
  const t = useT();
  const k = t.karsilastir;
  const [farklar, setFarklar] = useState(false);
  const [kopyalandi, setKopyalandi] = useState(false);
  const kutu = useRef<HTMLDivElement>(null);
  const kaydirma = useYatayKaydirma(kutu, sutunlar.length);

  const metin = (s: KarsilastirmaSatiri, i: number) =>
    s.metinler ? s.metinler[i] : typeof s.degerler[i] === 'string' || typeof s.degerler[i] === 'number' ? String(s.degerler[i]) : s.degerler[i] ? 'x' : undefined;
  const gorunen = satirlar
    .filter((s) => s.degerler.some((d) => d !== undefined && d !== ''))
    .filter((s) => !farklar || sutunlar.length < 2 || new Set(sutunlar.map((_, i) => metin(s, i) ?? '')).size > 1);
  const enIyiMi = (s: KarsilastirmaSatiri, i: number) => {
    if (!s.enIyi || !s.sayilar) return false;
    const dolu = s.sayilar.filter((x): x is number => x !== undefined);
    if (dolu.length < 2 || new Set(dolu).size < 2) return false;
    const hedef = s.enIyi === 'max' ? Math.max(...dolu) : Math.min(...dolu);
    return s.sayilar[i] === hedef;
  };
  const paylas = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setKopyalandi(true);
      setTimeout(() => setKopyalandi(false), 2000);
    } catch {
      /* pano izni yok */
    }
  };
  const ekle = sutunlar.length < KARSILASTIRMA_SINIRI;
  const secenekler = eklemeSecenekleri.filter((o) => !sutunlar.some((s) => s.slug === o.slug));
  const gruplar = [...new Set(secenekler.map((o) => o.grup ?? ''))];

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {ekle && (
          <label className="inline-flex min-w-0 items-center gap-2 text-sm text-gray-300">
            <Plus className="h-4 w-4 shrink-0 text-green-400" aria-hidden="true" />
            <span className="shrink-0">{eklemeEtiketi}</span>
            <select
              value=""
              onChange={(e) => e.target.value && onEkle(e.target.value)}
              className="min-w-0 max-w-[16rem] rounded-lg border border-gray-800 bg-gray-900 px-3 py-2 text-sm text-white focus:border-green-500/60 focus:outline-none"
            >
              <option value="">{k.secin}</option>
              {gruplar.map((g) =>
                g ? (
                  <optgroup key={g} label={g}>
                    {secenekler
                      .filter((o) => o.grup === g)
                      .map((o) => (
                        <option key={o.slug} value={o.slug}>
                          {o.ad}
                        </option>
                      ))}
                  </optgroup>
                ) : (
                  secenekler
                    .filter((o) => !o.grup)
                    .map((o) => (
                      <option key={o.slug} value={o.slug}>
                        {o.ad}
                      </option>
                    ))
                ),
              )}
            </select>
          </label>
        )}
        {sutunlar.length > 1 && (
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-300">
            <input type="checkbox" checked={farklar} onChange={(e) => setFarklar(e.target.checked)} className="h-4 w-4 accent-green-500" />
            {k.sadeceFarklar}
          </label>
        )}
        {sutunlar.length > 0 && (
          <button type="button" onClick={paylas} className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-green-400">
            {kopyalandi ? <Check className="h-4 w-4 text-green-400" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {kopyalandi ? k.kopyalandi : k.paylas}
          </button>
        )}
        {sutunlar.length > 1 && (
          <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
            <span className="h-2.5 w-2.5 rounded-full bg-green-500" aria-hidden="true" /> {k.enIyi}
          </span>
        )}
      </div>

      {sutunlar.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-gray-800 bg-gray-950 px-6 py-12 text-center text-gray-400">{k.bos}</p>
      ) : (
        <div className="mt-5">
          {(kaydirma.sag || kaydirma.sol) && (
            <p className="mb-2 text-xs text-gray-500 sm:hidden" aria-hidden="true">
              ← {k.kaydirIpucu} →
            </p>
          )}
          <div className="relative">
            <div
              ref={kutu}
              className="vurgusuz overflow-x-auto rounded-2xl border border-gray-800 bg-gray-950 sm:max-h-[min(85vh,60rem)] sm:overflow-y-auto"
            >
              <table className="w-full min-w-[36rem] border-separate border-spacing-0 text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="sticky left-0 z-30 w-36 min-w-[8.5rem] border-b border-gray-800 bg-gray-950 p-3 text-left align-bottom text-xs font-semibold uppercase tracking-wider text-gray-500 sm:top-0 sm:w-48">
                      {k.ozellik}
                    </th>
                    {sutunlar.map((s) => (
                      <th
                        key={s.slug}
                        scope="col"
                        className="min-w-[11rem] border-b border-l border-gray-800 bg-gray-950 p-3 text-left align-top font-normal sm:sticky sm:top-0 sm:z-20"
                      >
                        <div className="relative">
                          <Link to={s.yol} className="block overflow-hidden rounded-xl bg-white">
                            {s.foto ? (
                              <img
                                src={s.foto}
                                alt=""
                                loading="lazy"
                                className={`aspect-[16/10] w-full ${s.kapla ? 'object-cover' : 'object-contain p-2'}`}
                              />
                            ) : (
                              <span className="block aspect-[16/10] w-full bg-gray-900" />
                            )}
                          </Link>
                          <button
                            type="button"
                            onClick={() => onKaldir(s.slug)}
                            aria-label={`${k.kaldir}: ${s.ust} ${s.baslik}`}
                            className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white hover:bg-black"
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-green-400">{s.ust}</p>
                        <Link to={s.yol} className="block font-bold leading-snug text-white hover:text-green-400">
                          {s.baslik}
                        </Link>
                        {s.ek && <div className="mt-2">{s.ek}</div>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {gorunen.map((satir, n) => {
                    const sayisal = !!satir.sayilar;
                    const cizgi = n > 0 ? 'border-t border-gray-800' : '';
                    return (
                      <tr key={satir.ad}>
                        <th scope="row" className={`sticky left-0 z-10 bg-gray-950 p-3 text-left align-top text-xs font-semibold text-gray-400 ${cizgi}`}>
                          {satir.ad}
                        </th>
                        {sutunlar.map((s, i) => {
                          const iyi = enIyiMi(satir, i);
                          return (
                            <td
                              key={s.slug}
                              className={`border-l border-gray-800 p-3 align-top ${cizgi} ${sayisal ? 'text-right' : ''} ${iyi ? 'bg-green-500/10 font-bold text-green-400' : 'text-gray-200'}`}
                            >
                              {satir.degerler[i] === undefined ? (
                                <span className="text-gray-600">—</span>
                              ) : sayisal ? (
                                <SayiBirim deger={satir.degerler[i]} />
                              ) : (
                                satir.degerler[i]
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {kaydirma.sag && (
              <span
                className="pointer-events-none absolute inset-y-px right-px w-8 rounded-r-2xl bg-gradient-to-l from-black/50 to-transparent"
                aria-hidden="true"
              />
            )}
            {kaydirma.sol && (
              <span
                className="pointer-events-none absolute inset-y-px left-[8.5rem] w-6 bg-gradient-to-r from-black/40 to-transparent sm:left-48"
                aria-hidden="true"
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import type { CSSProperties } from 'react';
import { Link } from './DilLink';
import { MARKALAR, MODELLER } from '../data/araclar';
import { ARAC_DETAYLARI } from '../data/aracDetaylari';
import { fotograflar } from '../data/fotograflar';
import { bicim, useT } from '../i18n';

/**
 * /araclar ilk görünümü (site sahibinin onayı, 22 Aralık 2026): her marka bir kart; basınca marka sayfası açılır.
 * Geniş ekranda kartın altında model bağlantıları da görünür (telefonda yer kaplamasın diye gizli, HTML'de duruyor).
 */
const MARKA_LISTESI = MARKALAR.map((marka) => ({
  marka,
  modeller: MODELLER.filter((m) => m.marka === marka.slug).map((m) => ({
    ad: m.ad,
    detay: ARAC_DETAYLARI.find((d) => d.marka === m.marka && d.model === m.ad),
  })),
})).filter((x) => x.modeller.length > 0);

export default function MarkaKartlari() {
  const a = useT().araclarSayfa;
  return (
    <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
      {MARKA_LISTESI.map(({ marka, modeller }, i) => {
        const foto = modeller.map((m) => (m.detay ? fotograflar('araclar', m.detay.slug, '')[0] : undefined)).find(Boolean);
        return (
          <li
            key={marka.slug}
            style={{ '--m': marka.renk } as CSSProperties}
            className="relative flex flex-col overflow-hidden rounded-2xl border border-gray-800 bg-gray-950 transition-colors hover:border-[color-mix(in_srgb,var(--m)_55%,transparent)]"
          >
            {/* Marka rengi yalnızca vurgu (üst şerit + ad yanındaki şerit); logo kullanılmaz */}
            <span aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-1 bg-[var(--m)]" />
            <Link
              to={`/araclar/marka/${marka.slug}`}
              aria-label={bicim(a.markaGoster, { marka: marka.ad })}
              className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500"
            >
              {foto && (
                <span className="block overflow-hidden">
                  <img
                    src={foto.kucuk ?? foto.src}
                    alt=""
                    loading={i < 4 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                </span>
              )}
              <span className="flex flex-wrap items-baseline justify-between gap-x-2 px-3 py-3 sm:px-4">
                <span className="inline-flex items-center gap-2 font-bold tracking-wide text-white">
                  <span aria-hidden="true" className="h-4 w-1 rounded-full bg-[var(--m)]" />
                  {marka.ad}
                </span>
                <span className="rounded-md bg-gray-800/80 px-1.5 py-0.5 text-[11px] font-semibold text-gray-300">{bicim(a.modelSayisi, { n: modeller.length })}</span>
              </span>
            </Link>
            <ul className="hidden flex-wrap gap-1.5 px-4 pb-4 sm:flex">
              {modeller.map((m) =>
                m.detay ? (
                  <li key={m.ad}>
                    <Link
                      to={`/araclar/${m.detay.slug}`}
                      className="block rounded-md border border-gray-800 bg-gray-900 px-2 py-1 text-xs text-gray-300 hover:border-green-500/40 hover:text-green-400"
                    >
                      {m.detay.gorunenModel ?? m.ad}
                    </Link>
                  </li>
                ) : null,
              )}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

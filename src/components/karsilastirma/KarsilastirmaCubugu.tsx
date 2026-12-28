import { useLocation } from 'react-router-dom';
import { GitCompareArrows, X } from 'lucide-react';
import { Link } from '../DilLink';
import { adrestenDil, bicim, useT } from '../../i18n';
import { useKarsilastirma, type KarsilastirmaTuru } from '../../lib/karsilastirma';
import { aracAdi, urunAdi } from '../../lib/karsilastirmaAdlari';

/**
 * Karşılaştırma çubuğu (28 Aralık 2026): seçim varken ekranın altında (telefonda alt menünün üstünde) seçilenler ve
 * "Karşılaştır" düğmesi. Ürün sayfalarında ürün, araç sayfalarında araç seçimi; diğer sayfalarda dolu olan.
 */
export default function KarsilastirmaCubugu() {
  const t = useT();
  const k = t.karsilastir;
  const { pathname } = useLocation();
  const { yol } = adrestenDil(pathname);
  const arac = useKarsilastirma('arac');
  const urun = useKarsilastirma('urun');
  if (yol.endsWith('/karsilastir')) return null;
  const tur: KarsilastirmaTuru | null = yol.startsWith('/urunler')
    ? urun.liste.length
      ? 'urun'
      : null
    : yol.startsWith('/araclar')
      ? arac.liste.length
        ? 'arac'
        : null
      : arac.liste.length
        ? 'arac'
        : urun.liste.length
          ? 'urun'
          : null;
  if (!tur) return null;
  const s = tur === 'arac' ? arac : urun;
  const ad = tur === 'arac' ? aracAdi : urunAdi;
  const hedef = `${tur === 'arac' ? '/araclar' : '/urunler'}/karsilastir?s=${s.liste.join(',')}`;

  return (
    <div className="fixed inset-x-0 z-40 flex justify-center px-3" style={{ bottom: 'calc(var(--alt-cubuk) + 0.75rem)' }}>
      <div
        role="region"
        aria-label={k.git}
        className="flex w-full max-w-3xl flex-wrap items-center gap-2 rounded-2xl border-2 border-green-500/60 bg-gray-950/95 p-2.5 pl-4 shadow-2xl shadow-black/40 backdrop-blur"
      >
        <span className="text-sm font-bold text-white">
          {bicim(tur === 'arac' ? k.cubukArac : k.cubukUrun, { n: s.liste.length })}
        </span>
        <ul className="flex min-w-0 flex-1 flex-wrap gap-1.5">
          {s.liste.map((slug) => (
            <li key={slug} className="inline-flex max-w-[14rem] items-center gap-1 rounded-lg bg-gray-900 py-1 pl-2.5 pr-1 text-xs text-gray-200">
              <span className="truncate">{ad(slug) ?? slug}</span>
              <button
                type="button"
                onClick={() => s.cikar(slug)}
                aria-label={`${k.kaldir}: ${ad(slug) ?? slug}`}
                className="rounded p-0.5 text-gray-500 hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={s.temizle} className="px-2 text-sm text-gray-400 hover:text-white">
          {k.temizle}
        </button>
        <Link
          to={hedef}
          className="inline-flex items-center gap-1.5 rounded-xl bg-green-500 px-4 py-2 text-sm font-bold text-black hover:bg-green-400"
        >
          <GitCompareArrows className="h-4 w-4" aria-hidden="true" /> {k.git}
        </Link>
      </div>
    </div>
  );
}

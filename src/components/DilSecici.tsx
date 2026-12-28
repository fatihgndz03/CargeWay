import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, ChevronDown } from 'lucide-react';
import { DILLER, adrestenDil, useDil, useT, yol } from '../i18n';

/**
 * Dil seçici (site sahibinin kararı, 28 Aralık 2026): dünya simgeli düğme; tıklanınca dillerin listesi açılır,
 * her dil aynı sayfanın o dildeki adresine gider. Dışarı tıklama ve Esc listeyi kapatır.
 */
export default function DilSecici({ className = '' }: { className?: string }) {
  const dil = useDil();
  const t = useT();
  const { pathname, search, hash } = useLocation();
  const { yol: ic } = adrestenDil(pathname);
  const [acik, setAcik] = useState(false);
  const kutu = useRef<HTMLDivElement>(null);
  const gecerli = DILLER.find((d) => d.kod === dil) ?? DILLER[0];

  useEffect(() => {
    if (!acik) return;
    const disari = (e: MouseEvent) => {
      if (kutu.current && !kutu.current.contains(e.target as Node)) setAcik(false);
    };
    const tus = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAcik(false);
    };
    document.addEventListener('mousedown', disari);
    document.addEventListener('keydown', tus);
    return () => {
      document.removeEventListener('mousedown', disari);
      document.removeEventListener('keydown', tus);
    };
  }, [acik]);

  // Sayfa değişince liste kapanır.
  useEffect(() => setAcik(false), [pathname]);

  return (
    <div ref={kutu} className={`${/\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative '}${className}`}>
      <button
        type="button"
        onClick={() => setAcik((a) => !a)}
        aria-haspopup="true"
        aria-expanded={acik}
        aria-label={`${t.ust.dilSecici}: ${gecerli.ad}`}
        title={t.ust.dilSecici}
        className={`dil-dugmesi flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
          acik ? 'border-green-500/50 bg-green-500/10 text-green-400' : 'border-gray-800 text-gray-300 hover:border-gray-700 hover:text-white'
        }`}
      >
        {/* Küçük dünya küresi (site sahibinin isteği, 28 Aralık 2026): fareyle üzerine gelince ve liste açıkken döner */}
        <span aria-hidden="true" className={`dunya${acik ? ' dunya-donuyor' : ''}`}>
          <span className="dunya-serit" />
        </span>
        <span>{gecerli.kisa}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${acik ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {acik && (
        <nav
          aria-label={t.ortak.dilSec}
          className="absolute right-0 top-full z-[60] mt-2 w-48 overflow-hidden rounded-xl border border-gray-800 bg-gray-950 py-1 shadow-2xl shadow-black/60"
        >
          <ul>
            {DILLER.map((d) => (
              <li key={d.kod}>
                <Link
                  to={`${yol(ic, d.kod)}${search}${hash}`}
                  hrefLang={d.hreflang}
                  lang={d.hreflang}
                  aria-current={d.kod === dil ? 'true' : undefined}
                  onClick={() => setAcik(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-sm transition-colors ${
                    d.kod === dil ? 'bg-green-500/10 text-green-400' : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span className="w-6 text-xs font-bold text-gray-500">{d.kisa}</span>
                  <span className="flex-1">{d.ad}</span>
                  {d.kod === dil && <Check className="h-4 w-4" aria-hidden="true" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}

/** EN / AZ / ES / DE sürümünde yalnızca Türkçe olan sayfaların başında gösterilir. */
export function YalnizTurkceNotu() {
  const t = useT();
  if (!t.ortak.yalnizTurkce) return null;
  return (
    <div className="mb-6 rounded-xl border border-blue-500/25 bg-blue-500/5 px-4 py-3 text-sm text-blue-200">
      {t.ortak.yalnizTurkce}
    </div>
  );
}

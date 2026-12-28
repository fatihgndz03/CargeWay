import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, BookOpen, Car, Clock, CornerDownLeft, Handshake, Map as HaritaSimgesi, PlugZap, Search, Tag, X } from 'lucide-react';
import { bicim, useDil, useT } from '../../i18n';
import { useNavigate } from '../../lib/useDilNavigate';
import { ara, aramaDizini, type AramaKaydi, type AramaTuru } from '../../lib/aramaDizini';

const SIMGE: Record<AramaTuru, typeof Car> = { arac: Car, marka: Tag, urun: PlugZap, sayfa: Car, rehber: BookOpen };
const SAYFA_SIMGESI: Record<NonNullable<AramaKaydi['simge']>, typeof Car> = { harita: HaritaSimgesi, rehber: BookOpen, ortak: Handshake, tablo: Clock };

/**
 * Site içi arama penceresi (site sahibinin isteği, 28 Aralık 2026): araçlar, markalar, ürünler, sayfalar ve (TR'de)
 * rehberler. Üst çubuktaki büyüteç, Ctrl / ⌘ + K ya da "/" ile açılır; ↑ ↓ ile seçilir, Enter ile açılır, Esc kapatır.
 */
export default function AramaPenceresi({ onKapat }: { onKapat: () => void }) {
  const t = useT();
  const dil = useDil();
  const a = t.arama;
  const git = useNavigate();
  const [sorgu, setSorgu] = useState('');
  const [secili, setSecili] = useState(0);
  const giris = useRef<HTMLInputElement>(null);
  const liste = useRef<HTMLUListElement>(null);

  const dizin = useMemo(() => aramaDizini(t, dil), [t, dil]);
  const sonuclar: AramaKaydi[] = useMemo(
    () => (sorgu.trim() ? ara(dizin, sorgu) : dizin.filter((k) => k.tur === 'sayfa')),
    [dizin, sorgu],
  );

  useEffect(() => {
    giris.current?.focus();
    const onceki = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = onceki;
    };
  }, []);
  useEffect(() => setSecili(0), [sorgu]);
  useEffect(() => {
    liste.current?.querySelector<HTMLElement>(`[data-i="${secili}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [secili]);

  const ac = (k: AramaKaydi | undefined) => {
    if (!k) return;
    onKapat();
    git(k.yol);
  };
  const tus = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSecili((i) => Math.min(i + 1, sonuclar.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSecili((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      ac(sonuclar[secili]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onKapat();
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={a.baslik}
      className="fixed inset-0 z-[90] flex items-start justify-center bg-black/60 px-3 pt-[8vh] backdrop-blur-sm sm:pt-[12vh]"
      onMouseDown={(e) => e.target === e.currentTarget && onKapat()}
    >
      <div className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-gray-800 bg-gray-950 shadow-2xl shadow-black/50">
        <div className="flex items-center gap-3 border-b border-gray-800 px-4">
          <Search className="h-5 w-5 shrink-0 text-green-400" aria-hidden="true" />
          <input
            ref={giris}
            type="search"
            value={sorgu}
            onChange={(e) => setSorgu(e.target.value)}
            onKeyDown={tus}
            placeholder={a.yer}
            aria-label={a.yer}
            aria-controls="arama-sonuclari"
            aria-activedescendant={sonuclar[secili] ? `arama-${secili}` : undefined}
            role="combobox"
            aria-expanded="true"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-4 text-base text-white placeholder-gray-500 focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
          />
          <button
            type="button"
            onClick={onKapat}
            aria-label={a.kapat}
            className="rounded-md border border-gray-800 px-2 py-1 text-xs font-semibold text-gray-400 hover:text-white"
          >
            <span className="hidden sm:inline">Esc</span>
            <X className="h-4 w-4 sm:hidden" aria-hidden="true" />
          </button>
        </div>

        <ul id="arama-sonuclari" ref={liste} role="listbox" aria-label={a.baslik} className="overflow-y-auto p-2">
          {sorgu.trim() && sonuclar.length === 0 && (
            <li className="px-3 py-8 text-center text-sm text-gray-400">{bicim(a.bos, { q: sorgu.trim() })}</li>
          )}
          {sonuclar.map((k, i) => {
            const Simge = k.simge ? SAYFA_SIMGESI[k.simge] : SIMGE[k.tur];
            const aktif = i === secili;
            const grupBasi = i === 0 || sonuclar[i - 1].tur !== k.tur;
            return (
              <li key={`${k.tur}-${k.yol}`} role="presentation">
                {grupBasi && !sorgu.trim() && i === 0 && (
                  <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500">{a.gruplar.sayfa}</p>
                )}
                <a
                  id={`arama-${i}`}
                  data-i={i}
                  role="option"
                  aria-selected={aktif}
                  href={k.yol}
                  onClick={(e) => {
                    e.preventDefault();
                    ac(k);
                  }}
                  onMouseMove={() => setSecili(i)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${aktif ? 'bg-green-500/10' : ''}`}
                >
                  {k.foto ? (
                    <img
                      src={k.foto}
                      alt=""
                      loading="lazy"
                      className={`h-11 w-16 shrink-0 rounded-lg bg-white ${k.sigdir ? 'object-contain p-0.5' : 'object-cover'}`}
                    />
                  ) : (
                    <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-green-500 to-green-600">
                      <Simge className="h-5 w-5 text-black" aria-hidden="true" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm font-semibold ${aktif ? 'text-green-400' : 'text-white'}`}>{k.baslik}</span>
                    {k.alt && <span className="block truncate text-xs text-gray-400">{k.alt}</span>}
                  </span>
                  <span className="hidden shrink-0 rounded-md bg-gray-900 px-2 py-0.5 text-[11px] font-semibold text-gray-400 sm:inline">
                    {a.gruplar[k.tur]}
                  </span>
                  {aktif ? (
                    <CornerDownLeft className="h-4 w-4 shrink-0 text-green-400" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-4 w-4 shrink-0 text-gray-600" aria-hidden="true" />
                  )}
                </a>
              </li>
            );
          })}
        </ul>

        <p className="border-t border-gray-800 px-4 py-2.5 text-xs text-gray-500">
          {sorgu.trim() ? a.tusIpucu : a.ipucu}
        </p>
      </div>
    </div>,
    document.body,
  );
}

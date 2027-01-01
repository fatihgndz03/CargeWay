import { useState, type FormEvent } from 'react';
import { Crosshair, Search } from 'lucide-react';
import { Link } from '../DilLink';
import { useNavigate } from '../../lib/useDilNavigate';
import { useT } from '../../i18n';
import { HARITA_BOYUT, HARITA_NOKTALARI, HARITA_SEHIRLERI } from '../../data/turkiyeNoktalari';

const sehirYolu = (ad: string) => `/sarj-haritasi?q=${encodeURIComponent(ad)}`;

/** İstasyon arama + noktalı Türkiye haritası; şehir adları haritayı o şehirde açar. Noktalar istasyon değildir. */
export default function HaritaBolumu() {
  const h = useT().ana;
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const ara = (e: FormEvent) => {
    e.preventDefault();
    navigate(q.trim() ? sehirYolu(q.trim()) : '/sarj-haritasi');
  };
  return (
    <section id="harita" data-belir className="scroll-mt-16 overflow-hidden bg-black py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-12">
          <div>
            <h2 className="text-balance text-3xl font-black text-white sm:text-5xl">{h.haritaBaslik}</h2>
            <p className="mt-3 max-w-lg text-gray-300">{h.haritaMetin}</p>
          </div>
          <div>
            <form onSubmit={ara} role="search" className="flex gap-2">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">{h.aramaYer}</span>
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" aria-hidden="true" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={h.aramaYer}
                  className="w-full rounded-xl border border-gray-700 bg-gray-900 py-3.5 pl-12 pr-3 text-white placeholder-gray-400 focus:border-green-500 focus:outline-none"
                />
              </label>
              <button type="submit" className="shrink-0 rounded-xl bg-white px-5 font-bold text-black hover:bg-green-400">
                {h.aramaDugme}
              </button>
            </form>
            <button
              type="button"
              onClick={() => navigate('/sarj-haritasi?konum=1')}
              className="mt-3 inline-flex items-center gap-2 py-1 font-semibold text-green-400 hover:text-green-300"
            >
              <Crosshair className="h-4 w-4" aria-hidden="true" /> {h.konum}
            </button>
          </div>
        </div>

        <div className="relative mt-8 sm:mt-12">
          <svg viewBox={`0 0 ${HARITA_BOYUT.w} ${HARITA_BOYUT.h}`} className="w-full" aria-hidden="true">
            <path d={HARITA_NOKTALARI} stroke="#2f6b45" strokeWidth="6" strokeLinecap="round" fill="none" />
            {HARITA_SEHIRLERI.map((s) => (
              <circle key={s.ad} cx={s.x} cy={s.y} r="7" fill="#4ade80" className="sm:hidden" />
            ))}
          </svg>
          {/* Geniş ekranda şehirler haritanın üzerinde, telefonda altında düğme olarak */}
          <ul className="hidden sm:block">
            {HARITA_SEHIRLERI.map((s) => (
              <li key={s.ad} className="absolute" style={{ left: `${(s.x / HARITA_BOYUT.w) * 100}%`, top: `${(s.y / HARITA_BOYUT.h) * 100}%` }}>
                <Link
                  to={sehirYolu(s.ad)}
                  className="group flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-white"
                >
                  <span className="-ml-1.5 h-3 w-3 rounded-full bg-green-400 ring-4 ring-green-400/25 transition group-hover:scale-125 group-hover:ring-8" />
                  <span className="rounded bg-black/70 px-1.5 py-0.5 group-hover:bg-green-400 group-hover:text-black">{s.ad}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <ul className="mt-6 flex flex-wrap gap-2 sm:hidden">
          {HARITA_SEHIRLERI.slice(0, 6).map((s) => (
            <li key={s.ad}>
              <Link to={sehirYolu(s.ad)} className="block rounded-lg border border-gray-700 px-3.5 py-2 text-sm font-semibold text-white">
                {s.ad}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

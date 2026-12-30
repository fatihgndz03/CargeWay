import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { useT } from '../i18n';
import { TEMA_ANAHTARI, temaUygula, useCihazTemasiniIzle, useTema, type Tema } from '../lib/tema';

/** Ayın güneşten en uzak konumu (px): açık temada ay sağda durur, koyu temada güneşin üstündedir (0). */
const YOL = 30;
/** Bu kadar pikselden az kayma sürükleme değil tıklama sayılır. */
const ESIK = 4;

function sec(yeni: Tema) {
  temaUygula(yeni);
  try {
    localStorage.setItem(TEMA_ANAHTARI, yeni);
  } catch {
    /* gizli sekme vb.: yalnızca bu sayfa için geçerli */
  }
}

/**
 * Açık / koyu tema düğmesi — "güneş tutulması" (site sahibinin isteği, 28 Aralık 2026).
 * Açık temada güneş parlak sarı ışıkla yanar, ay yanında durur; ay güneşin üstüne sürüklenince (ya da düğmeye
 * tıklanınca / ← tuşuyla) koyu temaya geçilir, ay çekilince açık temaya. Tıklama ve klavye her zaman çalışır;
 * sürükleme ek bir yol. Hareketi azaltma ayarında geçişler animasyonsuz.
 * Seçim yoksa cihazın teması (yoksa koyu); düğmeyle yapılan seçim localStorage'da saklanır.
 */
export default function TemaDugmesi({ className = '' }: { className?: string }) {
  const t = useT();
  const tema = useTema();
  useCihazTemasiniIzle();

  /** Sürükleme sırasında ayın konumu (0 = güneşin üstünde, YOL = sağda); null iken temaya göre. */
  const [suruklenen, setSuruklenen] = useState<number | null>(null);
  /** İlk etkileşimden önce geçiş animasyonu yok (sayfa açılışında ay kaymasın). */
  const [canli, setCanli] = useState(false);
  const surukleme = useRef<{ x0: number; konum0: number; kaydi: boolean } | null>(null);
  const tiklamayiYut = useRef(false);

  const temaKonumu = tema === 'acik' ? YOL : 0;
  const konum = suruklenen ?? temaKonumu;
  /** Güneşin ne kadarı açıkta (1 = tamamen parlak, 0 = tam tutulma). */
  const isik = konum / YOL;

  const pointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    surukleme.current = { x0: e.clientX, konum0: temaKonumu, kaydi: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const pointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const s = surukleme.current;
    if (!s) return;
    const dx = e.clientX - s.x0;
    if (!s.kaydi && Math.abs(dx) < ESIK) return;
    s.kaydi = true;
    setCanli(false);
    setSuruklenen(Math.min(YOL, Math.max(0, s.konum0 + dx)));
  };
  const pointerBitir = (e: PointerEvent<HTMLButtonElement>) => {
    const s = surukleme.current;
    surukleme.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (!s?.kaydi) return;
    // Sürükleme bitti: ay hangi tarafa yakınsa o tema; ardından gelen tıklama olayı yok sayılır.
    tiklamayiYut.current = true;
    const son = suruklenen ?? s.konum0;
    setCanli(true);
    setSuruklenen(null);
    sec(son < YOL / 2 ? 'koyu' : 'acik');
  };
  const tikla = () => {
    if (tiklamayiYut.current) {
      tiklamayiYut.current = false;
      return;
    }
    setCanli(true);
    sec(tema === 'acik' ? 'koyu' : 'acik');
  };
  const tus = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowLeft' && tema === 'acik') {
      e.preventDefault();
      setCanli(true);
      sec('koyu');
    } else if (e.key === 'ArrowRight' && tema === 'koyu') {
      e.preventDefault();
      setCanli(true);
      sec('acik');
    }
  };

  const etiket = tema === 'acik' ? t.ust.temaKoyu : t.ust.temaAcik;
  const gecis = canli ? 'transition-all duration-500 ease-out motion-reduce:transition-none' : '';
  const gunesStili: CSSProperties = {
    // Parlaklık ay çekildikçe artar: tam tutulmada sönük altın, açıkta canlı sarı ve geniş ışık.
    background: `radial-gradient(circle at 40% 38%, #fff7c2 0%, #fde047 ${30 + isik * 15}%, ${isik > 0.5 ? '#facc15' : '#b45309'} 100%)`,
    boxShadow:
      isik > 0.02
        ? `0 0 ${4 + isik * 8}px ${1 + isik * 3}px rgba(250, 204, 21, ${0.35 + isik * 0.4}), 0 0 ${10 + isik * 14}px ${isik * 6}px rgba(253, 224, 71, ${isik * 0.35})`
        : '0 0 6px 2px rgba(250, 204, 21, 0.75)',
  };
  const ayStili: CSSProperties = {
    transform: `translateX(${konum}px)`,
    // Güneşin üstüne geldikçe ay koyulaşır (tutulmada siyah disk, kenarında güneş halesi kalır).
    background:
      isik < 0.5
        ? 'radial-gradient(circle at 35% 35%, #374151 0%, #111827 70%)'
        : 'radial-gradient(circle at 35% 35%, #f8fafc 0%, #cbd5e1 60%, #94a3b8 100%)',
    boxShadow: isik < 0.5 ? 'inset -1px -1px 2px rgba(0,0,0,0.6)' : 'inset -2px -2px 3px rgba(71, 85, 105, 0.45)',
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={tema === 'koyu'}
      aria-label={t.ust.temaAnahtar}
      title={`${etiket} — ${t.ust.temaIpucu}`}
      onClick={tikla}
      onKeyDown={tus}
      onPointerDown={pointerDown}
      onPointerMove={pointerMove}
      onPointerUp={pointerBitir}
      onPointerCancel={pointerBitir}
      className={`relative h-8 w-[60px] shrink-0 touch-none select-none rounded-full border border-gray-800 transition-colors hover:border-gray-700 ${className}`}
    >
      {/* Kırpma içteki katmanda: düğmenin kendisi kırpılmaz ki dokunmatik ekranda görünmez 44 px dokunma alanı (index.css) çalışsın (odak planı adım 105). */}
      <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-full">
        {/* Güneş: solda sabit */}
        <span
          aria-hidden="true"
          className={`absolute left-[7px] top-1/2 h-4 w-4 -translate-y-1/2 rounded-full ${isik > 0.9 ? 'gunes-nabiz' : ''} ${gecis}`}
          style={gunesStili}
        />
        {/* Ay: sürüklenebilir; koyu temada güneşin tam üstünde */}
        <span
          aria-hidden="true"
          className={`absolute left-[6px] top-1/2 -mt-[9px] h-[18px] w-[18px] cursor-grab rounded-full active:cursor-grabbing ${gecis}`}
          style={ayStili}
        >
          {isik >= 0.5 && (
            <>
              <span className="absolute left-[4px] top-[5px] h-[3px] w-[3px] rounded-full bg-slate-400/60" />
              <span className="absolute left-[10px] top-[10px] h-[4px] w-[4px] rounded-full bg-slate-400/50" />
            </>
          )}
        </span>
      </span>
    </button>
  );
}

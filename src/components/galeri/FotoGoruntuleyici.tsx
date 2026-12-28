import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { bicim, useT } from '../../i18n';

export interface Foto {
  /** Büyük görünümde kullanılan görsel */
  src: string;
  /** Izgara / küçük resim (yoksa src) */
  kucuk?: string;
  alt: string;
  /** Alt yazı (yoksa alt) */
  aciklama?: string;
  /** Fotoğrafın kaynağı (ör. üreticinin basın sitesi); varsa "Fotoğraf: …" olarak yazılır */
  kaynak?: { ad: string; url?: string };
}

/**
 * Tam ekran fotoğraf görüntüleyici (lightbox): önceki / sonraki, klavye (← → Esc), mobilde kaydırma,
 * alttaki küçük resimlerle seçim. Sayfa kaydırması açıkken kilitlenir; kapanınca odak açan düğmeye döner.
 */
export default function FotoGoruntuleyici({
  fotolar,
  baslangic,
  onKapat,
}: {
  fotolar: Foto[];
  baslangic: number;
  onKapat: () => void;
}) {
  const t = useT();
  const g = t.galeri;
  const [i, setI] = useState(baslangic);
  const n = fotolar.length;
  const git = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);
  const kapatRef = useRef<HTMLButtonElement>(null);
  const kucukRef = useRef<HTMLDivElement>(null);
  const dokunma = useRef<number | null>(null);
  // Üst bileşen her çizimde yeni fonksiyon verse de etki yeniden çalışmasın (odak / kaydırma kilidi bir kez)
  const kapatFn = useRef(onKapat);
  useEffect(() => {
    kapatFn.current = onKapat;
  }, [onKapat]);

  useEffect(() => {
    const onceki = document.activeElement as HTMLElement | null;
    const tasma = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    kapatRef.current?.focus();
    const tus = (e: KeyboardEvent) => {
      if (e.key === 'Escape') kapatFn.current();
      else if (e.key === 'ArrowRight') git(1);
      else if (e.key === 'ArrowLeft') git(-1);
    };
    window.addEventListener('keydown', tus);
    return () => {
      window.removeEventListener('keydown', tus);
      document.body.style.overflow = tasma;
      onceki?.focus();
    };
  }, [git]);

  // Seçili küçük resim görünür kalsın
  useEffect(() => {
    kucukRef.current?.querySelector<HTMLElement>(`[data-i="${i}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [i]);

  const f = fotolar[i];
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={g.pencere}
      className="tema-koyu fixed inset-0 z-[100] flex flex-col bg-black/95 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onKapat()}
    >
      <div className="flex items-center justify-between px-4 py-3 text-sm text-gray-300">
        <span aria-live="polite">{bicim(g.sayac, { i: i + 1, n })}</span>
        <button
          ref={kapatRef}
          type="button"
          onClick={onKapat}
          aria-label={g.kapat}
          className="rounded-lg p-2 text-gray-200 hover:bg-white/10 hover:text-green-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16"
        onClick={(e) => e.target === e.currentTarget && onKapat()}
        onTouchStart={(e) => (dokunma.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (dokunma.current === null) return;
          const fark = e.changedTouches[0].clientX - dokunma.current;
          dokunma.current = null;
          if (Math.abs(fark) > 40) git(fark < 0 ? 1 : -1);
        }}
      >
        <img key={f.src} src={f.src} alt={f.alt} className="max-h-full max-w-full rounded-lg object-contain shadow-2xl" />
        {n > 1 && (
          <>
            <button
              type="button"
              onClick={() => git(-1)}
              aria-label={g.onceki}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white ring-1 ring-white/20 hover:bg-green-500 hover:text-black sm:left-4 sm:p-3"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => git(1)}
              aria-label={g.sonraki}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2 text-white ring-1 ring-white/20 hover:bg-green-500 hover:text-black sm:right-4 sm:p-3"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
      </div>

      <div className="px-4 pt-3 text-center text-sm text-gray-300">
        <p>{f.aciklama ?? f.alt}</p>
        {f.kaynak && (
          <p className="mt-1 text-xs text-gray-500">
            {f.kaynak.url ? (
              <a href={f.kaynak.url} target="_blank" rel="noopener noreferrer" className="hover:text-green-400 hover:underline">
                {bicim(g.kaynak, { k: f.kaynak.ad })}
              </a>
            ) : (
              bicim(g.kaynak, { k: f.kaynak.ad })
            )}
          </p>
        )}
      </div>

      {n > 1 && (
        <div ref={kucukRef} className="mx-auto flex max-w-full gap-2 overflow-x-auto px-4 py-3">
          {fotolar.map((k, j) => (
            <button
              key={k.src}
              data-i={j}
              type="button"
              onClick={() => setI(j)}
              aria-label={bicim(g.kucukResim, { n: j + 1 })}
              aria-current={j === i ? 'true' : undefined}
              className={`h-14 w-20 shrink-0 overflow-hidden rounded-md ring-2 transition ${
                j === i ? 'ring-green-500' : 'ring-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img src={k.kucuk ?? k.src} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body,
  );
}

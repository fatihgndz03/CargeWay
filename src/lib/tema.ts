import { useEffect, useState } from 'react';

export type Tema = 'koyu' | 'acik';
export const TEMA_ANAHTARI = 'cw-tema';
export const TEMA_RENGI: Record<Tema, string> = { koyu: '#000000', acik: '#f6f7f9' };

/** Geçerli tema (yalnızca tarayıcıda; hazır HTML'de koyu). index.html'deki betik seçimi ya da cihaz temasını boyamadan önce uygular. */
export function temaOku(): Tema {
  return document.documentElement.classList.contains('acik') ? 'acik' : 'koyu';
}

/** Tema değişince güncellenen değer (ör. harita karo stili). İlk çizimde 'koyu' (hazır HTML ile aynı). */
export function useTema(): Tema {
  const [tema, setTema] = useState<Tema>('koyu');
  useEffect(() => {
    setTema(temaOku());
    const g = new MutationObserver(() => setTema(temaOku()));
    g.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => g.disconnect();
  }, []);
  return tema;
}

/** Temayı uygular: sınıf + tarayıcı çubuğu rengi. */
export function temaUygula(tema: Tema) {
  document.documentElement.classList.toggle('acik', tema === 'acik');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', TEMA_RENGI[tema]);
}

/** Ziyaretçi düğmeyle seçim yaptı mı (yoksa cihaz teması izlenir). */
function secimVar(): boolean {
  try {
    return localStorage.getItem(TEMA_ANAHTARI) !== null;
  } catch {
    return false;
  }
}

/**
 * Seçim yapılmadıysa cihazın teması izlenir (site sahibinin kararı, 28 Aralık 2026: cihaz açık temadaysa site de açık):
 * ilk boyama index.html'deki betikle, sonraki değişiklikler (ör. akşam otomatik koyu) bu dinleyiciyle.
 */
export function useCihazTemasiniIzle() {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: light)');
    const degisti = () => {
      if (!secimVar()) temaUygula(mq.matches ? 'acik' : 'koyu');
    };
    mq.addEventListener('change', degisti);
    return () => mq.removeEventListener('change', degisti);
  }, []);
}

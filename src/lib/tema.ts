import { useEffect, useState } from 'react';

export type Tema = 'koyu' | 'acik';
export const TEMA_ANAHTARI = 'cw-tema';
export const TEMA_RENGI: Record<Tema, string> = { koyu: '#000000', acik: '#f6f7f9' };

/** Geçerli tema (yalnızca tarayıcıda; hazır HTML'de koyu). index.html'deki betik seçimi boyamadan önce uygular. */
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

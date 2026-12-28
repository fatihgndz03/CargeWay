import { useEffect, useState } from 'react';

/**
 * Karşılaştırma seçimi (site sahibinin isteği, 28 Aralık 2026): araçlar ve mağaza ürünleri için ayrı listeler, en fazla
 * KARSILASTIRMA_SINIRI öğe. Tarayıcıda localStorage'da tutulur (sekmeler / sayfalar arasında korunur); hazır HTML'de boş.
 */
export type KarsilastirmaTuru = 'arac' | 'urun';
export const KARSILASTIRMA_SINIRI = 3;
const ANAHTAR: Record<KarsilastirmaTuru, string> = { arac: 'cw-karsilastir-arac', urun: 'cw-karsilastir-urun' };
const OLAY = 'cw-karsilastirma';

function oku(tur: KarsilastirmaTuru): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(ANAHTAR[tur]) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, KARSILASTIRMA_SINIRI) : [];
  } catch {
    return [];
  }
}

export function karsilastirmaYaz(tur: KarsilastirmaTuru, liste: string[]) {
  try {
    localStorage.setItem(ANAHTAR[tur], JSON.stringify([...new Set(liste)].slice(0, KARSILASTIRMA_SINIRI)));
  } catch {
    /* gizli sekme vb. */
  }
  window.dispatchEvent(new Event(OLAY));
}

export function useKarsilastirma(tur: KarsilastirmaTuru) {
  const [liste, setListe] = useState<string[]>([]);
  useEffect(() => {
    const yenile = () => setListe(oku(tur));
    yenile();
    window.addEventListener(OLAY, yenile);
    window.addEventListener('storage', yenile);
    return () => {
      window.removeEventListener(OLAY, yenile);
      window.removeEventListener('storage', yenile);
    };
  }, [tur]);
  const var_ = (slug: string) => liste.includes(slug);
  return {
    liste,
    secili: var_,
    dolu: liste.length >= KARSILASTIRMA_SINIRI,
    degistir: (slug: string) => {
      const simdiki = oku(tur);
      if (simdiki.includes(slug)) karsilastirmaYaz(tur, simdiki.filter((x) => x !== slug));
      else if (simdiki.length < KARSILASTIRMA_SINIRI) karsilastirmaYaz(tur, [...simdiki, slug]);
    },
    cikar: (slug: string) => karsilastirmaYaz(tur, oku(tur).filter((x) => x !== slug)),
    temizle: () => karsilastirmaYaz(tur, []),
    yaz: (yeni: string[]) => karsilastirmaYaz(tur, yeni),
  };
}

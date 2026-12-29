import { useEffect, useState, type RefObject } from 'react';

/** Tablo hücresi metnini sayı ve birim olarak böler (bkz. components/tablo/SayiBirim). */
const SAYI_BIRIM = /^(≈\s?)?([\d.,]+(?:\s?\/\s?[\d.,]+)*)\s?(kWh|kW|km|kg|mm|m|A|V|%)(\b.*|)$/;

export function sayiBirimBol(metin: string): { sayi: string; birim: string } | null {
  const m = SAYI_BIRIM.exec(metin.trim());
  if (!m) return null;
  return { sayi: `${m[1] ?? ''}${m[2]}`, birim: `${m[3]}${m[4] ?? ''}` };
}

/** Yatay kayan tablo kutusu: sağda / solda görünmeyen içerik var mı (kaydırma göstergesi için). */
export function useYatayKaydirma(ref: RefObject<HTMLElement | null>, bagimlilik: unknown) {
  const [durum, setDurum] = useState({ sol: false, sag: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const guncelle = () => {
      const sag = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      const sol = el.scrollLeft > 2;
      setDurum((d) => (d.sag === sag && d.sol === sol ? d : { sol, sag }));
    };
    guncelle();
    el.addEventListener('scroll', guncelle, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(guncelle) : null;
    ro?.observe(el);
    return () => {
      el.removeEventListener('scroll', guncelle);
      ro?.disconnect();
    };
  }, [ref, bagimlilik]);
  return durum;
}

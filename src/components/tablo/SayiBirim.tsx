import type { ReactNode } from 'react';
import { sayiBirimBol } from '../../lib/tablo';

/**
 * Tablo hücresinde sayı + birim (odak planı adım 102, 29 Aralık 2026; IBM Carbon veri tablosu düzeni): sayı eşit genişlikli
 * rakamlarla, birim (ve ardından gelen açıklama) ayrı ve sönük. Yalnızca "77 kWh", "11 / 22 kW", "430 km (WLTP)" gibi
 * sayıyla başlayıp bilinen bir birimle süren metinleri böler; diğerlerini olduğu gibi döndürür.
 */
export default function SayiBirim({ deger }: { deger: ReactNode }) {
  if (typeof deger !== 'string') return <>{deger}</>;
  const b = sayiBirimBol(deger);
  if (!b) return <>{deger}</>;
  return (
    <>
      <span className="tabular-nums">{b.sayi}</span>
      <span className="ml-1 text-xs font-normal text-gray-500">{b.birim}</span>
    </>
  );
}


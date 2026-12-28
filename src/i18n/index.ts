import { createContext, useContext } from 'react';
import { MESAJLAR, type Mesajlar } from './messages';

/**
 * Çok dil desteği: Türkçe (varsayılan, önek yok), İngilizce (/en), Azerbaycan Türkçesi (/az), İspanyolca (/es) ve
 * Almanca (/de; site sahibinin kararı, 28 Aralık 2026). Sayfa adresleri (slug'lar) tüm dillerde aynıdır; yalnızca dil öneki değişir.
 * Veri dosyalarındaki notlar (araç, ürün, güneş) yalnızca TR / EN / AZ yazılır; ES / DE'de İngilizcesi gösterilir (`veriMetni`).
 */
export type Dil = 'tr' | 'en' | 'az' | 'es' | 'de';
/** Veri dosyalarındaki çevirilerin dilleri (Ceviri). */
export type VeriDili = 'tr' | 'en' | 'az';
export const DILLER: { kod: Dil; kisa: string; ad: string; hreflang: string }[] = [
  { kod: 'tr', kisa: 'TR', ad: 'Türkçe', hreflang: 'tr' },
  { kod: 'en', kisa: 'EN', ad: 'English', hreflang: 'en' },
  { kod: 'az', kisa: 'AZ', ad: 'Azərbaycanca', hreflang: 'az' },
  { kod: 'es', kisa: 'ES', ad: 'Español', hreflang: 'es' },
  { kod: 'de', kisa: 'DE', ad: 'Deutsch', hreflang: 'de' },
];
/** Önekli diller (Türkçe dışındakiler). */
export const ONEKLI_DILLER = DILLER.filter((d) => d.kod !== 'tr').map((d) => d.kod);

/** Veri dilinde karşılığı: ES / DE için İngilizce. */
export function veriDili(dil: Dil): VeriDili {
  return dil === 'tr' || dil === 'az' ? dil : 'en';
}

/** TR / EN / AZ yazılmış veri metnini geçerli dilde döndürür (ES / DE → EN). */
export function veriMetni(c: Record<VeriDili, string>, dil: Dil): string {
  return c[veriDili(dil)];
}

export const DilContext = createContext<Dil>('tr');

export const useDil = () => useContext(DilContext);

/** Geçerli dilin metinleri. */
export function useT(): Mesajlar {
  return MESAJLAR[useContext(DilContext)];
}

/** Bir dil için yol üretir: yol('/araclar', 'en') → '/en/araclar', yol('/', 'az') → '/az'. */
export function yol(path: string, dil: Dil): string {
  if (dil === 'tr') return path;
  if (path === '/' || path === '') return `/${dil}`;
  if (path.startsWith('/#')) return `/${dil}${path.slice(1)}`;
  if (path.startsWith('/?')) return `/${dil}${path.slice(1)}`;
  return `/${dil}${path}`;
}

/** Geçerli dile göre yol üreten fonksiyon döndürür. */
export function useYol() {
  const dil = useDil();
  return (path: string) => yol(path, dil);
}

/** Adresten dil önekini ayırır: '/en/araclar' → { dil: 'en', yol: '/araclar' }. */
export function adrestenDil(pathname: string): { dil: Dil; yol: string } {
  const m = pathname.match(/^\/(en|az|es|de)(?=\/|$)(.*)$/);
  if (!m) return { dil: 'tr', yol: pathname || '/' };
  return { dil: m[1] as Dil, yol: m[2] || '/' };
}

/** "{n} model" gibi kalıplardaki {anahtar} alanlarını doldurur. */
export function bicim(kalip: string, degerler: Record<string, string | number>): string {
  return kalip.replace(/\{(\w+)\}/g, (_, k: string) => String(degerler[k] ?? `{${k}}`));
}

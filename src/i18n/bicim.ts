import type { Dil } from './index';

/**
 * Dile uygun sayı ve tarih biçimi (odak planı adım 34, 16 Aralık 2026).
 *
 * Chromium tabanlı tarayıcıların ICU verisinde Azerbaycanca (`az`) sayı ve tarih kalıpları eksik:
 * `(89.6).toLocaleString('az-Latn-AZ')` → "89.6", ay adı → "2026 M12". Azerbaycanca yazımda ondalık ayırıcı
 * virgül, binlik ayırıcı noktadır (Türkçe ile aynı), bu yüzden AZ sayılarında `tr-TR` biçimi kullanılır;
 * ay adları elle yazılır.
 */
const SAYI_YERELI: Record<Dil, string> = { tr: 'tr-TR', en: 'en-GB', az: 'tr-TR', es: 'es-ES', de: 'de-DE' };

export function sayiBicimle(n: number, dil: Dil, secenek?: Intl.NumberFormatOptions): string {
  return n.toLocaleString(SAYI_YERELI[dil], secenek);
}

const AZ_AYLAR = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avqust',
  'sentyabr',
  'oktyabr',
  'noyabr',
  'dekabr',
];

/**
 * Tarih: `tur = 'gun'` → TR "16.12.2026", EN "16/12/2026", AZ "16.12.2026";
 * `tur = 'ay'` → TR "Aralık 2026", EN "December 2026", AZ "dekabr 2026";
 * `tur = 'uzun'` → TR "16 Aralık 2026", EN "16 December 2026", AZ "16 dekabr 2026".
 */
export function tarihBicimle(tarih: Date, dil: Dil, tur: 'gun' | 'ay' | 'uzun' = 'gun'): string {
  if (dil === 'az') {
    if (tur === 'ay') return `${AZ_AYLAR[tarih.getMonth()]} ${tarih.getFullYear()}`;
    if (tur === 'uzun') return `${tarih.getDate()} ${AZ_AYLAR[tarih.getMonth()]} ${tarih.getFullYear()}`;
    const iki = (n: number) => String(n).padStart(2, '0');
    return `${iki(tarih.getDate())}.${iki(tarih.getMonth() + 1)}.${tarih.getFullYear()}`;
  }
  const yerel = SAYI_YERELI[dil];
  if (tur === 'ay') return tarih.toLocaleDateString(yerel, { year: 'numeric', month: 'long' });
  if (tur === 'uzun') return tarih.toLocaleDateString(yerel, { day: 'numeric', month: 'long', year: 'numeric' });
  return tarih.toLocaleDateString(yerel);
}

/**
 * Veri dosyalarındaki ISO tarih ("2026-12-16" ya da yalnızca ay "2026-08") → dile uygun yazım.
 * Gün öğlen yerel saatle kurulur: `new Date('2026-12-16')` UTC gece yarısı olduğu için Türkiye'nin batısındaki
 * saat dilimlerinde bir önceki gün görünürdü.
 */
export function isoTarihBicimle(iso: string, dil: Dil, tur: 'gun' | 'uzun' = 'gun'): string {
  const [y, a, g] = iso.split('-').map(Number);
  if (!g) return tarihBicimle(new Date(y, a - 1, 1, 12), dil, 'ay');
  return tarihBicimle(new Date(y, a - 1, g, 12), dil, tur);
}

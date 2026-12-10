/**
 * Araç ↔ şarj ünitesi uyumu (kullanıcı kararı, 10 Aralık 2026: "araçlara uygun şarj ünitelerini öner").
 *
 * Yalnızca iki kaynaklı değer karşılaştırılır: aracın üretici kaynağındaki en yüksek AC şarj gücü
 * (src/data/aracDetaylari.ts → acKw) ve ünitenin üretici kaynağındaki güç seçenekleri (src/data/magaza.ts → gucKw).
 * Fiziksel kural: tek fazlı bağlantı en fazla 7,4 kW (230 V × 32 A); üstü üç faz gerektirir.
 * Ünitenin gücü kaynakta yoksa öneriye girmez.
 */
import type { AracDetayi } from '../data/aracDetaylari';
import type { MagazaUrunu } from '../data/magaza';

export const TEK_FAZ_SINIRI_KW = 7.4;

export function aracAcMaks(a: AracDetayi): number | undefined {
  return a.acKw?.length ? Math.max(...a.acKw) : undefined;
}

function uniteMaks(u: MagazaUrunu): number | undefined {
  return u.gucKw?.length ? Math.max(...u.gucKw) : undefined;
}

/** Ünite bu aracı aracın en yüksek AC gücünde şarj edebilir mi? */
export function uniteAracaUygun(u: MagazaUrunu, a: AracDetayi): boolean {
  if (u.kategori !== 'wallbox') return false;
  const ac = aracAcMaks(a);
  const g = uniteMaks(u);
  if (ac === undefined || g === undefined) return false;
  if (g + 1e-9 < ac) return false;
  // 7,4 kW üstü üç faz gerektirir: yalnızca tek fazlı ünite bunu karşılayamaz
  if (ac > TEK_FAZ_SINIRI_KW + 1e-9 && u.faz === '1') return false;
  return true;
}

/** Bir araca uygun üniteler: aracın gücüyle birebir eşleşen güç seçeneği olanlar önce. */
export function aracaUygunUniteler(urunler: MagazaUrunu[], a: AracDetayi): MagazaUrunu[] {
  const ac = aracAcMaks(a);
  const uygun = urunler.filter((u) => uniteAracaUygun(u, a));
  const birebir = (u: MagazaUrunu) => (ac !== undefined && u.gucKw?.some((k) => Math.abs(k - ac) < 0.6) ? 0 : 1);
  return uygun.map((u, i) => ({ u, i })).sort((x, y) => birebir(x.u) - birebir(y.u) || x.i - y.i).map((x) => x.u);
}

/** Bir üniteyle en yüksek AC gücünde şarj olabilen araçlar. */
export function uniteyeUygunAraclar(araclar: AracDetayi[], u: MagazaUrunu): AracDetayi[] {
  return araclar.filter((a) => uniteAracaUygun(u, a));
}

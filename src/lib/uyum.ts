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

/**
 * /araclar listesindeki AC filtresi sınıfları (odak planı adım 1, 10 Aralık 2026).
 * k7: tek faza sığan güçler (≤ 7,4 kW) · k11: 7,4 kW üstü – 11 kW (10,5 kW dahil) · k22: 11 kW üstü.
 * Yalnızca kaynaklı acKw değerleri kullanılır; aracın birden çok paketi varsa her değer kendi sınıfına girer.
 */
export type AcSinifi = 'k7' | 'k11' | 'k22';
export const AC_SINIFLARI: AcSinifi[] = ['k7', 'k11', 'k22'];

export function acSinifi(kw: number): AcSinifi {
  if (kw <= TEK_FAZ_SINIRI_KW + 1e-9) return 'k7';
  if (kw <= 11 + 1e-9) return 'k11';
  return 'k22';
}

export function aracAcSinifindaMi(a: AracDetayi | undefined, s: AcSinifi): boolean {
  return !!a?.acKw?.some((kw) => acSinifi(kw) === s);
}

/**
 * Evde yaklaşık şarj süresi (odak planı adım 2, 10 Aralık 2026). Yalnızca kaynaklı batarya kWh ve AC kW ile basit bölme:
 * süre = batarya ÷ aracın alacağı güç (boştan doluya, kayıpsız — sayfada varsayım olarak yazılı).
 * Aracın alacağı güç yalnızca kesin olduğu durumda hesaplanır:
 *  - Üç fazlı ünite (11 / 22 kW), aracın en yüksek AC gücü 7,4 kW üstü → min(ünite, araç).
 *  - Tek fazlı 7,4 kW ünite, aracın en yüksek AC gücü 7,4 kW'a kadar → min(ünite, araç).
 * Diğer durumlarda (aracın tek fazda ya da üç fazda alabildiği güç kaynakta yok) satır boş kalır.
 */
export interface SureSatiri {
  uniteKw: number;
  faz: '1' | '3';
  /** Aracın bu ünitede alacağı güç (kW); kesin değilse boş. */
  aracKw?: number;
  /** Yaklaşık süre (saat); hesaplanamıyorsa boş. */
  saat?: number;
}

export const SURE_UNITELERI: { kw: number; faz: '1' | '3' }[] = [
  { kw: 7.4, faz: '1' },
  { kw: 11, faz: '3' },
  { kw: 22, faz: '3' },
];

export function evSarjSureleri(a: AracDetayi): SureSatiri[] | undefined {
  const ac = aracAcMaks(a);
  if (!a.bataryaKwh || ac === undefined) return undefined;
  const aracUcFaz = ac > TEK_FAZ_SINIRI_KW + 1e-9;
  return SURE_UNITELERI.map(({ kw, faz }) => {
    const kesin = faz === '3' ? aracUcFaz : !aracUcFaz;
    if (!kesin) return { uniteKw: kw, faz };
    const aracKw = Math.min(kw, ac);
    return { uniteKw: kw, faz, aracKw, saat: a.bataryaKwh! / aracKw };
  });
}

/** Yaklaşık süreyi 5 dakikaya yuvarlayıp saat / dakikaya ayırır (araç sayfası ve şarj tablosu aynı biçimi kullanır). */
export function sureParcalari(saat: number): { sa: number; dk: number } {
  const toplamDk = Math.max(5, Math.round((saat * 60) / 5) * 5);
  return { sa: Math.floor(toplamDk / 60), dk: toplamDk % 60 };
}

/**
 * Ürün (şarj ünitesi) sayfası için yaklaşık süre (odak planı adım 8, 11 Aralık 2026).
 * Yalnızca bu üniteye uygun araçlar (uniteAracaUygun: ünite aracın en yüksek AC gücünü karşılıyor) için:
 * aracın alacağı güç = aracın kaynaklı en yüksek AC gücü; süre = batarya ÷ bu güç (evSarjSureleri ile aynı hesap).
 * Batarya kaynakta yoksa süre boş kalır.
 */
export function uniteIleSure(u: MagazaUrunu, a: AracDetayi): { aracKw: number; saat?: number } | undefined {
  if (!uniteAracaUygun(u, a)) return undefined;
  const aracKw = aracAcMaks(a)!;
  return { aracKw, saat: a.bataryaKwh ? a.bataryaKwh / aracKw : undefined };
}

/**
 * Şarj tablosu "yeterli ünite gücü" sütunu (odak planı adım 13, 12 Aralık 2026).
 * Aracın kaynaklı en yüksek AC gücünü karşılayan en küçük ev ünitesi: ≤ 7,4 kW → 7,4 kW tek faz; ≤ 11 kW → 11 kW üç faz;
 * üstü → 22 kW üç faz. Araç kendi AC sınırından fazlasını almadığı için daha güçlü ünite evde şarjı hızlandırmaz.
 */
export function yeterliUnite(a: AracDetayi): { kw: number; faz: '1' | '3' } | undefined {
  const ac = aracAcMaks(a);
  if (ac === undefined) return undefined;
  return SURE_UNITELERI.find((u) => u.kw + 1e-9 >= ac && (u.faz === '3' || ac <= TEK_FAZ_SINIRI_KW + 1e-9)) ?? SURE_UNITELERI[SURE_UNITELERI.length - 1];
}

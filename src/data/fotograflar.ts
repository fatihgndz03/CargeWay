/**
 * Araç ve ürün fotoğrafları (site sahibinin kararı, 14 Aralık 2026: temsili görsel / çizim yerine gerçek fotoğraf,
 * birden fazla, tıklayınca büyüyen galeri). Kullanım sorumluluğu site sahibindedir.
 *
 * Fotoğraf ekleme:
 * 1. Dosyaları `src/assets/fotograflar/araclar/<araç-slug>/` (ürün için `urunler/<ürün-slug>/`) klasörüne koyun:
 *    `01.webp`, `02.webp` … (büyük görünüm, en fazla 1600 px) ve aynı adla `01-k.webp` … (küçük, ~720 px).
 *    Sıra dosya adına göredir; ilk fotoğraf kartta görünür.
 * 2. Aşağıdaki FOTO_KAYNAKLARI'na klasörün kaynağını yazın (ad, sayfa adresi, erişim tarihi).
 *    Kaynağı yazılmamış klasör sitede GÖSTERİLMEZ (fotoğrafın nereden geldiği her zaman belli olmalı).
 * Fotoğrafı olmayan araçta temsili görsel, üründe markasız çizim kalır.
 */
import type { Foto } from '../components/galeri/FotoGoruntuleyici';

export interface FotoKaynagi {
  /** Görünen ad, ör. "Peugeot Türkiye basın sitesi" */
  ad: string;
  url: string;
  /** Erişim tarihi (YYYY-AA-GG) */
  erisim: string;
}

/** Anahtar: `araclar/<slug>` veya `urunler/<slug>` */
export const FOTO_KAYNAKLARI: Record<string, FotoKaynagi> = {};

const DOSYALAR = import.meta.glob('../assets/fotograflar/*/*/*.{webp,jpg,jpeg,png}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

type Tur = 'araclar' | 'urunler';

/** Klasör → sıralı fotoğraflar (büyük + küçük eşleşmiş) */
const KLASORLER = (() => {
  const harita = new Map<string, { ad: string; buyuk?: string; kucuk?: string }[]>();
  for (const [yol, url] of Object.entries(DOSYALAR)) {
    const m = yol.match(/fotograflar\/(araclar|urunler)\/([^/]+)\/([^/]+?)(-k)?\.\w+$/);
    if (!m) continue;
    const [, tur, slug, ad, kucuk] = m;
    const anahtar = `${tur}/${slug}`;
    const liste = harita.get(anahtar) ?? [];
    let kayit = liste.find((x) => x.ad === ad);
    if (!kayit) {
      kayit = { ad };
      liste.push(kayit);
    }
    if (kucuk) kayit.kucuk = url;
    else kayit.buyuk = url;
    harita.set(anahtar, liste);
  }
  for (const liste of harita.values()) liste.sort((a, b) => a.ad.localeCompare(b.ad, 'en', { numeric: true }));
  return harita;
})();

/**
 * Bir aracın / ürünün fotoğrafları; kaynağı yazılmamışsa boş liste.
 * `baslik`: alt metin ve alt yazı (ör. "Renault Megane E-Tech"); birden fazla fotoğrafta sırası eklenir.
 */
export function fotograflar(tur: Tur, slug: string, baslik: string): Foto[] {
  const anahtar = `${tur}/${slug}`;
  const kaynak = FOTO_KAYNAKLARI[anahtar];
  const liste = KLASORLER.get(anahtar);
  if (!kaynak || !liste) return [];
  return liste
    .filter((x) => x.buyuk || x.kucuk)
    .map((x, i, tum) => ({
      src: (x.buyuk ?? x.kucuk)!,
      kucuk: x.kucuk ?? x.buyuk,
      alt: tum.length > 1 ? `${baslik} (${i + 1}/${tum.length})` : baslik,
      aciklama: baslik,
      kaynak: { ad: kaynak.ad, url: kaynak.url },
    }));
}

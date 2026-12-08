/**
 * Adım 41 — gövde rengi seçenekleri (yalnızca Blender modelinde). Nötr, yaygın araç renkleri; hiçbiri bir
 * markanın imza rengi olarak seçilmedi. Bu dosya three.js içermez: bileşen düğmeleri ana pakette çizebilsin.
 */
export const BOYA_RENKLERI = {
  titanyum: { renk: 0xb4b8bc, metal: 0.62, puruz: 0.3 },
  beyaz: { renk: 0xe9eaea, metal: 0.12, puruz: 0.28 },
  siyah: { renk: 0x141619, metal: 0.55, puruz: 0.26 },
  lacivert: { renk: 0x1d3150, metal: 0.6, puruz: 0.3 },
  yesil: { renk: 0x1e3a2c, metal: 0.6, puruz: 0.3 },
} as const;

export type BoyaRengi = keyof typeof BOYA_RENKLERI;
export type BoyaTanimi = { renk: number; metal: number; puruz: number };
export const BOYA_SIRASI = Object.keys(BOYA_RENKLERI) as BoyaRengi[];
export const VARSAYILAN_BOYA: BoyaRengi = 'titanyum';
/** Düğmedeki renk örneği (CSS) */
export const boyaCss = (r: BoyaRengi) => `#${BOYA_RENKLERI[r].renk.toString(16).padStart(6, '0')}`;

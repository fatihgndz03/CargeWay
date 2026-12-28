import { ARAC_DETAYLARI } from '../data/aracDetaylari';
import { MARKALAR } from '../data/araclar';
import { MAGAZA_URUNLERI } from '../data/magaza';

/** Seçili öğenin kısa adı. */
export function aracAdi(slug: string): string | undefined {
  const d = ARAC_DETAYLARI.find((x) => x.slug === slug);
  if (!d) return undefined;
  return `${MARKALAR.find((m) => m.slug === d.marka)?.ad ?? d.marka} ${d.gorunenModel ?? d.model}`;
}
export function urunAdi(slug: string): string | undefined {
  const u = MAGAZA_URUNLERI.find((x) => x.slug === slug);
  return u ? `${u.marka} ${u.model}` : undefined;
}

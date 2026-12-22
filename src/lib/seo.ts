import { useEffect } from 'react';

export const SITE_URL = 'https://cargeway.com';
export const DEFAULT_TITLE = 'CargeWay — Türkiye EV Şarj Haritası';
export const DEFAULT_DESCRIPTION =
  "CargeWay, Türkiye'deki elektrikli araç şarj istasyonlarını tek haritada bir araya getiren bilgi platformudur.";

/**
 * Hazır HTML üretilirken (src/entry-server.tsx) `useEffect` çalışmaz; sayfanın başlığı, açıklaması ve yapılandırılmış
 * verisi burada toplanır ve scripts/on-uretim.mjs tarafından <head> içine yazılır. Tarayıcı paketinde kullanılmaz.
 */
export const sunucuSeo = { baslik: '', aciklama: '', noindex: false, jsonLd: {} as Record<string, string> };
export function sunucuSeoSifirla() {
  Object.assign(sunucuSeo, { baslik: '', aciklama: '', noindex: false, jsonLd: {} });
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function removeMetaTag(attr: 'name' | 'property', key: string) {
  document.querySelector(`meta[${attr}="${key}"]`)?.remove();
}

/** Sayfa başlığı, açıklaması ve sosyal medya (Open Graph / Twitter) etiketlerini ayarlar. */
export function applySeo(title: string, description: string) {
  document.title = title;
  setMetaTag('name', 'description', description);
  setMetaTag('property', 'og:title', title);
  setMetaTag('property', 'og:description', description);
  setMetaTag('name', 'twitter:title', title);
  setMetaTag('name', 'twitter:description', description);
}

/** Bileşen ekrandayken başlık/açıklamayı ayarlar. `noindex` arama motorlarına sayfayı dizine eklememesini söyler. */
export function useSeo(title: string, description: string = DEFAULT_DESCRIPTION, opts?: { noindex?: boolean }) {
  const noindex = opts?.noindex ?? false;
  if (import.meta.env.SSR) Object.assign(sunucuSeo, { baslik: title, aciklama: description, noindex });
  useEffect(() => {
    applySeo(title, description);
    if (noindex) setMetaTag('name', 'robots', 'noindex');
    return () => {
      if (noindex) removeMetaTag('name', 'robots');
    };
  }, [title, description, noindex]);
}

/** Geçerli adrese göre canonical ve og:url etiketlerini günceller. */
export function applyCanonical(pathname: string) {
  const url = `${SITE_URL}${pathname === '/' ? '/' : pathname.replace(/\/+$/, '')}`;
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = url;
  setMetaTag('property', 'og:url', url);
}

/** Dil sürümleri için <link rel="alternate" hreflang> etiketlerini yazar (x-default = Türkçe). */
export function applyAlternates(alternates: { hreflang: string; path: string }[], varsayilan: string) {
  document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  const ekle = (hreflang: string, path: string) => {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = hreflang;
    link.href = `${SITE_URL}${path === '/' ? '/' : path.replace(/\/+$/, '')}`;
    document.head.appendChild(link);
  };
  alternates.forEach((a) => ekle(a.hreflang, a.path));
  ekle('x-default', varsayilan);
}

/**
 * Sayfaya JSON-LD yapılandırılmış veri ekler; bileşen ekrandan çıkınca kaldırır.
 * Yalnızca kaynaklı alanlar verilmelidir (uydurma / çıkarım değer yazılmaz).
 */
export function useJsonLd(id: string, veri: Record<string, unknown> | null) {
  const json = veri ? JSON.stringify(veri) : null;
  if (import.meta.env.SSR && json) sunucuSeo.jsonLd[id] = json;
  useEffect(() => {
    if (!json) return;
    document.getElementById(id)?.remove(); // hazır HTML'deki aynı veri
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    el.textContent = json;
    document.head.appendChild(el);
    return () => el.remove();
  }, [id, json]);
}

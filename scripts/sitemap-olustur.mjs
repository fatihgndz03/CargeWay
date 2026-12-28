#!/usr/bin/env node
/**
 * dist/sitemap.xml üretir. `npm run build` sonrasında otomatik çalışır.
 *
 * - Sabit sayfalar her zaman eklenir.
 * - VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY tanımlıysa (Netlify ortamı),
 *   Supabase'deki gerçek (is_sample = false) istasyonların /istasyon/:slug sayfaları da eklenir.
 * - Supabase'e ulaşılamazsa derleme BOZULMAZ; yalnızca sabit sayfalarla devam edilir.
 * - Fotoğraflı araç sayfalarına ilk 1–4 fotoğrafın tam adresi `<image:image>` olarak eklenir (19 Aralık 2026).
 * - "Çok Yakında" modunda (VITE_SHOW_COMING_SOON=true) yalnızca ana sayfa eklenir.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';

const SITE = (process.env.SITE_URL || 'https://cargeway.com').replace(/\/+$/, '');
// Rehber adresleri src/data/rehberler.ts içindeki `slug: '...'` satırlarından otomatik okunur.
const REHBER_YOLLARI = [
  ...readFileSync(new URL('../src/data/rehberler.ts', import.meta.url), 'utf8').matchAll(/^\s+slug: '([a-z0-9-]+)',$/gm),
].map((m) => `/rehber/${m[1]}`);
// Mağaza ürün sayfaları src/data/magaza.ts içindeki `slug: '...'` satırlarından okunur (üç dilde).
const URUN_YOLLARI = [
  ...readFileSync(new URL('../src/data/magaza.ts', import.meta.url), 'utf8').matchAll(/^\s+slug: '([a-z0-9-]+)',$/gm),
].map((m) => `/urunler/${m[1]}`);
// Araç sayfaları src/data/aracDetaylari.ts içindeki `slug: "..."` satırlarından okunur (üç dilde; 10 Aralık 2026).
// Ford sürümleri yardımcı işlevle tanımlı: `fordSurumu('Explorer', '125', …)` → /araclar/ford-explorer-125 (15 Aralık 2026).
const ARAC_KAYNAK = readFileSync(new URL('../src/data/aracDetaylari.ts', import.meta.url), 'utf8');
const ARAC_YOLLARI = [
  ...[...ARAC_KAYNAK.matchAll(/^\s+slug: "([a-z0-9-]+)",$/gm)].map((m) => m[1]),
  ...[...ARAC_KAYNAK.matchAll(/^\s+fordSurumu\('(\w+)', '(\d+)'/gm)].map((m) => `ford-${m[1].toLowerCase()}-${m[2]}`),
].map((s) => `/araclar/${s}`);
// Marka sayfaları: src/data/araclar.ts → MARKALAR (üç dilde; 22 Aralık 2026)
const MARKA_YOLLARI = [
  ...readFileSync(new URL('../src/data/araclar.ts', import.meta.url), 'utf8').matchAll(/^\s+\{ slug: "([a-z0-9-]+)", ad:/gm),
].map((m) => `/araclar/marka/${m[1]}`);
const STATIC_PATHS = ['/', '/sarj-haritasi', '/araclar', '/araclar/sarj-tablosu', ...MARKA_YOLLARI, ...ARAC_YOLLARI, '/gunes-enerjisi', '/sarj-unitesi-kurulumu', '/is-ortagi-ol', '/rehber', ...REHBER_YOLLARI, '/urunler', ...URUN_YOLLARI, '/kvkk', '/iletisim', '/gizlilik', '/cerezler', '/kullanim-kosullari'];
// Sitenin bilinen tüm adresleri (beş dilde — ES / DE 28 Aralık 2026; sitemap'te olmayan EN / AZ sayfaları dahil). scripts/on-uretim.mjs bunları dosya
// olarak yazar; dosyası olmayan adres 404 durum koduyla dist/404.html döner (27 Aralık 2026).
// Karşılaştırma sayfaları (28 Aralık 2026): içerik adresteki seçime bağlı, noindex → sitemap'te yok, uygulama kabuğuyla sunulur
const KARSILASTIRMA_YOLLARI = ['/araclar/karsilastir', '/urunler/karsilastir'];
const BILINEN_YOLLAR = ['', '/en', '/az', '/es', '/de'].flatMap((onek) => [...STATIC_PATHS, ...KARSILASTIRMA_YOLLARI].map((p) => (p === '/' ? onek || '/' : `${onek}${p}`)));
// İngilizce ve Azerbaycanca sürümü olan sayfalar
for (const dil of ['en', 'az', 'es', 'de']) {
  for (const p of ['/', '/araclar', '/araclar/sarj-tablosu', ...MARKA_YOLLARI, ...ARAC_YOLLARI, '/gunes-enerjisi', '/sarj-unitesi-kurulumu', '/urunler', ...URUN_YOLLARI, '/kvkk', '/iletisim']) STATIC_PATHS.push(p === '/' ? `/${dil}` : `/${dil}${p}`);
}

// Araç fotoğrafları (19 Aralık 2026): kaynağı `src/data/fotograflar.ts` → FOTO_KAYNAKLARI'na yazılmış klasörlerin
// `01.webp` … dosyaları. Vite dosya adlarına içerik özeti eklediği için dist/assets içinde aynı baytlı dosya aranır.
// Büyük görseller (`-k` küçükleri değil): ana kaynağın önek taşımayan dosyaları (`01.webp`) ve girdide `ek` tanımlıysa o
// önekli dosyalar (`i01.webp`; adım 50). Sıra ve ilk 4 seçimi sayfadaki galeri / JSON-LD `image` ile aynı (`fotograflar()`).
const FOTO_KAYNAK = readFileSync(new URL('../src/data/fotograflar.ts', import.meta.url), 'utf8');
// Ürün sayfaları da (odak planı adım 53, 20 Aralık 2026): `urunler/<slug>` klasörleri aynı kuralla.
const FOTO_KOK = new URL('../src/assets/fotograflar/', import.meta.url);
/** FOTO_KAYNAKLARI girdisindeki `ek: { onek: '…' }` öneki (yoksa null). */
function ekOnek(tur, slug) {
  const bas = FOTO_KAYNAK.indexOf(`'${tur}/${slug}': {`);
  if (bas < 0) return null;
  const son = FOTO_KAYNAK.indexOf('\n  },', bas);
  const m = FOTO_KAYNAK.slice(bas, son < 0 ? undefined : son).match(/onek: '([a-z]+)'/);
  return m ? m[1] : null;
}
function fotoKlasoru(tur, slug) {
  if (FOTO_KAYNAK.includes(`'${tur}/${slug}': {`)) return `${tur}/${slug}`;
  if (tur !== 'araclar') return null;
  for (const m of FOTO_KAYNAK.matchAll(/fordSurumleri\('([a-z0-9-]+)', \[([^\]]*)\]/g)) {
    const surumler = [...m[2].matchAll(/'(\d+)'/g)].map((x) => x[1]);
    if (surumler.some((s) => `${m[1]}-${s}` === slug)) return `araclar/${m[1]}`;
  }
  return null;
}
let distVarliklari = null;
function distAdresi(kaynakDosya) {
  if (!distVarliklari) {
    distVarliklari = existsSync('dist/assets')
      ? readdirSync('dist/assets').filter((f) => /\.(webp|jpe?g|png)$/.test(f)).map((f) => ({ f, boy: statSync(`dist/assets/${f}`).size }))
      : [];
  }
  const bayt = readFileSync(kaynakDosya);
  const ad = kaynakDosya.pathname.split('/').pop().replace(/\.[a-z]+$/, '');
  const eslesen = distVarliklari.find(
    (d) => d.boy === bayt.length && d.f.startsWith(`${ad}-`) && readFileSync(`dist/assets/${d.f}`).equals(bayt)
  );
  return eslesen ? `${SITE}/assets/${eslesen.f}` : null;
}
function sayfaFotolari(path) {
  const m = path.match(/^(?:\/(?:en|az|es|de))?\/(araclar|urunler)\/([a-z0-9-]+)$/);
  if (!m) return [];
  const [, tur, slug] = m;
  const klasor = fotoKlasoru(tur, slug);
  if (!klasor) return [];
  const dizin = new URL(`${klasor}/`, FOTO_KOK);
  if (!existsSync(dizin)) return [];
  const onek = ekOnek(tur, slug);
  return readdirSync(dizin)
    .filter((f) => /^\d\d\.(webp|jpe?g|png)$/.test(f) || (onek && new RegExp(`^${onek}\\d\\d\\.(webp|jpe?g|png)$`).test(f)))
    .sort((a, b) => a.replace(/\.\w+$/, '').localeCompare(b.replace(/\.\w+$/, ''), 'en', { numeric: true }))
    .slice(0, 4)
    .map((f) => distAdresi(new URL(f, dizin)))
    .filter(Boolean);
}

function xmlEscape(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function stationEntries() {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  try {
    const { createClient } = await import('@supabase/supabase-js');
    const db = createClient(url, key, { auth: { persistSession: false } });
    const out = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db
        .from('stations')
        .select('slug, updated_at')
        .eq('is_sample', false)
        .order('slug')
        .range(from, from + 999);
      if (error) throw error;
      out.push(...data.map((r) => ({ path: `/istasyon/${r.slug}`, lastmod: r.updated_at?.slice(0, 10) })));
      if (data.length < 1000) break;
    }
    return out;
  } catch (e) {
    console.warn(`sitemap: istasyonlar alınamadı, yalnızca sabit sayfalar eklenecek (${e.message ?? e})`);
    return [];
  }
}

async function main() {
  mkdirSync(new URL('../node_modules/', import.meta.url), { recursive: true });
  writeFileSync(new URL('../node_modules/.cargeway-yollar.json', import.meta.url), JSON.stringify(BILINEN_YOLLAR));
  const comingSoon = process.env.VITE_SHOW_COMING_SOON === 'true';
  const entries = comingSoon
    ? [{ path: '/' }]
    : [...STATIC_PATHS.map((path) => ({ path, images: sayfaFotolari(path) })), ...(await stationEntries())];

  const body = entries
    .map(
      (e) =>
        `  <url><loc>${xmlEscape(SITE + e.path)}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}${(e.images ?? [])
          .map((u) => `<image:image><image:loc>${xmlEscape(u)}</image:loc></image:image>`)
          .join('')}</url>`
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${body}\n</urlset>\n`;

  if (!existsSync('dist')) mkdirSync('dist');
  writeFileSync('dist/sitemap.xml', xml);
  const gorsel = entries.reduce((n, e) => n + (e.images?.length ?? 0), 0);
  console.log(`sitemap: ${entries.length} adres, ${gorsel} fotoğraf yazıldı → dist/sitemap.xml`);
}

main();

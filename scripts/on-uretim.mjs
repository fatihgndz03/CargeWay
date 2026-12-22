#!/usr/bin/env node
/**
 * Hazır HTML üretimi (site sahibinin onayı, 22 Aralık 2026). `npm run build` içinde sitemap'ten sonra çalışır.
 *
 * - dist/app.html: boş uygulama kabuğu (istasyon sayfaları, harita ve bilinmeyen adresler buna düşer; vercel.json, _redirects).
 * - Sitemap'teki her sayfa için dist/<yol>/index.html: sayfanın içeriği, kendi başlığı, açıklaması, canonical / hreflang,
 *   yapılandırılmış verisi ve paylaşım görseli (araç / ürün sayfasında ilk fotoğraf).
 * - BAKIM MODU: canlı derlemede (VERCEL_ENV / CONTEXT = production) bakım açıksa sayfa içeriği ÜRETİLMEZ; kapalı sitenin
 *   içeriği HTML'den okunamasın. Bakım kapanınca kendiliğinden çalışır. Kararı src/lib/config.ts ile aynı değerler verir.
 */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { build } from 'vite';

const SITE = 'https://cargeway.com';
copyFileSync('dist/index.html', 'dist/app.html');

const ayar = process.env.VITE_SHOW_COMING_SOON;
const canli = process.env.VERCEL_ENV === 'production' || process.env.CONTEXT === 'production';
const bakim = !/const CANLI_BAKIM_MODU = false;/.test(readFileSync('src/lib/config.ts', 'utf8'));
if (ayar === 'true' || (ayar !== 'false' && canli && bakim)) {
  console.log('ön üretim: bakım modu açık, sayfa içerikleri HTML\'e yazılmadı');
  process.exit(0);
}

const GECICI = 'node_modules/.cargeway-ssr';
await build({ logLevel: 'warn', build: { ssr: 'src/entry-server.tsx', outDir: GECICI, emptyOutDir: true, copyPublicDir: false } });
const { render } = await import(pathToFileURL(resolve(GECICI, 'entry-server.js')).href);

const kabuk = readFileSync('dist/app.html', 'utf8');
const kacir = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const tamAdres = (p) => `${SITE}${p === '/' ? '/' : p.replace(/\/+$/, '')}`;
const OG_DIL = { tr: 'tr_TR', en: 'en_US', az: 'az_AZ' };
/** Leaflet tarayıcı ister: harita sayfasının yalnızca başlığı / açıklaması yazılır, içeriği tarayıcıda oluşur. */
const GOVDESIZ = new Set(['/sarj-haritasi']);

function degistir(html, desen, yeni) {
  if (!desen.test(html)) throw new Error(`ön üretim: index.html içinde bulunamadı: ${desen}`);
  return html.replace(desen, () => yeni);
}
function sayfaHtml(yol, { html, seo, dil, alternatifler }, gorsel) {
  const b = kacir(seo.baslik);
  const a = kacir(seo.aciklama);
  let s = degistir(kabuk, /<html lang="tr">/, `<html lang="${dil}">`);
  s = degistir(s, /<title>[\s\S]*?<\/title>/, `<title>${b}</title>`);
  s = degistir(s, /<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${a}" />`);
  s = degistir(s, /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/, `<meta property="og:title" content="${b}" />`);
  s = degistir(s, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/, `<meta property="og:description" content="${a}" />`);
  s = degistir(s, /<meta\s+property="og:locale"\s+content="[^"]*"\s*\/>/, `<meta property="og:locale" content="${OG_DIL[dil]}" />`);
  if (gorsel) {
    s = degistir(s, /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/, `<meta property="og:image" content="${kacir(gorsel)}" />`);
    s = degistir(s, /\s*<meta\s+property="og:image:width"[^>]*>\s*<meta\s+property="og:image:height"[^>]*>/, '');
    s = degistir(s, /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/, `<meta property="og:image:alt" content="${b}" />`);
    s = degistir(s, /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/, `<meta name="twitter:image" content="${kacir(gorsel)}" />`);
  }
  const ek = [
    `<meta name="twitter:title" content="${b}" />`,
    `<meta name="twitter:description" content="${a}" />`,
    `<meta property="og:url" content="${tamAdres(yol)}" />`,
    `<link rel="canonical" href="${tamAdres(yol)}" />`,
    ...alternatifler.map((x) => `<link rel="alternate" hreflang="${x.hreflang}" href="${tamAdres(x.path)}" />`),
    ...(seo.noindex ? ['<meta name="robots" content="noindex" />'] : []),
    ...Object.entries(seo.jsonLd).map(([id, j]) => `<script type="application/ld+json" id="${id}">${j.replace(/</g, '\\u003c')}</script>`),
  ];
  s = degistir(s, /<\/head>/, `  ${ek.join('\n    ')}\n  </head>`);
  if (html) s = degistir(s, /<div id="root"><\/div>/, `<div id="root" data-yol="${yol}">${html}</div>`);
  return s;
}

const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
let n = 0;
for (const [, girdi] of sitemap.matchAll(/<url>(.*?)<\/url>/g)) {
  const yol = girdi.match(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/)[1] || '/';
  if (yol.startsWith('/istasyon/')) continue; // canlı veri: tarayıcıda yüklenir
  const gorsel = girdi.match(/<image:loc>([^<]+)</)?.[1];
  let r;
  try {
    r = await render(yol, GOVDESIZ.has(yol));
  } catch (e) {
    throw new Error(`ön üretim: ${yol} üretilemedi`, { cause: e });
  }
  if (!r.seo.baslik) throw new Error(`ön üretim: ${yol} başlıksız`);
  if (GOVDESIZ.has(yol)) r = { ...r, html: '' };
  const dizin = yol === '/' ? 'dist' : `dist${yol}`;
  mkdirSync(dizin, { recursive: true });
  writeFileSync(`${dizin}/index.html`, sayfaHtml(yol, r, gorsel));
  n++;
}
rmSync(GECICI, { recursive: true, force: true });
console.log(`ön üretim: ${n} sayfa hazır HTML olarak yazıldı`);

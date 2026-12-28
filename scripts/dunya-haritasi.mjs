/**
 * Dil seçicideki küçük dünya küresinin dokusunu üretir → public/dunya.svg
 * Kaynak: Natural Earth 1:110m kara verisi (kamu malı), world-atlas paketi (ISC) üzerinden.
 * Eş dikdörtgen izdüşüm, 2:1 (360° × 180°). Paketler projeye eklenmez; bir kez çalıştırmak için:
 *   mkdir /tmp/dunya && cd /tmp/dunya && npm i world-atlas@2 topojson-client topojson-simplify d3-geo
 *   node scripts/dunya-haritasi.mjs /tmp/dunya/node_modules
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

const nm = process.argv[2];
if (!nm) throw new Error('node_modules klasörünü verin');
const req = createRequire(join(nm, 'x.js'));
const { feature } = req('topojson-client');
const { geoEquirectangular, geoPath } = req('d3-geo');
const { presimplify, simplify, filter, filterWeight, quantile } = req('topojson-simplify');
// Küre en fazla ~20 px çizildiği için ayrıntı sadeleştirilir, küçük adalar atılır (dosya birkaç KB kalır).
let topo = presimplify(req('world-atlas/land-110m.json'));
topo = simplify(topo, quantile(topo, 0.35));
topo = filter(topo, filterWeight(topo, 4));
const land = feature(topo, topo.objects.land);

const G = 256;
const Y = 128;
const proj = geoEquirectangular().scale(G / (2 * Math.PI)).translate([G / 2, Y / 2]);
const d = geoPath(proj, null).digits(0)(land);
const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${G} ${Y}" width="${G}" height="${Y}">` +
  `<defs><linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e40af"/><stop offset=".5" stop-color="#2563eb"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient>` +
  `<linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e5e7eb"/><stop offset=".14" stop-color="#4d7c0f"/><stop offset=".38" stop-color="#a16207"/><stop offset=".5" stop-color="#15803d"/><stop offset=".62" stop-color="#a16207"/><stop offset=".85" stop-color="#4d7c0f"/><stop offset=".9" stop-color="#e5e7eb"/></linearGradient></defs>` +
  `<rect width="${G}" height="${Y}" fill="url(#o)"/><path fill="url(#k)" d="${d}"/></svg>`;
writeFileSync(new URL('../public/dunya.svg', import.meta.url), svg);
console.log('public/dunya.svg', svg.length, 'bayt');

// Adım 101: telefonda (390 px) dokunma alanı (≥ 44 × 44 px) ve metin kontrastı (WCAG AA) ölçümü.
// Kullanım: önce `npm run build && npx vite preview --port 4173`, sonra
//   node scripts/kontrol/dokunma-kontrast.mjs [http://localhost:4173] [koyu|acik]
import { createRequire } from 'node:module';
// Playwright projede bağımlılık değil; ortamda kurulu olanı kullanır.
const { chromium } = createRequire(import.meta.url)('playwright');

const TABAN = process.argv[2] || 'http://localhost:4173';
const TEMA = process.argv[3] || 'koyu';
const SAYFALAR = ['/', '/araclar', '/araclar/kia-ev6', '/urunler', '/urunler/sigen-ev-ac-charger-2', '/gunes-enerjisi', '/sarj-unitesi-kurulumu', '/araclar/karsilastir?s=kia-ev6,kia-ev9'];

const tarayici = await chromium.launch();
const sayfa = await tarayici.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: TEMA === 'acik' ? 'light' : 'dark' });
let toplamKucuk = 0, toplamKontrast = 0;
for (const yol of SAYFALAR) {
  await sayfa.goto(TABAN + yol, { waitUntil: 'networkidle' });
  const sonuc = await sayfa.evaluate(() => {
    const gorunur = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
    // Etkin dokunma alanı: öğenin kutusu ya da ::before / ::after ile büyütülmüş alanı (dokunma-alani sınıfı)
    const alan = (el) => {
      const r = el.getBoundingClientRect(); let w = r.width, h = r.height;
      for (const ps of ['::before', '::after']) {
        const s = getComputedStyle(el, ps);
        if (s.content !== 'none' && s.position === 'absolute') {
          const pw = parseFloat(s.width), ph = parseFloat(s.height);
          if (!Number.isNaN(pw)) w = Math.max(w, pw); if (!Number.isNaN(ph)) h = Math.max(h, ph);
          const ins = parseFloat(s.top);
          if (!Number.isNaN(ins) && ins < 0) { h = Math.max(h, r.height - 2 * ins); w = Math.max(w, r.width - 2 * parseFloat(s.left || '0')); }
        }
      }
      return [Math.round(w), Math.round(h)];
    };
    const kucuk = [];
    for (const el of document.querySelectorAll('a[href], button, input, select, summary, [role="button"]')) {
      if (!gorunur(el)) continue;
      // Metin içi bağlantılar (paragraf içinde) WCAG 2.5.8 istisnası
      if (el.tagName === 'A' && el.closest('p, li p, td') && !el.querySelector('img,svg')) continue;
      const [w, h] = alan(el);
      if (w < 44 || h < 44) kucuk.push(`${el.tagName.toLowerCase()} ${Math.round(w)}×${Math.round(h)} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30)}"`);
    }
    // Kontrast
    const rgb = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
    const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const zemin = (el) => { let e = el; const katman = []; while (e) { const c = rgb(getComputedStyle(e).backgroundColor); if (getComputedStyle(e).backgroundImage !== 'none' && !katman.length) return null; if (c && c.a > 0) { katman.push(c); if (c.a >= 1) break; } e = e.parentElement; } let z = { r: 255, g: 255, b: 255 }; for (const c of katman.reverse()) z = { r: c.r * c.a + z.r * (1 - c.a), g: c.g * c.a + z.g * (1 - c.a), b: c.b * c.a + z.b * (1 - c.a) }; return z; };
    const dusuk = new Map();
    const yuruyucu = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = yuruyucu.nextNode())) {
      const t = n.textContent.trim(); if (t.length < 2) continue;
      const el = n.parentElement; if (!el || !gorunur(el)) continue;
      const s = getComputedStyle(el); if (parseFloat(s.opacity) === 0) continue;
      const on = rgb(s.color); const z = zemin(el); if (!on || !z) continue;
      const onK = { r: on.r * on.a + z.r * (1 - on.a), g: on.g * on.a + z.g * (1 - on.a), b: on.b * on.a + z.b * (1 - on.a) };
      const L1 = lum(onK), L2 = lum(z); const oran = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
      const px = parseFloat(s.fontSize), kalin = parseInt(s.fontWeight) >= 700;
      const buyuk = px >= 24 || (kalin && px >= 18.66);
      const esik = buyuk ? 3 : 4.5;
      if (oran < esik) { const k = `${s.color} / ${Math.round(oran * 100) / 100}`; if (!dusuk.has(k)) dusuk.set(k, `${oran.toFixed(2)} (${esik}) ${s.color} "${t.slice(0, 30)}"`); }
    }
    return { kucuk: [...new Set(kucuk)], dusuk: [...dusuk.values()] };
  });
  toplamKucuk += sonuc.kucuk.length; toplamKontrast += sonuc.dusuk.length;
  console.log(`\n== ${yol} — küçük dokunma alanı: ${sonuc.kucuk.length}, düşük kontrast: ${sonuc.dusuk.length}`);
  for (const x of sonuc.kucuk.slice(0, 40)) console.log('  [alan] ' + x);
  for (const x of sonuc.dusuk.slice(0, 40)) console.log('  [kontrast] ' + x);
}
console.log(`\nTOPLAM (${TEMA}): küçük alan ${toplamKucuk}, düşük kontrast ${toplamKontrast}`);
await tarayici.close();

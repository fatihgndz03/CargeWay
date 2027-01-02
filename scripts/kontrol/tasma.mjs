// Adım 108 (2 Ocak 2027): sayfa taşması ve konsol hatası kontrolü, sabit (fixed / sticky) öğeler dahil.
// Sabit üst / alt çubuk sayfanın scrollWidth değerini büyütmediği için eski ölçümde görünmüyordu (1 Ocak'taki menü
// düğmesi taşması); bu betik her görünür sabit öğenin (ve içindeki öğelerin) sağ kenarını innerWidth ile karşılaştırır.
// Kullanım: önce `npm run build && npx vite preview --port 4173`, sonra
//   node scripts/kontrol/tasma.mjs [http://localhost:4173] [/yol1,/yol2,...]
// Genişlikler 1366 / 1024 / 390 / 360 px, temalar koyu / açık. Sorun varsa çıkış kodu 1.
import { createRequire } from 'node:module';
// Playwright projede bağımlılık değil; ortamda kurulu olanı kullanır.
const { chromium } = createRequire(import.meta.url)('playwright');

const TABAN = process.argv[2] || 'http://localhost:4173';
const SAYFALAR = process.argv[3]
  ? process.argv[3].split(',')
  : ['/', '/araclar', '/araclar/kia-ev6', '/urunler', '/gunes-enerjisi', '/sarj-unitesi-kurulumu', '/harita', '/en/araclar', '/az/urunler'];
const GENISLIKLER = [1366, 1024, 390, 360];
const TEMALAR = ['dark', 'light'];

const tarayici = await chromium.launch();
let sorun = 0;
for (const tema of TEMALAR) {
  for (const w of GENISLIKLER) {
    const mobil = w < 640;
    const baglam = await tarayici.newContext({ viewport: { width: w, height: mobil ? 844 : 900 }, isMobile: mobil, hasTouch: mobil, colorScheme: tema });
    const sayfa = await baglam.newPage();
    const hatalar = [];
    sayfa.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text().slice(0, 160)); });
    sayfa.on('pageerror', (e) => hatalar.push(String(e).slice(0, 160)));
    for (const yol of SAYFALAR) {
      hatalar.length = 0;
      await sayfa.goto(TABAN + yol, { waitUntil: 'networkidle' });
      await sayfa.waitForTimeout(300);
      const s = await sayfa.evaluate(() => {
        const iw = window.innerWidth;
        const tasan = [];
        const gorunur = (el) => { const r = el.getBoundingClientRect(); const st = getComputedStyle(el); return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none'; };
        for (const el of document.querySelectorAll('body *')) {
          const pos = getComputedStyle(el).position;
          if (pos !== 'fixed' && pos !== 'sticky') continue;
          if (!gorunur(el)) continue;
          // Sabit öğenin kendisi ve görünür çocukları (ör. üst çubuktaki menü düğmesi)
          for (const c of [el, ...el.querySelectorAll('a, button, img, svg, span, input')]) {
            if (!gorunur(c)) continue;
            const r = c.getBoundingClientRect();
            // Kaydırılabilir bir kap içindeyse (yatay liste) kabın kendisi ölçülür
            let kirpili = false;
            for (let p = c.parentElement; p && p !== el.parentElement; p = p.parentElement) {
              if (getComputedStyle(p).overflowX !== 'visible') { kirpili = true; break; }
            }
            if (c !== el && kirpili) continue;
            if (r.right > iw + 1 || r.left < -1) {
              tasan.push(`${c.tagName.toLowerCase()}${c.getAttribute('aria-label') ? `[${c.getAttribute('aria-label').slice(0, 24)}]` : ''} ${Math.round(r.left)}–${Math.round(r.right)}`);
            }
          }
        }
        return { sw: document.documentElement.scrollWidth, iw, tasan: [...new Set(tasan)].slice(0, 5) };
      });
      const satir = [];
      if (s.sw > s.iw + 1) satir.push(`yatay taşma ${s.sw} > ${s.iw}`);
      if (s.tasan.length) satir.push(`sabit öğe dışarıda: ${s.tasan.join('; ')}`);
      if (hatalar.length) satir.push(`konsol: ${[...new Set(hatalar)].slice(0, 3).join(' | ')}`);
      if (satir.length) { sorun++; console.log(`✗ ${tema} ${w}px ${yol}: ${satir.join(' · ')}`); }
    }
    await baglam.close();
  }
}
await tarayici.close();
console.log(sorun ? `${sorun} sorun` : `Sorun yok (${SAYFALAR.length} sayfa × ${GENISLIKLER.length} genişlik × ${TEMALAR.length} tema)`);
process.exit(sorun ? 1 : 0);

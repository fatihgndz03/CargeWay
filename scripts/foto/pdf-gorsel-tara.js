window.__pdf = new Uint8Array(await (await fetch(location.href)).arrayBuffer());
{ const b = window.__pdf; let s = ''; for (let i = 0; i < b.length; i += 65536) s += String.fromCharCode.apply(null, b.subarray(i, i + 65536));
  const imgs = []; const re = /<<((?:(?!>>\s*stream)[\s\S]){0,800}?\/Subtype\s*\/Image[\s\S]{0,800}?)>>\s*stream\r?\n/g; let m;
  while ((m = re.exec(s))) { const d = m[1], start = re.lastIndex, end = s.indexOf('endstream', start);
    imgs.push({ start, end, w: +(d.match(/\/Width\s+(\d+)/) || [])[1], h: +(d.match(/\/Height\s+(\d+)/) || [])[1], f: (d.match(/\/Filter\s*\/?\[?\s*\/(\w+)/) || [])[1], cs: (d.match(/\/ColorSpace\s*\/(\w+)/) || [])[1] || '?' }); }
  window.__imgs = imgs; }
window.__bitmap = async (i) => { const x = window.__imgs[i]; return await createImageBitmap(new Blob([window.__pdf.subarray(x.start, x.end)], { type: 'image/jpeg' })); };
window.__b64 = async (bl) => { const u = new Uint8Array(await bl.arrayBuffer()); let s = ''; for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode.apply(null, u.subarray(k, k + 32768)); return btoa(s); };
window.__sayfa = async (idx, W = 200, H = 130, cols = 6) => {
  const rows = Math.ceil(idx.length / cols); const c = new OffscreenCanvas(cols * W, rows * (H + 18)); const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.font = 'bold 14px sans-serif';
  for (let k = 0; k < idx.length; k++) { const x = (k % cols) * W, y = Math.floor(k / cols) * (H + 18);
    try { const bm = await window.__bitmap(idx[k]); const r = Math.min((W - 4) / bm.width, H / bm.height); g.drawImage(bm, x + 2, y + 18, bm.width * r, bm.height * r); } catch (e) { g.fillStyle = 'red'; g.fillText('hata', x + 5, y + 60); }
    g.fillStyle = '#c00'; g.fillText('#' + idx[k], x + 4, y + 14); }
  return await window.__b64(await c.convertToBlob({ type: 'image/jpeg', quality: 0.55 })); };
window.__disa = async (i, W = 1600) => { const bm = await window.__bitmap(i); const r = Math.min(1, W / bm.width);
  const c = new OffscreenCanvas(Math.round(bm.width * r), Math.round(bm.height * r)); c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
  let q = 0.82, bl; do { bl = await c.convertToBlob({ type: 'image/webp', quality: q }); q -= 0.08; } while (bl.size > 175000 && q > 0.3);
  return 'IMG:' + await window.__b64(bl) + ':END'; };
// CMYK JPEG'ler tarayıcıda negatif çıkar: __disaT renkleri ters çevirip webp döndürür (16 Aralık 2026).
window.__disaT = async (i, W = 1600) => { const bm = await window.__bitmap(i); const r = Math.min(1, W / bm.width);
  const c = new OffscreenCanvas(Math.round(bm.width * r), Math.round(bm.height * r)); const g = c.getContext('2d'); g.drawImage(bm, 0, 0, c.width, c.height);
  if (window.__imgs[i].cs === 'DeviceCMYK') { const d = g.getImageData(0, 0, c.width, c.height); const a = d.data; for (let k = 0; k < a.length; k += 4) { a[k] = 255 - a[k]; a[k + 1] = 255 - a[k + 1]; a[k + 2] = 255 - a[k + 2]; } g.putImageData(d, 0, 0); }
  let q = 0.82, bl; do { bl = await c.convertToBlob({ type: 'image/webp', quality: q }); q -= 0.08; } while (bl.size > 175000 && q > 0.3);
  return 'IMG:' + await window.__b64(bl) + ':END'; };
window.__ham = (i, p = 0, P = 170000) => { const x = window.__imgs[i]; const u = window.__pdf.subarray(x.start + p * P, Math.min(x.end, x.start + (p + 1) * P)); let s = ''; for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode.apply(null, u.subarray(k, k + 32768)); const r = 'RAW' + i + '_' + p + ':' + btoa(s) + ':END'; return r + ' '.repeat(Math.max(0, 110000 - r.length)); };
window.__parca = (i) => Math.ceil((window.__imgs[i].end - window.__imgs[i].start) / 170000);
// Filtresi [/FlateDecode /DCTDecode] olan görseller (Kia EV6 / EV9 föyleri, 17 Aralık 2026): önce tarayıcının
// DecompressionStream('deflate') ile açılıp sonra JPEG olarak çizilir; CMYK ise renkler ters çevrilir. /Length kullanılır.
window.__disaK = async (i, W = 1600) => { const x = window.__imgs[i];
  let s = ''; for (let k = Math.max(0, x.start - 900); k < x.start; k++) s += String.fromCharCode(window.__pdf[k]);
  const L = [...s.matchAll(/\/Length\s+(\d+)/g)].pop(); const u = window.__pdf.subarray(x.start, L ? x.start + +L[1] : x.end);
  const j = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  const bm = await createImageBitmap(new Blob([j], { type: 'image/jpeg' })); const r = Math.min(1, W / bm.width);
  const c = new OffscreenCanvas(Math.round(bm.width * r), Math.round(bm.height * r)); const g = c.getContext('2d'); g.drawImage(bm, 0, 0, c.width, c.height);
  if (x.cs === 'DeviceCMYK') { const d = g.getImageData(0, 0, c.width, c.height); const a = d.data; for (let k = 0; k < a.length; k += 4) { a[k] = 255 - a[k]; a[k + 1] = 255 - a[k + 1]; a[k + 2] = 255 - a[k + 2]; } g.putImageData(d, 0, 0); }
  let q = 0.82, bl; do { bl = await c.convertToBlob({ type: 'image/webp', quality: q }); q -= 0.08; } while (bl.size > 175000 && q > 0.3);
  return 'IMG:' + await window.__b64(bl) + ':END'; };
window.__aday = window.__imgs.map((x, i) => [x, i]).filter(([x]) => x.f === 'DCTDecode' && x.w >= 900 && x.cs !== 'DeviceGray').map(([, i]) => i);
const n = window.__aday.length;
const __r = 'CMYK:' + window.__aday.filter(i => window.__imgs[i].cs === 'DeviceCMYK').join(',') + ' MB ' + (window.__pdf.length / 1e6).toFixed(1) + ' resim ' + window.__imgs.length + ' aday ' + n + ' IMG:' + await window.__sayfa(window.__aday.slice(0, 48)) + ':END';
__r + ' '.repeat(Math.max(0, 110000 - __r.length))

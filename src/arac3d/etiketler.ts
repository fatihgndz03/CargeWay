/**
 * Adım 27 — patlatılmış görünümde parçaların yanında kısa ad etiketleri (HTML katmanı).
 * Etiket parçanın üst ortasına bağlanır, her çizilen karede ekrana izdüşürülür. Çakışan etiketlerden
 * öncelikli olan (listede önce gelen) kalır; yer kalmazsa önce kaydırılır, sonra parçanın altına konur
 * (adım 29); hiçbir yere sığmazsa kenar bölgelerine (uyarı etiketi, düğmeler, bilgi kartı)
 * taşan etiket gizlenir. Etiketler fareyle / dokunarak seçilebilir; klavye ve ekran okuyucu için
 * sayfadaki parça listesi zaten var → katman aria-hidden, etiketler sekme sırasında değil.
 */
import type { PerspectiveCamera, Vector3 } from 'three';

/**
 * `nokta`: parçanın üst ortası (etiket üstte, çizgi aşağı iner). `altNokta` (isteğe bağlı): alt ortası —
 * üstte yer kalmazsa etiket parçanın altına konur, çizgi yukarı çıkar (adım 29).
 */
export type Etiket = { anahtar: string; metin: string; renk: string; nokta: Vector3; altNokta?: Vector3; tikla?: () => void };
/** Etiketlerin girmeyeceği kenar payları (piksel). */
export type EtiketBolgesi = { sol: number; sag: number; ust: number; alt: number };

type Oge = { el: HTMLElement; metin: HTMLElement; nokta: HTMLElement; kok: HTMLElement; gen: number; yuk: number; etiket: Etiket };

type Kutu = { x0: number; x1: number; y0: number; y1: number };

const BOSLUK = 4;
const KOK_UZUNLUK = 9;

export function etiketKatmani(kap: HTMLElement) {
  const katman = document.createElement('div');
  katman.setAttribute('aria-hidden', 'true');
  katman.dataset.etiketler = '';
  katman.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1';
  kap.appendChild(katman);
  const ogeler = new Map<string, Oge>();
  let sira: Oge[] = [];

  const yeniOge = (e: Etiket): Oge => {
    const el = document.createElement('button');
    el.type = 'button';
    el.tabIndex = -1;
    el.dataset.etiket = e.anahtar;
    el.style.cssText = [
      'position:absolute;left:0;top:0;display:flex;align-items:center;gap:5px;white-space:nowrap',
      'padding:2px 8px 2px 6px;border-radius:9999px;font-family:inherit;font-weight:600;font-size:11px;line-height:16px',
      'color:#f3f4f6;background:rgba(3,7,18,.82);border:1px solid rgba(75,85,99,.9)',
      'transition:opacity .18s;opacity:0;cursor:pointer;will-change:transform',
    ].join(';');
    const nokta = document.createElement('span');
    nokta.style.cssText = 'width:7px;height:7px;border-radius:9999px;flex:none';
    const metin = document.createElement('span');
    // Etiketten parçaya inen kısa çizgi
    const kok = document.createElement('span');
    kok.style.cssText = 'position:absolute;left:50%;top:100%;width:1px;background:rgba(156,163,175,.7)';
    el.append(nokta, metin, kok);
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      ogeler.get(el.dataset.etiket ?? '')?.etiket.tikla?.();
    });
    katman.appendChild(el);
    return { el, metin, nokta, kok, gen: 0, yuk: 0, etiket: e };
  };

  /** Gösterilecek etiketleri (öncelik sırasıyla) ayarlar; listede olmayanlar kaldırılır. */
  const ayarla = (liste: Etiket[]) => {
    const yeni = new Set(liste.map((e) => e.anahtar));
    for (const [k, o] of ogeler) {
      if (!yeni.has(k)) {
        o.el.remove();
        ogeler.delete(k);
      }
    }
    sira = liste.map((e) => {
      let o = ogeler.get(e.anahtar);
      if (!o) {
        o = yeniOge(e);
        ogeler.set(e.anahtar, o);
      }
      o.etiket = e;
      if (o.metin.textContent !== e.metin) {
        o.metin.textContent = e.metin;
        o.gen = 0;
      }
      o.nokta.style.background = e.renk;
      o.el.style.cursor = e.tikla ? 'pointer' : 'default';
      return o;
    });
  };

  const guncelle = (kamera: PerspectiveCamera, bolge: EtiketBolgesi) => {
    if (!sira.length) return;
    const w = kap.clientWidth;
    const h = kap.clientHeight;
    const yerlesen: Kutu[] = [];
    for (const o of sira) {
      if (!o.gen) {
        // Boyut yalnızca metin değişince ölçülür
        o.gen = o.el.offsetWidth;
        o.yuk = o.el.offsetHeight;
      }
      const v = o.etiket.nokta.clone().project(kamera);
      const x = ((v.x + 1) / 2) * w;
      const y = ((1 - v.y) / 2) * h;
      // Alt bağlantı noktası (yoksa üst nokta)
      const va = o.etiket.altNokta ? o.etiket.altNokta.clone().project(kamera) : v;
      const xa = ((va.x + 1) / 2) * w;
      const ya = ((1 - va.y) / 2) * h;
      // Yer adayları (sırayla): tam üstte; çakışırsa sola / sağa kaymış (çizgi yine parçaya iner); daha
      // yukarıda (ortada, sola, sağa kaymış); adım 29: hâlâ yer yoksa parçanın altında (ortada, sola, sağa)
      // — kenara yakın parçaların (ör. üst kenardaki soket) etiketi gizlenmesin.
      const uzun = KOK_UZUNLUK + o.yuk + 6;
      const adaylar: [number, number, boolean][] = [
        [-o.gen / 2, KOK_UZUNLUK, false],
        [-o.gen + 12, KOK_UZUNLUK, false],
        [-12, KOK_UZUNLUK, false],
        [-o.gen / 2, uzun, false],
        [-o.gen + 12, uzun, false],
        [-12, uzun, false],
        [-o.gen / 2, KOK_UZUNLUK, true],
        [-o.gen + 12, KOK_UZUNLUK, true],
        [-12, KOK_UZUNLUK, true],
        [-o.gen / 2, uzun, true],
      ];
      const icinde = (r: Kutu) => r.x0 >= bolge.sol && r.x1 <= w - bolge.sag && r.y0 >= bolge.ust && r.y1 <= h - bolge.alt;
      const bos = (r: Kutu) =>
        !yerlesen.some((d) => r.x0 < d.x1 + BOSLUK && r.x1 > d.x0 - BOSLUK && r.y0 < d.y1 + BOSLUK && r.y1 > d.y0 - BOSLUK);
      let secilen: { r: Kutu; kok: number; asagi: boolean; ax: number } | null = null;
      if (v.z > -1 && v.z < 1 && va.z > -1 && va.z < 1) {
        for (const [dx, kok, asagi] of adaylar) {
          const ax = asagi ? xa : x;
          const r = asagi
            ? { x0: xa + dx, x1: xa + dx + o.gen, y0: ya + kok, y1: ya + kok + o.yuk }
            : { x0: x + dx, x1: x + dx + o.gen, y0: y - kok - o.yuk, y1: y - kok };
          if (icinde(r) && bos(r)) {
            secilen = { r, kok, asagi, ax };
            break;
          }
        }
      }
      const goster = !!secilen;
      const r = secilen?.r ?? { x0: x - o.gen / 2, x1: x + o.gen / 2, y0: y - KOK_UZUNLUK - o.yuk, y1: y - KOK_UZUNLUK };
      if (secilen) {
        yerlesen.push(r);
        o.kok.style.left = `${Math.round(secilen.ax - r.x0)}px`;
        o.kok.style.height = `${secilen.kok}px`;
        // Çizgi etiketin altından aşağı (üstte) ya da üstünden yukarı (altta) parçaya uzanır
        o.kok.style.top = secilen.asagi ? 'auto' : '100%';
        o.kok.style.bottom = secilen.asagi ? '100%' : 'auto';
      }
      o.el.style.transform = `translate(${Math.round(r.x0)}px, ${Math.round(r.y0)}px)`;
      o.el.style.opacity = goster ? '1' : '0';
      o.el.style.pointerEvents = goster && o.etiket.tikla ? 'auto' : 'none';
      o.el.dataset.gorunur = goster ? '1' : '0';
    }
  };

  return {
    ayarla,
    guncelle,
    temizle() {
      katman.remove();
      ogeler.clear();
      sira = [];
    },
  };
}

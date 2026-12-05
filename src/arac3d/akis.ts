/**
 * Adım 6 — enerji akışı animasyonu: kablolar boyunca ilerleyen ışıklı "enerji" işaretleri.
 * Renk: sarı = alternatif akım (AC), yeşil = doğru akım (DC). Hız ve yoğunluk yalnızca
 * görsel karşılaştırma içindir (DC hızlı şarj, AC şarjdan daha yoğun gösterilir); gerçek bir
 * güç değerini temsil etmez.
 *
 * İki yöntem denendi (docs/arac-3d-plan.md → deneme günlüğü):
 *  - 'parcacik': yol boyunca kayan küçük parlak küreler (InstancedMesh, her renk tek çizim çağrısı)
 *  - 'serit': kablonun üstünde akan kesikli ışık şeridi (tüp + kayan saydamlık dokusu)
 */
import {
  AdditiveBlending,
  CanvasTexture,
  type CatmullRomCurve3,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  RepeatWrapping,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import type { AkisBolumu, AkisYolu } from './bilesenler';

export const AKIM_RENGI = { ac: 0xfbbf24, dc: 0x22c55e, sogutma: 0x22d3ee } as const;
export type AkimTuru = keyof typeof AKIM_RENGI;
/**
 * Adım 25 — soğutma sıvısı elektrik akışından ayrı okunsun: daha küçük, seyrek ve yavaş işaretler
 * (çarpanlar yalnızca görseldir).
 */
const AKIM_GORUNUM: Record<AkimTuru, { boyut: number; yogunluk: number; hiz: number }> = {
  ac: { boyut: 1, yogunluk: 1, hiz: 1 },
  dc: { boyut: 1, yogunluk: 1, hiz: 1 },
  sogutma: { boyut: 0.7, yogunluk: 0.5, hiz: 0.4 },
};

export type AkisYontemi = 'parcacik' | 'serit';

export type AkisCizimi = {
  kok: Group;
  /** `dt` saniye ilerletir (azHareket açıksa işaretler yerinde durur). */
  guncelle: (dt: number) => void;
  /**
   * Adım 26: yalnızca bu bölümlerdeki işaretler tam boyda kalır, diğerleri küçülüp sönükleşir
   * (adım adım anlatım); null hepsini eski hâline getirir.
   */
  vurgula: (bolumler: readonly AkisBolumu[] | null) => void;
  temizle: () => void;
};

/** Adım 26: vurgulanmayan bölümdeki işaretlerin boyut çarpanı (görsel). */
const SONUK_OLCEK = 0.38;

/** Bir yoldaki işaret yoğunluğu (metre başına) ve hızı (m/sn). */
export type AkisTempo = { yogunluk: number; hiz: number };

export function akisCiz(yollar: AkisYolu[], tempo: AkisTempo, yontem: AkisYontemi): AkisCizimi {
  return yontem === 'serit' ? seritAkis(yollar, tempo) : parcacikAkis(yollar, tempo);
}

function parcacikAkis(yollar: AkisYolu[], tempo: AkisTempo): AkisCizimi {
  const kok = new Group();
  kok.name = 'akis';
  const geo = new SphereGeometry(0.03, 12, 8);
  const haleGeo = new SphereGeometry(0.06, 12, 8);
  type Isaret = { egri: CatmullRomCurve3; uz: number; u: number; hiz: number; boyut: number; bolum: AkisBolumu; carpan: number };
  const gruplar: { cekirdek: InstancedMesh; hale: InstancedMesh; isaretler: Isaret[] }[] = [];
  const malzemeler: MeshBasicMaterial[] = [];
  for (const akim of ['ac', 'dc', 'sogutma'] as const) {
    const isaretler: Isaret[] = [];
    const gor = AKIM_GORUNUM[akim];
    for (const y of yollar.filter((y) => y.akim === akim)) {
      const uz = y.egri.getLength();
      const n = Math.max(2, Math.round(uz * tempo.yogunluk * gor.yogunluk));
      for (let i = 0; i < n; i++) isaretler.push({ egri: y.egri, uz, u: i / n, hiz: tempo.hiz * gor.hiz, boyut: gor.boyut, bolum: y.bolum, carpan: 1 });
    }
    if (!isaretler.length) continue;
    const renk = new Color(AKIM_RENGI[akim]);
    const cekMz = new MeshBasicMaterial({ color: renk.clone().lerp(new Color(0xffffff), 0.35), toneMapped: false });
    const haleMz = new MeshBasicMaterial({
      color: renk,
      transparent: true,
      opacity: 0.35,
      blending: AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    malzemeler.push(cekMz, haleMz);
    const cekirdek = new InstancedMesh(geo, cekMz, isaretler.length);
    const hale = new InstancedMesh(haleGeo, haleMz, isaretler.length);
    // Işın seçimine karışmasın
    cekirdek.raycast = () => {};
    hale.raycast = () => {};
    kok.add(cekirdek, hale);
    gruplar.push({ cekirdek, hale, isaretler });
  }
  const mt = new Matrix4();
  const p = new Vector3();
  const guncelle = (dt: number) => {
    for (const g of gruplar) {
      g.isaretler.forEach((s, i) => {
        s.u = (s.u + (dt * s.hiz) / s.uz) % 1;
        s.egri.getPointAt(s.u, p);
        // Uçlarda küçülerek belirir / kaybolur
        const olcek = s.boyut * s.carpan * Math.min(1, s.u / 0.06, (1 - s.u) / 0.06);
        mt.makeScale(olcek, olcek, olcek).setPosition(p);
        g.cekirdek.setMatrixAt(i, mt);
        g.hale.setMatrixAt(i, mt);
      });
      g.cekirdek.instanceMatrix.needsUpdate = true;
      g.hale.instanceMatrix.needsUpdate = true;
    }
  };
  guncelle(0);
  const vurgula = (bolumler: readonly AkisBolumu[] | null) => {
    for (const g of gruplar) for (const s of g.isaretler) s.carpan = !bolumler || bolumler.includes(s.bolum) ? 1 : SONUK_OLCEK;
    // Hareket azaltılmışsa döngü işaretleri ilerletmez; yeni boyutlar hemen yazılsın
    guncelle(0);
  };
  return {
    kok,
    guncelle,
    vurgula,
    temizle() {
      geo.dispose();
      haleGeo.dispose();
      for (const m of malzemeler) m.dispose();
      for (const g of gruplar) {
        g.cekirdek.dispose();
        g.hale.dispose();
      }
    },
  };
}

function seritAkis(yollar: AkisYolu[], tempo: AkisTempo): AkisCizimi {
  const kok = new Group();
  kok.name = 'akis';
  // Kesikli şerit dokusu: kısa parlak bölüm + uzun boşluk
  const tuval = document.createElement('canvas');
  tuval.width = 64;
  tuval.height = 4;
  const ctx = tuval.getContext('2d');
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.15, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 4);
  }
  const anaDoku = new CanvasTexture(tuval);
  const parcalar: { mz: MeshBasicMaterial; geo: TubeGeometry; uz: number; bolum: AkisBolumu }[] = [];
  for (const y of yollar) {
    const uz = y.egri.getLength();
    const doku = anaDoku.clone();
    doku.wrapS = doku.wrapT = RepeatWrapping;
    // Bir dönem ≈ 1 / yoğunluk metre
    doku.repeat.set(Math.max(1, uz * tempo.yogunluk), 1);
    doku.needsUpdate = true;
    const mz = new MeshBasicMaterial({
      color: AKIM_RENGI[y.akim],
      alphaMap: doku,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const geo = new TubeGeometry(y.egri, Math.max(32, Math.round(uz * 40)), 0.034, 8, false);
    const m = new Mesh(geo, mz);
    m.raycast = () => {};
    kok.add(m);
    parcalar.push({ mz, geo, uz, bolum: y.bolum });
  }
  const guncelle = (dt: number) => {
    for (const p of parcalar) {
      const d = p.mz.alphaMap;
      if (d) d.offset.x -= dt * tempo.hiz * tempo.yogunluk;
    }
  };
  const vurgula = (bolumler: readonly AkisBolumu[] | null) => {
    for (const p of parcalar) p.mz.opacity = !bolumler || bolumler.includes(p.bolum) ? 1 : 0.2;
  };
  return {
    kok,
    guncelle,
    vurgula,
    temizle() {
      for (const p of parcalar) {
        p.mz.alphaMap?.dispose();
        p.mz.dispose();
        p.geo.dispose();
      }
      anaDoku.dispose();
    },
  };
}

/**
 * Adım 12 — otomatik kadraj: verilen noktaların tamamı ekranın "boş" bölgesine (üstteki etiket,
 * alttaki düğmeler ve yandaki bilgi kartı dışı) sığacak şekilde kamera hedefi ve uzaklığı hesaplanır.
 * Bakış yönü sabittir; yalnızca hedef (ekran düzleminde kaydırma) ve uzaklık değişir.
 */
import { Box3, type Object3D, PerspectiveCamera, Vector3 } from 'three';

/** Ekranda içerik için ayrılan bölge, piksel cinsinden kenar payları (görüntü kaydırması uygulanmadan önce). */
export type KadrajAlani = {
  genislik: number;
  yukseklik: number;
  sol: number;
  sag: number;
  ust: number;
  alt: number;
};

/** `doluluk`: noktaların izdüşüm kutusunun izin verilen alana oranı (0–1; adım 30'da açı seçimi için). */
export type Kadraj = { merkez: Vector3; mesafe: number; doluluk: number };

/** Nesnelerin kutu köşelerini (8 nokta) toplar; görünmez nesneler atlanır. */
export function kutuNoktalari(nesneler: Object3D[], hedef: Vector3[] = []): Vector3[] {
  const kutu = new Box3();
  for (const n of nesneler) {
    if (!n.visible) continue;
    n.updateWorldMatrix(true, true);
    kutu.makeEmpty();
    kutu.expandByObject(n, true);
    if (kutu.isEmpty()) continue;
    const { min, max } = kutu;
    for (let i = 0; i < 8; i++) {
      hedef.push(new Vector3(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z));
    }
  }
  return hedef;
}

/**
 * `yon` (hedeften kameraya birim vektör) sabitken noktaları alana sığdıran hedef ve uzaklığı bulur.
 * Uzaklık ikili aramayla, hedef ise izdüşüm kutusunu alanın ortasına taşıyacak şekilde birkaç
 * yinelemede bulunur. `enAz` / `enCok` uzaklık sınırlarıdır.
 */
export function kadrajHesapla(
  noktalar: Vector3[],
  yon: Vector3,
  fov: number,
  alan: KadrajAlani,
  enAz = 2.5,
  enCok = 22,
): Kadraj {
  const merkez = new Vector3();
  if (noktalar.length === 0) return { merkez, mesafe: enAz, doluluk: 0 };
  for (const n of noktalar) merkez.add(n);
  merkez.divideScalar(noktalar.length);

  const { genislik: w, yukseklik: h } = alan;
  const kam = new PerspectiveCamera(fov, w / h, 0.05, 200);
  // NDC'de izin verilen dikdörtgen
  const xMin = -1 + (2 * alan.sol) / w;
  const xMax = 1 - (2 * alan.sag) / w;
  const yMin = -1 + (2 * alan.alt) / h;
  const yMax = 1 - (2 * alan.ust) / h;
  const izinG = xMax - xMin;
  const izinY = yMax - yMin;
  const p = new Vector3();

  /** Kamerayı yerleştirip izdüşüm kutusunu döndürür (kameranın arkasında nokta varsa null). */
  const izdusum = (hedef: Vector3, d: number) => {
    kam.position.copy(hedef).addScaledVector(yon, d);
    kam.lookAt(hedef);
    kam.updateMatrixWorld(true);
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const n of noktalar) {
      p.copy(n).project(kam);
      if (p.z > 1 || p.z < -1) return null;
      if (p.x < x0) x0 = p.x;
      if (p.x > x1) x1 = p.x;
      if (p.y < y0) y0 = p.y;
      if (p.y > y1) y1 = p.y;
    }
    return { x0, x1, y0, y1 };
  };

  let mesafe = enCok;
  let doluluk = 0;
  const sag = new Vector3();
  const yukari = new Vector3();
  for (let tekrar = 0; tekrar < 4; tekrar++) {
    // En küçük sığan uzaklık (boyut ölçüsü hedefe göre değil, kutu genişliğine göre)
    let a = enAz;
    let b = enCok;
    for (let i = 0; i < 22; i++) {
      const d = (a + b) / 2;
      const k = izdusum(merkez, d);
      if (k && k.x1 - k.x0 <= izinG && k.y1 - k.y0 <= izinY) b = d;
      else a = d;
    }
    mesafe = b;
    const k = izdusum(merkez, mesafe);
    if (!k) break;
    doluluk = ((k.x1 - k.x0) * (k.y1 - k.y0)) / (izinG * izinY);
    // İzdüşüm kutusunun ortasını izin verilen bölgenin ortasına taşı (ekran düzleminde)
    const dx = (k.x0 + k.x1) / 2 - (xMin + xMax) / 2;
    const dy = (k.y0 + k.y1) / 2 - (yMin + yMax) / 2;
    if (Math.abs(dx) < 0.004 && Math.abs(dy) < 0.004) break;
    const yariY = Math.tan((fov * Math.PI) / 360) * mesafe;
    const yariX = yariY * kam.aspect;
    sag.setFromMatrixColumn(kam.matrixWorld, 0);
    yukari.setFromMatrixColumn(kam.matrixWorld, 1);
    merkez.addScaledVector(sag, dx * yariX).addScaledVector(yukari, dy * yariY);
  }
  return { merkez, mesafe, doluluk };
}

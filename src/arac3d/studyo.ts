/**
 * Stüdyo ortam haritası (yansımalar için): koyu bir oda + büyük tepe softbox'ı, iki yan şerit ışık
 * ve arkada ince kontur şeridi. Tamamen kodla üretilir (HDR dosyası yok); PMREMGenerator.fromScene ile
 * ortam haritasına çevrilir. Araç boyası ve camında otomobil fotoğraflarındaki gibi uzun, yumuşak
 * parlama çizgileri oluşturur (RoomEnvironment'ın küçük, dağınık lambalarının yerine).
 */
import { BackSide, BoxGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, Scene } from 'three';

function isik(gen: number, boy: number, guc: number) {
  const m = new MeshBasicMaterial({ color: 0xffffff, side: 2 });
  m.color.setScalar(guc);
  return new Mesh(new PlaneGeometry(gen, boy), m);
}

export function studyoOrtami(): Scene {
  const s = new Scene();
  // Koyu, hafif gri oda (tamamen siyah olursa boya ışıksız kenarlarda delik gibi görünür)
  const odaM = new MeshBasicMaterial({ color: 0x0d0f10, side: BackSide });
  const oda = new Mesh(new BoxGeometry(30, 14, 30), odaM);
  oda.position.y = 5;
  s.add(oda);
  // Zemin biraz daha açık: alt yüzeylerde ve marşpiyelde hafif dolgu
  const zemin = isik(30, 30, 0.08);
  zemin.rotation.x = -Math.PI / 2;
  zemin.position.y = -1.9;
  s.add(zemin);

  // Tepe softbox'ı: tavan ve kaputta geniş parlama
  const tepe = isik(7, 3.2, 3.2);
  tepe.rotation.x = Math.PI / 2;
  tepe.position.set(0, 8, 0);
  s.add(tepe);
  // Yan şeritler: kapılarda boydan boya uzun parlama çizgisi
  for (const z of [-1, 1]) {
    const yan = isik(10, 0.9, 2.4);
    yan.position.set(0, 3.2, z * 9);
    yan.lookAt(0, 0.6, 0);
    s.add(yan);
  }
  // Ön çapraz dolgu ve arka kontur
  const on = isik(3, 4, 1.4);
  on.position.set(10, 3, 4);
  on.lookAt(0, 0.8, 0);
  const arka = isik(0.6, 6, 2.2);
  arka.position.set(-10, 3, -3);
  arka.lookAt(0, 0.8, 0);
  s.add(on, arka);
  return s;
}

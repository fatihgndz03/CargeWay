/**
 * Temsili elektrikli araç tahrik ve şarj bileşenleri (adım 4: patlatılmış görünüm).
 *
 * Tamamen kodla üretilir; hiçbir üreticinin parçasını birebir göstermez. Yerleşim genel bir
 * "arkadan itişli, tek motorlu" düzendir (adım 7'de tek/çift motor varyantları gelecek):
 *  - batarya paketi: kabin tabanının altında; tepsi + modüller (biri hücreleriyle) + kapak
 *  - tahrik ünitesi (arka aks): elektrik motoru (gövde/stator + rotor), redüktör, inverter
 *  - araç içi şarj cihazı (OBC) ve şarj soketi (arka sol çeyrek)
 *  - soğutma: önde ısı eşanjörü (radyatör) + pompa + soğutma hattı
 *  - yüksek gerilim kabloları (turuncu)
 *
 * Her parçanın bir "yerinde" konumu (araç içindeki yeri) ve bir "patlak" konumu vardır;
 * `patlat(t)` 0 → 1 arasında bu iki konum arasında yumuşakça geçirir. Kablolar ve soğutma
 * hattı patlak konumlar için çizilir, yalnızca görünüm tamamen açıldığında belirir.
 *
 * Koordinatlar govde.ts ile aynı: +x ön, +y yukarı, sürücü solda (−z). Birim ≈ metre.
 */
import {
  BoxGeometry,
  Color,
  CatmullRomCurve3,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  Shape,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { OLCU } from './govde';

import type { ParcaAdi } from '../data/parcaBilgileri';
export type { ParcaAdi };

/** Sayfadaki lejant ve klavyeyle gezinme sırası. */
export const PARCA_ADLARI: ParcaAdi[] = ['batarya', 'motor', 'reduktor', 'inverter', 'obc', 'soket', 'sogutma', 'kablo'];

/** Lejant/bilgi kartı rengi (sayfadaki renk noktalarıyla aynı). */
export const PARCA_RENK: Record<ParcaAdi, string> = {
  batarya: '#22c55e',
  motor: '#f59e0b',
  reduktor: '#94a3b8',
  inverter: '#60a5fa',
  obc: '#a78bfa',
  soket: '#f472b6',
  sogutma: '#22d3ee',
  kablo: '#f97316',
};

/** Adım 7 — yerleşim varyantları (parametreyle değişen sahne). */
export type Cekis = 'arka' | 'on' | 'dortCeker';
export type SoketYeri = 'arkaSol' | 'arkaSag' | 'onSol' | 'onSag';
export type Varyant = { cekis: Cekis; soket: SoketYeri };
export const VARSAYILAN_VARYANT: Varyant = { cekis: 'arka', soket: 'arkaSol' };

/** Adım 6 — enerji akışı animasyonları: AC = alternatif akım, DC = doğru akım. */
export type AkisTuru = 'surus' | 'geri' | 'ac' | 'dc';
/**
 * Adım 26: yolun akıştaki bölümü — adım adım anlatımda o adıma ait yollar öne çıkar
 * (sarj = şarj cihazından sokete giden kablo; besleme = adım 34, ev panosundan wallbox'a giden hat).
 */
export type AkisBolumu = 'besleme' | 'sarj' | 'soketObc' | 'obcBat' | 'soketBat' | 'batInv' | 'invMotor' | 'sogutma';
export type AkisYolu = { egri: CatmullRomCurve3; akim: 'ac' | 'dc' | 'sogutma'; bolum: AkisBolumu };

/** Sürüş animasyonunda dönen nesne: kendi z ekseni etrafında, rotor hızına göre oranla. */
type Donen = { nesne: Object3D; oran: number };

export type Bilesenler = {
  kok: Group;
  /** 0 = parçalar araçta yerinde, 1 = tamamen patlatılmış. */
  patlat: (t: number) => void;
  /** Her parçanın kökü (adım 5'te tıklayınca bilgi kartı için). */
  parcalar: Record<ParcaAdi, Group>;
  malzemeler: Material[];
  varyant: Varyant;
  /** Patlatılmış görünümde enerji akışı yolları (adım 6). */
  akisYollari: Record<AkisTuru, AkisYolu[]>;
  /** Akışta yer alan parçalar (diğerleri soluklaşır). */
  akisParcalari: Record<AkisTuru, ParcaAdi[]>;
  /** Şarj akışında görünen dış cihazlar: ev tipi şarj ünitesi (AC) ve hızlı şarj istasyonu (DC). */
  sarjCihazi: Record<'ac' | 'dc', Group>;
  /** Adım 34: AC şarjda wallbox'ı besleyen ev elektrik panosu (besleme hattıyla birlikte). */
  evPanosu: Group;
  /** Sürüş animasyonu: rotoru `aci` radyan çevirir, dişliler ve aks milleri orantılı döner. */
  donder: (aci: number) => void;
  /** Patlatılmış görünümde soketin baktığı yön (kamera odağı için). */
  soketYonu: Vector3;
  /** Akış animasyonunda kameranın odaklanacağı nokta. */
  akisMerkezi: Record<AkisTuru, Vector3>;
  /**
   * Adım 23: şarj akışında batarya doluluğu (0–1); null = gizli. Paketteki modüller birbirine bağlı
   * olduğu için hepsi AYNI ANDA dolar — şeritler birlikte uzar (sırayla dolma yanlış izlenim verirdi).
   */
  dolumGoster: (oran: number | null) => void;
};

const ARKA_AKS = -OLCU.dingilArasi / 2;
const ON_AKS = OLCU.dingilArasi / 2;
const AKS_Y = OLCU.tekerYaricap;

const DOLUM_ZEMIN = new Color(0x1d2a22);
const DOLUM_ZEMIN_ISIK = new Color(0x000000);

/** Batarya paketi ölçüleri: dingiller arasında, kabin tabanının altında. */
const BAT = { xArka: -1.22, xOn: 1.0, hw: 0.7, yAlt: 0.19, yUst: 0.335 };

function malzemeler() {
  return {
    tepsi: new MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.55, metalness: 0.6 }),
    kapak: new MeshStandardMaterial({ color: 0x2f3439, roughness: 0.55, metalness: 0.6 }),
    modul: new MeshStandardMaterial({ color: 0x1c2023, roughness: 0.6, metalness: 0.3 }),
    modulUst: new MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5, metalness: 0.1, emissive: 0x0d4f25, emissiveIntensity: 0.6 }),
    // Adım 23: şarj akışında modül üstündeki doluluk şeridi
    dolum: new MeshStandardMaterial({ color: 0x86efac, roughness: 0.4, emissive: 0x22c55e, emissiveIntensity: 1.1 }),
    hucre: new MeshStandardMaterial({ color: 0x2b3a31, roughness: 0.35, metalness: 0.6 }),
    hucreUc: new MeshStandardMaterial({ color: 0xc9d1d6, roughness: 0.3, metalness: 0.9 }),
    aluminyum: new MeshStandardMaterial({ color: 0xa7adb3, roughness: 0.38, metalness: 0.85 }),
    dokum: new MeshStandardMaterial({ color: 0x6f757b, roughness: 0.55, metalness: 0.75 }),
    bakir: new MeshStandardMaterial({ color: 0xc26b2c, roughness: 0.35, metalness: 0.9, emissive: 0x3a1a05, emissiveIntensity: 0.5 }),
    celik: new MeshStandardMaterial({ color: 0x8b939b, roughness: 0.3, metalness: 0.9 }),
    lamine: new MeshStandardMaterial({ color: 0x4a5056, roughness: 0.4, metalness: 0.8 }),
    inverter: new MeshStandardMaterial({ color: 0xb8bec4, roughness: 0.4, metalness: 0.7 }),
    inverterSerit: new MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.5, emissive: 0x1d4ed8, emissiveIntensity: 0.45 }),
    obc: new MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.55, metalness: 0.5 }),
    obcSerit: new MeshStandardMaterial({ color: 0xa78bfa, roughness: 0.5, emissive: 0x5b21b6, emissiveIntensity: 0.45 }),
    soketGovde: new MeshStandardMaterial({ color: 0x15171a, roughness: 0.6, metalness: 0.2 }),
    soketHalka: new MeshStandardMaterial({ color: 0xf472b6, roughness: 0.5, emissive: 0x9d174d, emissiveIntensity: 0.45 }),
    pin: new MeshStandardMaterial({ color: 0xd4af6a, roughness: 0.3, metalness: 0.95 }),
    soketYuva: new MeshStandardMaterial({ color: 0x07080a, roughness: 0.9, metalness: 0 }),
    radyator: new MeshStandardMaterial({ color: 0x9aa3ab, roughness: 0.5, metalness: 0.7 }),
    sogutma: new MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.4, emissive: 0x0e7490, emissiveIntensity: 0.5, transparent: true, opacity: 0 }),
    kablo: new MeshStandardMaterial({ color: 0xf97316, roughness: 0.55, emissive: 0x9a3412, emissiveIntensity: 0.4, transparent: true, opacity: 0 }),
    siyah: new MeshStandardMaterial({ color: 0x111315, roughness: 0.7, metalness: 0.2, side: DoubleSide }),
    // Dış şarj cihazları (markasız, genel biçim)
    cihaz: new MeshStandardMaterial({ color: 0xb4bbc1, roughness: 0.5, metalness: 0.3 }),
    cihazKoyu: new MeshStandardMaterial({ color: 0x1b1f23, roughness: 0.5, metalness: 0.3 }),
    cihazIsik: new MeshStandardMaterial({ color: 0x22c55e, roughness: 0.4, emissive: 0x22c55e, emissiveIntensity: 0.9 }),
    sarjKablo: new MeshStandardMaterial({ color: 0x23272b, roughness: 0.6, metalness: 0.1 }),
  };
}
type Mz = ReturnType<typeof malzemeler>;

/** Patlatılabilir parça: yerinde → patlak konum arasında (ve isteğe bağlı dönüşle) hareket eder. */
type Hareketli = { nesne: Object3D; yerinde: Vector3; patlak: Vector3; gecikme: number; ara?: Vector3 };

/** Dişli profili (ExtrudeGeometry için). */
function disliSekli(r: number, dis: number, derinlik: number): Shape {
  const s = new Shape();
  const n = dis * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const faz = i % 4;
    const rr = faz === 1 || faz === 2 ? r : r - derinlik;
    const x = Math.cos(a) * rr;
    const y = Math.sin(a) * rr;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  return s;
}

function disli(m: Material, r: number, dis: number, kalinlik: number): Mesh {
  const g = new ExtrudeGeometry(disliSekli(r, dis, Math.min(0.018, r * 0.18)), {
    depth: kalinlik,
    bevelEnabled: false,
    curveSegments: 1,
  });
  g.translate(0, 0, -kalinlik / 2);
  return new Mesh(g, m);
}

// ---------------------------------------------------------------------------
// Batarya paketi
// ---------------------------------------------------------------------------
function batarya(mz: Mz, hareket: Hareketli[], dolumSeritleri: Mesh[]): Group {
  const grup = new Group();
  grup.name = 'parca-batarya';
  const uz = BAT.xOn - BAT.xArka;
  const cx = (BAT.xOn + BAT.xArka) / 2;
  const h = BAT.yUst - BAT.yAlt;

  // Tepsi: taban + 4 duvar (üstü açık)
  const tepsi = new Group();
  const taban = new Mesh(new RoundedBoxGeometry(uz, 0.025, BAT.hw * 2, 2, 0.01), mz.tepsi);
  taban.position.y = BAT.yAlt + 0.0125;
  tepsi.add(taban);
  for (const yon of [1, -1]) {
    const yan = new Mesh(new BoxGeometry(uz, h * 0.8, 0.03), mz.tepsi);
    yan.position.set(0, BAT.yAlt + h * 0.4, yon * (BAT.hw - 0.015));
    const uc = new Mesh(new BoxGeometry(0.03, h * 0.8, BAT.hw * 2), mz.tepsi);
    uc.position.set(yon * (uz / 2 - 0.015), BAT.yAlt + h * 0.4, 0);
    tepsi.add(yan, uc);
  }
  // Ortada boyuna kiriş
  const kiris = new Mesh(new BoxGeometry(uz - 0.06, h * 0.7, 0.03), mz.tepsi);
  kiris.position.set(0, BAT.yAlt + h * 0.35, 0);
  tepsi.add(kiris);
  tepsi.position.x = cx;
  grup.add(tepsi);
  hareket.push({ nesne: tepsi, yerinde: tepsi.position.clone(), patlak: new Vector3(cx, -0.0, 0), gecikme: 0 });

  // Modüller: 2 sıra × 6 (enine)
  const sutun = 6;
  const mUz = (uz - 0.1) / sutun - 0.03;
  const mGen = BAT.hw - 0.07;
  const mH = h * 0.72;
  const modulGeo = new RoundedBoxGeometry(mUz, mH, mGen, 2, 0.012);
  const ustGeo = new BoxGeometry(mUz * 0.86, 0.006, mGen * 0.86);
  // Doluluk şeridi: modülün uzun kenarı boyunca (pil simgesi gibi) bir ucundan büyür; geometri yarım boy
  // kaydırılır, scale.z = doluluk oranı. (İlk deneme kısa kenar boyunca büyüyordu → genişleyen bir bant gibi okunuyordu.)
  const dolumGeo = new BoxGeometry(mUz * 0.6, 0.008, mGen * 0.86);
  dolumGeo.translate(0, 0, (mGen * 0.86) / 2);
  for (let i = 0; i < sutun; i++) {
    for (const yon of [1, -1]) {
      const x = BAT.xArka + 0.05 + (i + 0.5) * ((uz - 0.1) / sutun);
      const z = yon * (mGen / 2 + 0.03);
      const modul = new Group();
      const kasa = new Mesh(modulGeo, mz.modul);
      const ust = new Mesh(ustGeo, mz.modulUst);
      ust.position.y = mH / 2 + 0.002;
      modul.add(kasa, ust);
      // Bir modülün içini göster: üst plaka yerine hücreler (silindirik hücre dizisi)
      const ornek = i === sutun - 2 && yon === -1;
      if (ornek) {
        ust.visible = false;
        kasa.visible = false;
        const altPlaka = new Mesh(new BoxGeometry(mUz, 0.012, mGen), mz.modul);
        altPlaka.position.y = -mH / 2 + 0.006;
        modul.add(altPlaka);
        const nx = 6;
        const nz = 11;
        const r = Math.min(mUz / nx, mGen / nz) * 0.46;
        const hH = mH * 0.9;
        const govdeGeo = new CylinderGeometry(r, r, hH, 14);
        const ucGeo = new CylinderGeometry(r * 0.45, r * 0.45, 0.006, 10);
        const hucreler = new InstancedMesh(govdeGeo, mz.hucre, nx * nz);
        const uclar = new InstancedMesh(ucGeo, mz.hucreUc, nx * nz);
        const mt = new Matrix4();
        let k = 0;
        for (let a = 0; a < nx; a++) {
          for (let b = 0; b < nz; b++) {
            const hx = -mUz / 2 + (a + 0.5) * (mUz / nx);
            const hz = -mGen / 2 + (b + 0.5) * (mGen / nz);
            mt.makeTranslation(hx, -mH / 2 + 0.012 + hH / 2, hz);
            hucreler.setMatrixAt(k, mt);
            mt.makeTranslation(hx, -mH / 2 + 0.012 + hH + 0.003, hz);
            uclar.setMatrixAt(k, mt);
            k++;
          }
        }
        modul.add(hucreler, uclar);
        // Yan duvarlar (yarım boy, içi görünsün)
        for (const s of [1, -1]) {
          const d = new Mesh(new BoxGeometry(mUz, mH * 0.55, 0.008), mz.modul);
          d.position.set(0, -mH / 2 + mH * 0.275, s * (mGen / 2));
          modul.add(d);
        }
      }
      if (!ornek) {
        const serit = new Mesh(dolumGeo, mz.dolum);
        serit.name = 'dolum';
        serit.position.set(0, mH / 2 + 0.006, (-mGen * 0.86) / 2);
        serit.visible = false;
        modul.add(serit);
        dolumSeritleri.push(serit);
      }
      const y = BAT.yAlt + 0.025 + mH / 2 + 0.004;
      modul.position.set(x, y, z);
      grup.add(modul);
      // Patlak: modüller aralanır ve yükselir; örnek modül daha yukarı ve dışarı çıkar
      const yay = 1.18;
      const patlak = new Vector3(cx + (x - cx) * yay, y + 0.32, z * 1.32);
      if (ornek) patlak.add(new Vector3(0, 0.32, -0.42));
      hareket.push({ nesne: modul, yerinde: modul.position.clone(), patlak, gecikme: 0.08 + 0.02 * i });
    }
  }

  // Kapak: önce yükselir, sonra aracın yanına (tekerleklerin dışına) yere iner. Üstte kalınca
  // (deneme günlüğü) modüllerin üstünü örtüp onları soluklaştırıyordu.
  const kapak = new Mesh(new RoundedBoxGeometry(uz, 0.02, BAT.hw * 2, 2, 0.008), mz.kapak);
  kapak.position.set(cx, BAT.yUst - 0.01, 0);
  grup.add(kapak);
  hareket.push({
    nesne: kapak,
    yerinde: kapak.position.clone(),
    patlak: new Vector3(cx, 0.03, 1.78),
    ara: new Vector3(cx, BAT.yUst + 0.75, 0.9),
    gecikme: 0,
  });
  return grup;
}

// ---------------------------------------------------------------------------
// Tahrik ünitesi: motor (stator + rotor), redüktör, inverter, aks milleri.
// Adım 7: aynı ünite arka ya da ön aksa (ya da ikisine birden) yerleştirilir.
// `s` = −1 arka aks, +1 ön aks; patlak konumlar aracın dışına doğru (s yönünde) açılır.
// ---------------------------------------------------------------------------
const MOTOR_OLCU = { r: 0.16, uz: 0.32, z: -0.13 };
type MotorYeri = { x: number; y: number; z: number; s: 1 | -1 };
const motorYeri = (s: 1 | -1): MotorYeri => ({
  x: (s > 0 ? ON_AKS : ARKA_AKS) - s * 0.04,
  y: AKS_Y + 0.02,
  z: MOTOR_OLCU.z,
  s,
});
/** Patlatılmış görünümde statorun konumu (kablolar ve akış animasyonu buraya bağlanır). */
const statorPatlak = (M: MotorYeri) => new Vector3(M.x + M.s * 0.55, M.y + 0.42, M.z - 0.12);

function motor(mz: Mz, hareket: Hareketli[], M: MotorYeri, grup: Group, donenler: Donen[]) {
  const { r, uz } = MOTOR_OLCU;
  // Stator + gövde: z ekseni boyunca açık uçlu silindir, içinde lamine stator paketi ve bakır sargı başları
  const stator = new Group();
  const kasa = new Mesh(new CylinderGeometry(r, r, uz, 40, 1, true), mz.dokum);
  kasa.rotation.x = Math.PI / 2;
  // Soğutma kanatçıkları
  for (let i = -3; i <= 3; i++) {
    const kanat = new Mesh(new TorusGeometry(r + 0.004, 0.006, 6, 40), mz.dokum);
    kanat.position.z = (i / 3.5) * (uz / 2);
    stator.add(kanat);
  }
  const lamine = new Mesh(new CylinderGeometry(r - 0.012, r - 0.012, uz * 0.7, 40, 1, true), mz.lamine);
  lamine.rotation.x = Math.PI / 2;
  const ic = new Mesh(new CylinderGeometry(r * 0.6, r * 0.6, uz * 0.7, 40, 1, true), mz.siyah);
  ic.rotation.x = Math.PI / 2;
  stator.add(kasa, lamine, ic);
  // Ön/arka yüz halkaları (stator dişleri arası koyu)
  for (const yon of [1, -1]) {
    const yuz = new Mesh(new TorusGeometry(r * 0.8, r * 0.2, 4, 40), mz.lamine);
    yuz.scale.z = 0.08;
    yuz.position.z = yon * uz * 0.35;
    stator.add(yuz);
    // Bakır sargı başları
    const sargi = new Mesh(new TorusGeometry(r * 0.78, 0.028, 10, 40), mz.bakir);
    sargi.position.z = yon * (uz * 0.35 + 0.022);
    stator.add(sargi);
  }
  stator.position.set(M.x, M.y, M.z);
  grup.add(stator);
  hareket.push({ nesne: stator, yerinde: stator.position.clone(), patlak: statorPatlak(M), gecikme: 0.1 });

  // Rotor: stator içinden eksen boyunca dışarı kayar; sürüş animasyonunda kendi ekseni (z) etrafında döner
  const rotor = new Group();
  const rotorGovde = new Mesh(new CylinderGeometry(r * 0.56, r * 0.56, uz * 0.68, 32), mz.lamine);
  rotorGovde.rotation.x = Math.PI / 2;
  const mil = new Mesh(new CylinderGeometry(0.022, 0.022, uz + 0.22, 16), mz.celik);
  mil.rotation.x = Math.PI / 2;
  rotor.add(rotorGovde, mil);
  // Rotor üzerinde mıknatıs/çubuk izleri (dönüş bunlardan okunur)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const cubuk = new Mesh(new BoxGeometry(0.014, 0.03, uz * 0.66), i === 0 ? mz.bakir : mz.celik);
    cubuk.position.set(Math.cos(a) * r * 0.53, Math.sin(a) * r * 0.53, 0);
    cubuk.rotation.z = a + Math.PI / 2;
    rotor.add(cubuk);
  }
  rotor.position.set(M.x, M.y, M.z);
  grup.add(rotor);
  hareket.push({
    nesne: rotor,
    yerinde: rotor.position.clone(),
    patlak: new Vector3(M.x + M.s * 0.55, M.y + 0.42, M.z - 0.62),
    gecikme: 0.25,
  });
  donenler.push({ nesne: rotor, oran: 1 });
}

function reduktor(mz: Mz, hareket: Hareketli[], M: MotorYeri, grup: Group, donenler: Donen[]) {
  const z0 = M.z + MOTOR_OLCU.uz / 2 + 0.1;
  // Kasa: motorun yanında, aks hizasında
  const kasa = new Mesh(new RoundedBoxGeometry(0.34, 0.36, 0.16, 3, 0.04), mz.dokum);
  kasa.position.set(M.x - M.s * 0.03, M.y + 0.02, z0);
  grup.add(kasa);
  hareket.push({ nesne: kasa, yerinde: kasa.position.clone(), patlak: new Vector3(kasa.position.x, M.y + 0.3, z0 + 0.5), gecikme: 0.12 });
  // Dişliler: küçük (motor milinde) → ara → büyük (diferansiyel/aks); kapak açılmış gibi kasanın yanında
  const dis = new Group();
  const kucuk = disli(mz.celik, 0.06, 12, 0.04);
  kucuk.position.set(0, 0.07, 0);
  const buyuk = disli(mz.celik, 0.13, 26, 0.04);
  buyuk.position.set(0.02, -0.1, 0);
  const ara = disli(mz.celik, 0.085, 18, 0.035);
  ara.position.set(0.1, -0.0, -0.045);
  dis.add(kucuk, buyuk, ara);
  dis.position.set(kasa.position.x, M.y + 0.02, z0 + 0.1);
  grup.add(dis);
  hareket.push({ nesne: dis, yerinde: dis.position.clone(), patlak: new Vector3(kasa.position.x, M.y + 0.3, z0 + 0.82), gecikme: 0.2 });
  // Sürüş animasyonu: diş sayısı oranlarıyla (küçük 12 → ara 18 → büyük 26), görsel amaçlı
  donenler.push({ nesne: kucuk, oran: 1 }, { nesne: ara, oran: -12 / 18 }, { nesne: buyuk, oran: 12 / 26 });
}

function inverter(mz: Mz, hareket: Hareketli[], M: MotorYeri, grup: Group): Vector3 {
  const kutu = new Group();
  const govde = new Mesh(new RoundedBoxGeometry(0.34, 0.1, 0.3, 3, 0.02), mz.inverter);
  const serit = new Mesh(new BoxGeometry(0.3, 0.012, 0.012), mz.inverterSerit);
  serit.position.set(0, 0.03, 0.151);
  const kapak = new Mesh(new BoxGeometry(0.26, 0.008, 0.22), mz.lamine);
  kapak.position.y = 0.052;
  // Soğutma rakorları
  for (const yon of [1, -1]) {
    const rakor = new Mesh(new CylinderGeometry(0.014, 0.014, 0.05, 10), mz.celik);
    rakor.rotation.z = Math.PI / 2;
    rakor.position.set(-M.s * 0.19, 0, yon * 0.07);
    kutu.add(rakor);
  }
  kutu.add(govde, serit, kapak);
  const p = new Vector3(M.x + M.s * 0.02, M.y + MOTOR_OLCU.r + 0.07, M.z + 0.06);
  kutu.position.copy(p);
  grup.add(kutu);
  const patlak = new Vector3(p.x + M.s * 0.35, p.y + 0.95, p.z + 0.15);
  hareket.push({ nesne: kutu, yerinde: p.clone(), patlak, gecikme: 0.05 });
  return patlak;
}

/** Tahrikli aksın milleri (redüktörden tekerleklere). Hareket etmez; sürüşte döner. */
function aksMilleri(mz: Mz, M: MotorYeri, donenler: Donen[]): Group {
  const grup = new Group();
  const aksX = M.s > 0 ? ON_AKS : ARKA_AKS;
  const tekerZ = OLCU.genislik / 2 - OLCU.tekerGenislik / 2;
  for (const yon of [1, -1]) {
    const uz = tekerZ - 0.2;
    const mil = new Group();
    const g = new Mesh(new CylinderGeometry(0.018, 0.018, uz, 10), mz.celik);
    g.rotation.x = Math.PI / 2;
    // Dönüşün görünmesi için milin üzerinde küçük bir mafsal çıkıntısı
    const mafsal = new Mesh(new BoxGeometry(0.05, 0.012, 0.05), mz.dokum);
    mafsal.position.set(0, 0.022, yon * (uz / 2 - 0.05));
    mil.add(g, mafsal);
    mil.position.set(aksX, AKS_Y, yon * (0.1 + uz / 2));
    grup.add(mil);
    donenler.push({ nesne: mil, oran: -12 / 26 });
  }
  return grup;
}

// ---------------------------------------------------------------------------
// Şarj: OBC ve soket
// ---------------------------------------------------------------------------
const OBC_P = new Vector3(-1.98, 0.52, 0.18);
/**
 * Şarj soketinin araçtaki yeri (temsili; araçtan araca değişir). Arkada C sütunu altındaki
 * çeyrek panel, önde ön tekerleğin arkasındaki çamurluk. Yüzü aracın dışına bakar.
 */
const SOKET_YERI: Record<SoketYeri, Vector3> = {
  arkaSol: new Vector3(-1.82, 0.86, -0.93),
  arkaSag: new Vector3(-1.82, 0.86, 0.93),
  onSol: new Vector3(0.98, 0.84, -0.94),
  onSag: new Vector3(0.98, 0.84, 0.94),
};

function obc(mz: Mz, hareket: Hareketli[]): Group {
  const grup = new Group();
  grup.name = 'parca-obc';
  const kutu = new Group();
  const govde = new Mesh(new RoundedBoxGeometry(0.3, 0.09, 0.24, 3, 0.02), mz.obc);
  const serit = new Mesh(new BoxGeometry(0.012, 0.012, 0.2), mz.obcSerit);
  serit.position.set(0.151, 0.025, 0);
  // Üstte soğutucu kanatçıklar
  for (let i = 0; i < 7; i++) {
    const kanat = new Mesh(new BoxGeometry(0.24, 0.025, 0.006), mz.aluminyum);
    kanat.position.set(0, 0.055, -0.09 + i * 0.03);
    kutu.add(kanat);
  }
  kutu.add(govde, serit);
  kutu.position.copy(OBC_P);
  grup.add(kutu);
  hareket.push({ nesne: kutu, yerinde: OBC_P.clone(), patlak: new Vector3(OBC_P.x - 0.55, OBC_P.y + 0.75, OBC_P.z + 0.05), gecikme: 0.05 });
  return grup;
}

/** Üstü düz kesilmiş daire (Tip 2 girişinin dış hattı); merkez (0, cy), düz kenar y = cy + duz. */
function duzUstluDaire(r: number, duz: number, cy: number, adim = 40): Shape {
  const sekil = new Shape();
  const a = Math.asin(duz / r);
  // Düz kenarın sağ ucundan başlayıp alttan dolanarak sol uca; kapanış düz kenarı çizer
  for (let i = 0; i <= adim; i++) {
    const t = a - (i / adim) * (Math.PI + 2 * a);
    const x = r * Math.cos(t);
    const y = cy + r * Math.sin(t);
    if (i === 0) sekil.moveTo(x, y);
    else sekil.lineTo(x, y);
  }
  sekil.closePath();
  return sekil;
}

/** Köşeleri yuvarlatılmış dikdörtgen (CCS2'nin alttaki DC bölümü); merkez (0, cy). */
function yuvarlakDikdortgen(g: number, y: number, r: number, cy: number): Shape {
  const s = new Shape();
  const x0 = -g / 2, x1 = g / 2, y0 = cy - y / 2, y1 = cy + y / 2;
  s.moveTo(x0 + r, y0);
  s.lineTo(x1 - r, y0);
  s.quadraticCurveTo(x1, y0, x1, y0 + r);
  s.lineTo(x1, y1 - r);
  s.quadraticCurveTo(x1, y1, x1 - r, y1);
  s.lineTo(x0 + r, y1);
  s.quadraticCurveTo(x0, y1, x0, y1 - r);
  s.lineTo(x0, y0 + r);
  s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}

/**
 * Adım 19: şarj girişi, Tip 2 (IEC 62196-2) + CCS2 / Combo 2 (IEC 62196-3) düzeninde:
 * üstte düz kenarlı yuvarlak Tip 2 bölümü — en üst sırada iki küçük sinyal pimi (PP, CP),
 * ortada üç pim (ortadaki koruyucu toprak PE, yanlardakiler AC güç), altta iki AC güç pimi —
 * ve altında iki büyük DC pimli bölüm. Pimlerin satır düzeni standarttaki gibidir; ölçüler
 * ve L1/L2/L3/N'nin tek tek yeri birebir değildir (temsili).
 */
function soket(mz: Mz, hareket: Hareketli[], yer: SoketYeri): { grup: Group; patlak: Vector3 } {
  const grup = new Group();
  grup.name = 'parca-soket';
  const kutu = new Group();
  const ON = -0.04; // plakanın ön yüzü (yüz −z'ye bakar)
  const T2_Y = 0.032; // Tip 2 bölümünün merkezi
  const T2_R = 0.046;
  const DC_Y = -0.058; // DC bölümünün merkezi

  // Taban plaka
  const plaka = new Mesh(new RoundedBoxGeometry(0.14, 0.2, 0.05, 3, 0.02), mz.soketGovde);
  plaka.position.set(0, -0.01, ON + 0.025);
  kutu.add(plaka);

  // Pembe çerçeveler (parça rengi): Tip 2 ve DC bölümlerinin ağız kenarları
  const kenar = (dis: Shape, ic: Shape, derinlik: number) => {
    dis.holes.push(ic);
    const geo = new ExtrudeGeometry(dis, { depth: derinlik, bevelEnabled: false, curveSegments: 8 });
    const m = new Mesh(geo, mz.soketHalka);
    // Extrude +z yönünde; ön yüz −z'de olsun diye çevrilir
    m.rotation.y = Math.PI;
    m.position.z = ON;
    return m;
  };
  const DUZ = 0.034;
  kutu.add(kenar(duzUstluDaire(T2_R + 0.006, DUZ + 0.006, T2_Y), duzUstluDaire(T2_R, DUZ, T2_Y), 0.016));
  kutu.add(kenar(yuvarlakDikdortgen(0.096, 0.05, 0.016, DC_Y), yuvarlakDikdortgen(0.084, 0.038, 0.011, DC_Y), 0.016));
  // Ağızların dibi (koyu): pimler buradan çıkar
  const dip1 = new Mesh(new ExtrudeGeometry(duzUstluDaire(T2_R, DUZ, T2_Y), { depth: 0.001, bevelEnabled: false }), mz.soketYuva);
  const dip2 = new Mesh(new ExtrudeGeometry(yuvarlakDikdortgen(0.084, 0.038, 0.011, DC_Y), { depth: 0.001, bevelEnabled: false }), mz.soketYuva);
  for (const d of [dip1, dip2]) {
    d.rotation.y = Math.PI;
    d.position.z = ON - 0.0005;
    kutu.add(d);
  }

  const pim = (x: number, y: number, r: number, uzunluk: number) => {
    const p = new Mesh(new CylinderGeometry(r, r, uzunluk, 14), mz.pin);
    p.rotation.x = Math.PI / 2;
    p.position.set(x, y, ON - uzunluk / 2);
    kutu.add(p);
  };
  // Tip 2: üst sıra sinyal (PP, CP) — küçük; orta sıra AC · PE · AC; alt sıra AC · AC
  pim(-0.017, T2_Y + 0.025, 0.0042, 0.01);
  pim(0.017, T2_Y + 0.025, 0.0042, 0.01);
  pim(-0.027, T2_Y + 0.002, 0.0068, 0.012);
  pim(0, T2_Y + 0.002, 0.0068, 0.012);
  pim(0.027, T2_Y + 0.002, 0.0068, 0.012);
  pim(-0.0155, T2_Y - 0.022, 0.0068, 0.012);
  pim(0.0155, T2_Y - 0.022, 0.0068, 0.012);
  // CCS2: iki büyük DC pimi
  pim(-0.022, DC_Y, 0.0095, 0.012);
  pim(0.022, DC_Y, 0.0095, 0.012);

  // Arka kutu (bağlantı)
  const arka = new Mesh(new BoxGeometry(0.11, 0.16, 0.07), mz.soketGovde);
  arka.position.set(0, -0.01, 0.08);
  kutu.add(arka);
  const p = SOKET_YERI[yer];
  const sz = Math.sign(p.z);
  // Sağ taraftaki soketin yüzü +z'ye baksın
  if (sz > 0) kutu.rotation.y = Math.PI;
  kutu.position.copy(p);
  grup.add(kutu);
  const sx = p.x < 0 ? -1 : 1;
  const patlak = new Vector3(p.x + sx * 0.35, p.y + 0.5, p.z + sz * 0.55);
  hareket.push({ nesne: kutu, yerinde: p.clone(), patlak, gecikme: 0 });
  return { grup, patlak };
}

// ---------------------------------------------------------------------------
// Soğutma: önde ısı eşanjörü + pompa
// ---------------------------------------------------------------------------
const RADYATOR_P = new Vector3(2.08, 0.46, 0);
const POMPA_P = new Vector3(1.72, 0.36, 0.38);

function sogutma(mz: Mz, hareket: Hareketli[]): Group {
  const grup = new Group();
  grup.name = 'parca-sogutma';
  const radyator = new Group();
  const cerceve = new Mesh(new BoxGeometry(0.05, 0.3, 1.0), mz.radyator);
  radyator.add(cerceve);
  for (let i = 0; i < 18; i++) {
    const pt = new Mesh(new BoxGeometry(0.052, 0.27, 0.006), mz.lamine);
    pt.position.z = -0.46 + i * (0.92 / 17);
    radyator.add(pt);
  }
  for (const yon of [1, -1]) {
    const tank = new Mesh(new BoxGeometry(0.06, 0.3, 0.05), mz.siyah);
    tank.position.z = yon * 0.52;
    radyator.add(tank);
  }
  radyator.rotation.z = 0.12;
  radyator.position.copy(RADYATOR_P);
  grup.add(radyator);
  hareket.push({ nesne: radyator, yerinde: RADYATOR_P.clone(), patlak: new Vector3(RADYATOR_P.x + 0.55, RADYATOR_P.y + 0.42, 0), gecikme: 0.05 });

  const pompa = new Group();
  const govde = new Mesh(new CylinderGeometry(0.05, 0.05, 0.12, 20), mz.siyah);
  govde.rotation.z = Math.PI / 2;
  const kapak = new Mesh(new CylinderGeometry(0.055, 0.055, 0.03, 20), mz.radyator);
  kapak.rotation.z = Math.PI / 2;
  kapak.position.x = 0.07;
  pompa.add(govde, kapak);
  pompa.position.copy(POMPA_P);
  grup.add(pompa);
  hareket.push({ nesne: pompa, yerinde: POMPA_P.clone(), patlak: new Vector3(POMPA_P.x + 0.3, POMPA_P.y + 0.42, POMPA_P.z + 0.3), gecikme: 0.1 });
  return grup;
}

/** Patlak konumlar arasında boru/kablo (yalnızca görünüm tamamen açıkken görünür). */
function boru(m: Material, egri: CatmullRomCurve3, r: number): Mesh {
  return new Mesh(new TubeGeometry(egri, Math.max(24, egri.points.length * 12), r, 8, false), m);
}
const egri = (noktalar: Vector3[]) => new CatmullRomCurve3(noktalar, false, 'centripetal');

/**
 * Dış şarj cihazları (adım 6). Markasız, genel biçim: AC için direğe asılı küçük ev tipi ünite
 * (wallbox), DC için daha büyük bir istasyon dolabı. Yalnızca şarj akışı animasyonunda görünür.
 * `cikis`: kablonun cihazdan çıktığı nokta (cihazın yerel koordinatında).
 */
function sarjCihazlari(mz: Mz): Record<'ac' | 'dc', Group> {
  const ac = new Group();
  ac.name = 'cihaz-ac';
  const taban = new Mesh(new CylinderGeometry(0.16, 0.18, 0.03, 24), mz.cihazKoyu);
  taban.position.y = 0.015;
  const direk = new Mesh(new RoundedBoxGeometry(0.1, 1.05, 0.1, 2, 0.02), mz.cihaz);
  direk.position.y = 0.55;
  const kutu = new Mesh(new RoundedBoxGeometry(0.3, 0.4, 0.13, 3, 0.04), mz.cihaz);
  kutu.position.set(0, 0.98, 0.1);
  const on = new Mesh(new RoundedBoxGeometry(0.24, 0.32, 0.01, 2, 0.004), mz.cihazKoyu);
  on.position.set(0, 0.99, 0.168);
  const isik = new Mesh(new BoxGeometry(0.12, 0.012, 0.006), mz.cihazIsik);
  isik.position.set(0, 1.08, 0.175);
  // Kablo askısı (kablo kutunun altından çıkar)
  const aski = new Mesh(new TorusGeometry(0.06, 0.012, 8, 20, Math.PI), mz.cihazKoyu);
  aski.rotation.z = Math.PI;
  aski.position.set(0, 0.62, 0.08);
  ac.add(taban, direk, kutu, on, isik, aski);
  ac.userData.cikis = new Vector3(0, 0.78, 0.13);

  const dc = new Group();
  dc.name = 'cihaz-dc';
  const dolap = new Mesh(new RoundedBoxGeometry(0.62, 1.75, 0.4, 3, 0.05), mz.cihaz);
  dolap.position.y = 0.875;
  const ekran = new Mesh(new RoundedBoxGeometry(0.4, 0.3, 0.012, 2, 0.006), mz.cihazKoyu);
  ekran.position.set(0, 1.3, 0.2);
  const serit = new Mesh(new BoxGeometry(0.5, 0.016, 0.006), mz.cihazIsik);
  serit.position.set(0, 1.62, 0.205);
  const kilif = new Mesh(new RoundedBoxGeometry(0.12, 0.2, 0.08, 2, 0.02), mz.cihazKoyu);
  kilif.position.set(0.22, 0.9, 0.22);
  const altBant = new Mesh(new BoxGeometry(0.64, 0.08, 0.42), mz.cihazKoyu);
  altBant.position.y = 0.04;
  dc.add(dolap, ekran, serit, kilif, altBant);
  dc.userData.cikis = new Vector3(0.22, 0.82, 0.24);
  for (const g of [ac, dc]) g.visible = false;
  return { ac, dc };
}

/**
 * Adım 34 — ev elektrik panosu (sigorta kutusu): markasız, genel biçim. Kısa bir direğe asılı gri kutu;
 * ön kapağın üstünde bir sıra sigorta anahtarı. Yalnızca AC şarj akışında, wallbox'ın yanında görünür.
 * `cikis`: besleme hattının kutudan çıktığı nokta (yerel koordinat).
 */
/** Adım 34: panonun wallbox'a göre yeri (m): araçtan dışarı ve yana (deneme günlüğü). */
const PANO_YERI = { disa: 0.85, yana: 0.15 };

function evPanosuOlustur(mz: Mz): Group {
  const g = new Group();
  // 'cihaz-' öneki: vurgulamada şarj cihazları gibi hiç soluklaşmaz
  g.name = 'cihaz-pano';
  const taban = new Mesh(new BoxGeometry(0.2, 0.03, 0.14), mz.cihazKoyu);
  taban.position.y = 0.015;
  const direk = new Mesh(new RoundedBoxGeometry(0.08, 0.86, 0.06, 2, 0.015), mz.cihazKoyu);
  direk.position.set(0, 0.45, -0.04);
  const kutu = new Mesh(new RoundedBoxGeometry(0.38, 0.46, 0.12, 3, 0.025), mz.cihaz);
  kutu.position.set(0, 1.02, 0.03);
  const kapak = new Mesh(new RoundedBoxGeometry(0.32, 0.4, 0.008, 2, 0.003), mz.cihazKoyu);
  kapak.position.set(0, 1.02, 0.093);
  g.add(taban, direk, kutu, kapak);
  // Sigorta sırası: kapağın üst yarısında küçük açık renkli anahtarlar
  for (let i = 0; i < 6; i++) {
    const a = new Mesh(new BoxGeometry(0.032, 0.07, 0.014), mz.cihaz);
    a.position.set(-0.11 + i * 0.044, 1.1, 0.1);
    g.add(a);
  }
  const isik = new Mesh(new BoxGeometry(0.06, 0.012, 0.006), mz.cihazIsik);
  isik.position.set(0.1, 0.9, 0.1);
  g.add(isik);
  g.userData.cikis = new Vector3(0, 0.79, 0.03);
  g.visible = false;
  return g;
}

export function bilesenlerOlustur(varyant: Varyant = VARSAYILAN_VARYANT): Bilesenler {
  const mz = malzemeler();
  const kok = new Group();
  kok.name = 'bilesenler';
  const hareket: Hareketli[] = [];
  const dolumSeritleri: Mesh[] = [];
  const ustRenk = mz.modulUst.color.clone();
  const ustIsik = mz.modulUst.emissive.clone();
  const dolumGoster = (oran: number | null) => {
    // Şarjda modül üstleri koyulaşır ki parlak şerit (doluluk) seçilsin
    mz.modulUst.color.copy(oran == null ? ustRenk : DOLUM_ZEMIN);
    mz.modulUst.emissive.copy(oran == null ? ustIsik : DOLUM_ZEMIN_ISIK);
    for (const s of dolumSeritleri) {
      s.visible = oran != null;
      s.scale.z = Math.max(0.02, Math.min(1, oran ?? 0));
    }
  };
  const donenler: Donen[] = [];

  // Tahrik üniteleri: çekiş türüne göre arka, ön ya da her iki aks
  const motorlar: MotorYeri[] =
    varyant.cekis === 'arka' ? [motorYeri(-1)] : varyant.cekis === 'on' ? [motorYeri(1)] : [motorYeri(-1), motorYeri(1)];
  const motorG = new Group();
  motorG.name = 'parca-motor';
  const reduktorG = new Group();
  reduktorG.name = 'parca-reduktor';
  const inverterG = new Group();
  inverterG.name = 'parca-inverter';
  const invPatlak: Vector3[] = [];
  const aks = new Group();
  for (const M of motorlar) {
    motor(mz, hareket, M, motorG, donenler);
    reduktor(mz, hareket, M, reduktorG, donenler);
    invPatlak.push(inverter(mz, hareket, M, inverterG));
    aks.add(aksMilleri(mz, M, donenler));
  }
  const sok = soket(mz, hareket, varyant.soket);

  const parcalar: Record<ParcaAdi, Group> = {
    batarya: batarya(mz, hareket, dolumSeritleri),
    motor: motorG,
    reduktor: reduktorG,
    inverter: inverterG,
    obc: obc(mz, hareket),
    soket: sok.grup,
    sogutma: sogutma(mz, hareket),
    kablo: new Group(),
  };
  parcalar.kablo.name = 'parca-kablo';
  for (const g of Object.values(parcalar)) kok.add(g);
  kok.add(aks);

  // Patlak konumlara göre kablolar ve soğutma hattı
  const patlak = (n: Object3D) => hareket.find((h) => h.nesne === n)?.patlak.clone() ?? new Vector3();
  const batArkaP = new Vector3(BAT.xArka * 1.18 + 0.05, BAT.yUst + 0.28, 0.2);
  const batOnP = new Vector3(BAT.xOn * 1.12, BAT.yUst + 0.26, -0.3);
  const soketP = sok.patlak;
  const sz = Math.sign(SOKET_YERI[varyant.soket].z);
  const soketOnde = SOKET_YERI[varyant.soket].x > 0;
  const obcP = patlak(parcalar.obc.children[0]);
  /** İki nokta arasında yukarı kavisli yol (ara nokta yükseltilir, isteğe bağlı yana kaydırılır). */
  const kavis = (a: Vector3, b: Vector3, yuk: number, yan = new Vector3()) =>
    egri([a, a.clone().lerp(b, 0.5).add(new Vector3(0, yuk, 0)).add(yan), b]);

  // Yüksek gerilim (turuncu): soket → OBC (AC), soket → batarya (DC), OBC → batarya, batarya → inverter → motor
  const soketCikis = soketP.clone().add(new Vector3(0, -0.02, -sz * 0.1));
  const soketBatHedef = soketOnde ? batOnP.clone().add(new Vector3(0, 0, sz * 0.45 + 0.3)) : batArkaP.clone().add(new Vector3(0, 0, sz * 0.45 - 0.2));
  const yollar = {
    soketObc: soketOnde
      ? // Ön soketten arkadaki OBC'ye: bataryanın üstünden değil, yanından
        egri([soketCikis, new Vector3(0.5, 1.0, sz * 1.2), new Vector3(-1.5, 1.05, sz * 1.1), obcP.clone().add(new Vector3(0.12, 0, sz * 0.1))])
      : egri([soketCikis, new Vector3(-2.3, 1.25, sz * 0.6), obcP.clone().add(new Vector3(-0.05, 0, sz * 0.1))]),
    soketBat: soketOnde
      ? kavis(soketCikis.clone().add(new Vector3(-0.02, -0.04, 0)), soketBatHedef, 0.05)
      : egri([soketCikis.clone().add(new Vector3(0.02, -0.04, 0)), new Vector3(-1.75, 0.95, sz * 0.9), soketBatHedef]),
    obcBat: egri([obcP.clone().add(new Vector3(0.12, -0.03, 0)), new Vector3(-1.75, 0.95, 0.3), batArkaP]),
    batInv: invPatlak.map((p) => {
      const on = p.x > 0;
      const bas = on ? batOnP.clone().add(new Vector3(0, 0, 0.12)) : batArkaP.clone().add(new Vector3(0, 0, 0.12));
      return on
        ? egri([bas, new Vector3(1.35, 1.1, 0.35), p.clone().add(new Vector3(-0.12, 0, 0.1))])
        : egri([bas, new Vector3(-1.5, 1.05, 0.35), p.clone().add(new Vector3(0.12, 0, 0.1))]);
    }),
    invMotor: motorlar.map((M, i) => {
      const p = invPatlak[i];
      return egri([p.clone().add(new Vector3(M.s * 0.05, -0.04, -0.12)), new Vector3(p.x + M.s * 0.1, 1.05, -0.2), statorPatlak(M).add(new Vector3(0, 0.15, 0))]);
    }),
  };
  const k = 0.022;
  parcalar.kablo.add(
    boru(mz.kablo, yollar.soketObc, k),
    boru(mz.kablo, yollar.soketBat, k),
    boru(mz.kablo, yollar.obcBat, k),
    ...yollar.batInv.map((e) => boru(mz.kablo, e, k)),
    ...yollar.invMotor.map((e) => boru(mz.kablo, e, k * 0.8)),
  );
  // Soğutma (camgöbeği): radyatör → pompa → batarya altı → inverter(ler) → radyatör
  const radP = patlak(parcalar.sogutma.children[0]);
  const pompaP = patlak(parcalar.sogutma.children[1]);
  const s = 0.018;
  const arkaInv = invPatlak.find((p) => p.x < 0);
  const onInv = invPatlak.find((p) => p.x > 0);
  const sogutmaYollari = [
    egri([radP.clone().add(new Vector3(-0.03, -0.1, 0.4)), new Vector3(2.1, 0.75, 0.6), pompaP.clone().add(new Vector3(0.05, 0, 0))]),
    egri([pompaP.clone().add(new Vector3(-0.06, 0, 0)), new Vector3(1.3, 0.62, 0.55), batOnP.clone().add(new Vector3(0, -0.05, 0.85))]),
    egri([batOnP.clone().add(new Vector3(-0.2, -0.05, 0.85)), new Vector3(-0.3, 0.5, 0.86), batArkaP.clone().add(new Vector3(0, -0.08, 0.66))]),
  ];
  if (arkaInv) {
    sogutmaYollari.push(
      egri([batArkaP.clone().add(new Vector3(-0.05, -0.08, 0.66)), new Vector3(-1.75, 1.1, 0.55), arkaInv.clone().add(new Vector3(0.2, 0, 0.07))]),
      egri([arkaInv.clone().add(new Vector3(0.2, 0, -0.07)), new Vector3(-1.2, 1.25, -0.75), new Vector3(0.6, 1.0, -0.8), radP.clone().add(new Vector3(-0.03, 0.1, -0.4))]),
    );
  }
  if (onInv) {
    sogutmaYollari.push(
      egri([pompaP.clone().add(new Vector3(0, 0.05, 0.02)), new Vector3(1.95, 1.2, 0.45), onInv.clone().add(new Vector3(0.2, 0, 0.07))]),
      egri([onInv.clone().add(new Vector3(-0.2, 0, -0.07)), new Vector3(2.05, 1.3, -0.5), radP.clone().add(new Vector3(-0.03, 0.1, -0.4))]),
    );
  }
  if (!arkaInv) {
    // Önden çekişte de batarya devresi radyatöre dönsün
    sogutmaYollari.push(egri([batArkaP.clone().add(new Vector3(-0.05, -0.08, -0.4)), new Vector3(-0.2, 1.0, -0.85), new Vector3(1.4, 0.95, -0.7), radP.clone().add(new Vector3(-0.03, 0.1, -0.4))]));
  }
  parcalar.sogutma.add(...sogutmaYollari.map((e) => boru(mz.sogutma, e, s)));

  // Dış şarj cihazları: soket tarafında, aracın çaprazında (platformun içinde)
  const cihazlar = sarjCihazlari(mz);
  const cihazYer = new Vector3(soketOnde ? 2.3 : -2.3, 0, sz * 1.75);
  const sarjYollari = {} as Record<'ac' | 'dc', CatmullRomCurve3>;
  for (const tur of ['ac', 'dc'] as const) {
    const c = cihazlar[tur];
    c.position.copy(cihazYer);
    // Ön yüzü aracın merkezine baksın
    c.rotation.y = Math.atan2(-cihazYer.x, -cihazYer.z);
    c.updateMatrixWorld(true);
    const cikis = (c.userData.cikis as Vector3).clone().applyMatrix4(c.matrix);
    const fis = soketP.clone().add(new Vector3(0, 0, sz * 0.06));
    // Kablo yere doğru sarkar, sonra sokete yükselir
    const orta = cikis.clone().lerp(fis, 0.5);
    orta.y = 0.25;
    const yol = egri([cikis, cikis.clone().lerp(orta, 0.55).setY(0.4), orta, fis.clone().add(new Vector3(0, -0.25, sz * 0.25)), fis]);
    sarjYollari[tur] = yol;
    const kablo = boru(mz.sarjKablo, yol, 0.02);
    // Fiş: soketin önünde
    const fisG = new Mesh(new CylinderGeometry(0.07, 0.06, 0.12, 20), mz.cihazKoyu);
    fisG.rotation.x = Math.PI / 2;
    fisG.position.copy(fis.clone().add(new Vector3(0, 0, sz * 0.02)));
    // Kablo ve fiş cihaz grubuna, dünya koordinatında eklensin
    // Adım 27: cihazın etiketi kablo / fişe değil gövdeye bağlansın
    kablo.userData.etiketDisi = true;
    fisG.userData.etiketDisi = true;
    const ters = c.matrix.clone().invert();
    kablo.applyMatrix4(ters);
    fisG.applyMatrix4(ters);
    c.add(kablo, fisG);
    kok.add(c);
  }

  // Adım 34: ev panosu wallbox'ın dış yanında (aracın ucundan uzakta), aracı örtmesin; besleme hattı
  // panodan yere iner, yerde wallbox direğine gider ve direğin yanından üniteye çıkar.
  const evPanosu = evPanosuOlustur(mz);
  // Araç boyunca dışarı (x) ve biraz kameraya doğru (z); ön yüzü şarj akışındaki kameraya baksın
  // (sahne.ts → akis: yatay bakış yönü (-soketYonu.x × 1,6, soketYonu.z))
  evPanosu.position.copy(cihazYer).add(new Vector3(Math.sign(cihazYer.x) * PANO_YERI.disa, 0, sz * PANO_YERI.yana));
  evPanosu.rotation.y = Math.atan2(soketOnde ? -0.72 : 0.72, sz);
  evPanosu.updateMatrixWorld(true);
  const acM = cihazlar.ac.matrix;
  const pCikis = (evPanosu.userData.cikis as Vector3).clone().applyMatrix4(evPanosu.matrix);
  // Wallbox direğinin panoya bakan yanı (yerel x), direk 0,1 m geniş
  const direkYani = new Vector3().copy(evPanosu.position).applyMatrix4(acM.clone().invert()).x >= 0 ? 0.075 : -0.075;
  const wb = (x: number, y: number, z: number) => new Vector3(x, y, z).applyMatrix4(acM);
  const pYer = pCikis.clone().setY(0.04);
  const wbYer = wb(direkYani, 0.04, 0);
  const besleme = egri([
    pCikis,
    pCikis.clone().setY(0.4),
    pYer.clone().setY(0.1),
    pYer.clone().lerp(wbYer, 0.08),
    pYer.clone().lerp(wbYer, 0.5),
    wbYer.clone().lerp(pYer, 0.08),
    wbYer.clone().setY(0.1),
    wb(direkYani, 0.5, 0),
    wb(direkYani, 0.8, 0.02),
    wb(direkYani * 0.4, 0.86, 0.06),
  ]);
  const beslemeKablo = boru(mz.sarjKablo, besleme, 0.016);
  beslemeKablo.userData.etiketDisi = true;
  beslemeKablo.applyMatrix4(evPanosu.matrix.clone().invert());
  evPanosu.add(beslemeKablo);
  kok.add(evPanosu);

  // Akış yolları ve akışta yer alan parçalar.
  // Adım 25: sürüşte, geri kazanımda ve DC hızlı şarjda soğutma sıvısı da dolaşır (ısı radyatöre taşınır);
  // yavaş AC şarjda karşılaştırma için gösterilmez.
  const sogutmaAkisi = sogutmaYollari.map((e) => ({ egri: e, akim: 'sogutma' as const, bolum: 'sogutma' as const }));
  const akisYollari: Record<AkisTuru, AkisYolu[]> = {
    surus: [
      ...yollar.batInv.map((e) => ({ egri: e, akim: 'dc' as const, bolum: 'batInv' as const })),
      ...yollar.invMotor.map((e) => ({ egri: e, akim: 'ac' as const, bolum: 'invMotor' as const })),
      ...sogutmaAkisi,
    ],
    // Adım 24: rejeneratif frenleme — aynı kablolar, ters yön: motor (AC üretir) → inverter → batarya (DC)
    geri: [
      ...yollar.invMotor.map((e) => ({ egri: egri([...e.points].reverse()), akim: 'ac' as const, bolum: 'invMotor' as const })),
      ...yollar.batInv.map((e) => ({ egri: egri([...e.points].reverse()), akim: 'dc' as const, bolum: 'batInv' as const })),
      ...sogutmaAkisi,
    ],
    ac: [
      { egri: besleme, akim: 'ac', bolum: 'besleme' },
      { egri: sarjYollari.ac, akim: 'ac', bolum: 'sarj' },
      { egri: yollar.soketObc, akim: 'ac', bolum: 'soketObc' },
      { egri: yollar.obcBat, akim: 'dc', bolum: 'obcBat' },
    ],
    dc: [
      { egri: sarjYollari.dc, akim: 'dc', bolum: 'sarj' },
      { egri: yollar.soketBat, akim: 'dc', bolum: 'soketBat' },
      ...sogutmaAkisi,
    ],
  };
  const akisParcalari: Record<AkisTuru, ParcaAdi[]> = {
    surus: ['batarya', 'inverter', 'motor', 'reduktor', 'kablo', 'sogutma'],
    geri: ['motor', 'inverter', 'batarya', 'reduktor', 'kablo', 'sogutma'],
    ac: ['batarya', 'obc', 'soket', 'kablo'],
    dc: ['batarya', 'soket', 'kablo', 'sogutma'],
  };
  const tahrikMerkezi = motorlar.reduce((t, M) => t.add(statorPatlak(M)), new Vector3()).divideScalar(motorlar.length);
  const surusMerkezi = new Vector3(motorlar.length > 1 ? 0 : tahrikMerkezi.x * 0.75, 0.75, 0.1);
  const akisMerkezi: Record<AkisTuru, Vector3> = {
    surus: surusMerkezi,
    geri: surusMerkezi.clone(),
    ac: new Vector3(cihazYer.x * 0.5, 0.75, sz * 0.7),
    dc: new Vector3(cihazYer.x * 0.5, 0.8, sz * 0.7),
  };

  // Patlatma: her parça kendi gecikmesiyle; kablolar/borular sonda belirir
  const yumusat = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const patlat = (t: number) => {
    for (const h of hareket) {
      const u = yumusat(Math.min(Math.max((t - h.gecikme) / (1 - h.gecikme), 0), 1));
      if (h.ara) {
        // İki aşamalı yol (yerinde → ara → patlak), ikinci dereceden Bezier
        const v = 1 - u;
        h.nesne.position
          .copy(h.yerinde)
          .multiplyScalar(v * v)
          .addScaledVector(h.ara, 2 * u * v)
          .addScaledVector(h.patlak, u * u);
      } else h.nesne.position.lerpVectors(h.yerinde, h.patlak, u);
    }
    const gorunurluk = Math.min(Math.max((t - 0.85) / 0.15, 0), 1);
    mz.kablo.opacity = gorunurluk;
    mz.sogutma.opacity = gorunurluk;
    const kabloGorunsun = gorunurluk > 0.001;
    for (const g of [parcalar.kablo, parcalar.sogutma]) {
      for (const c of g.children) if (c instanceof Mesh && c.geometry instanceof TubeGeometry) c.visible = kabloGorunsun;
    }
  };
  patlat(0);

  const donder = (aci: number) => {
    for (const d of donenler) d.nesne.rotation.z += aci * d.oran;
  };


  return {
    kok,
    patlat,
    parcalar,
    malzemeler: Object.values(mz),
    varyant,
    akisYollari,
    akisParcalari,
    sarjCihazi: cihazlar,
    evPanosu,
    donder,
    soketYonu: new Vector3(soketOnde ? 0.45 : -0.45, 0.4, sz).normalize(),
    akisMerkezi,
    dolumGoster,
  };
}

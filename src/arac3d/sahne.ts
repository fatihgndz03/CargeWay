/**
 * Temsili 3D araç sahnesi (adım 1: altyapı, adım 2: stilize gövde → govde.ts, adım 3: içeri girme,
 * adım 4: patlatılmış görünüm → bilesenler.ts).
 *
 * Bu dosya ve three.js YALNIZCA /deneme/arac-3d sayfasında, sayfa açıldıktan sonra
 * dinamik import ile yüklenir; ana pakete girmez.
 *
 * Kurallar (docs/arac-3d-plan.md): geometri kodla üretilir, dış 3D dosyası / telifli doku yok,
 * gerçek bir aracın tasarımı ya da logosu taklit edilmez.
 */
import {
  ACESFilmicToneMapping,
  Box3,
  CanvasTexture,
  CatmullRomCurve3,
  CircleGeometry,
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Line,
  type Material,
  type Object3D,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  RingGeometry,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { kadrajHesapla, kutuNoktalari } from './kadraj';
import { aracOlustur, type KapiAdi, type KapiBilgisi } from './govde';
import { modeldenArac } from './modelArac';
import { studyoOrtami } from './studyo';
// Yalnızca tür: renk listesi bileşen tarafında kalır (sahne parçasıyla ortak modül döngüsel parça yaratıyordu)
import type { BoyaTanimi } from './renkler';
import {
  type AkisBolumu,
  type AkisTuru,
  bilesenlerOlustur,
  type Bilesenler,
  PARCA_ADLARI,
  PARCA_RENK,
  type ParcaAdi,
  VARSAYILAN_VARYANT,
  type Varyant,
} from './bilesenler';
import { akisCiz, type AkisCizimi, type AkisTempo } from './akis';
import { type Etiket, etiketKatmani } from './etiketler';

/** Adım 27: sahnedeki kısa etiket adları (parçalar ve şarj cihazları). */
export type EtiketAdlari = Record<EtiketliParca | 'cihazAc' | 'cihazDc' | 'pano', string>;
type EtiketliParca = 'batarya' | 'motor' | 'reduktor' | 'inverter' | 'obc' | 'soket';
/**
 * Adım 27: etiketlenen parçalar, çakışmada öncelik sırasıyla. Kablo ve soğutma hattı tüm araca yayıldığı
 * için tek bir noktaya bağlanan etiket yanıltıcı olurdu → etiketsiz (parça listesinde var).
 */
const ETIKETLI: EtiketliParca[] = ['batarya', 'motor', 'inverter', 'soket', 'obc', 'reduktor'];
const etiketli = (a: string): a is EtiketliParca => (ETIKETLI as string[]).includes(a);

export type SahneSecenekleri = {
  /** Blender modeli (modelArac.ts → modelYukle). Yoksa / yüklenemezse kodla üretilen araç kullanılır. */
  model?: Group;
  /** Adım 27: patlatılmış görünümdeki parça etiketlerinin metinleri (yoksa etiket gösterilmez). */
  etiketAdlari?: EtiketAdlari;
  /** Kullanıcı dokunana kadar yavaşça kendi etrafında dönsün mü? */
  otomatikDonus?: boolean;
  /** Başlangıç yerleşimi (araç detay sayfasında kaynaktaki çekiş / soket yeri). */
  varyant?: Varyant;
  /** Adım 41: başlangıç gövde rengi (yalnızca Blender modelinde). */
  boyaRengi?: BoyaTanimi;
  /** Sahne ilk kez çizildiğinde çağrılır (yükleniyor göstergesini kapatmak için). */
  hazir?: () => void;
  /** Dışarıda / geçişte / içeride durumu değişince çağrılır (düğmeleri göstermek için). */
  modDegisti?: (mod: Mod) => void;
  /** Patlatılmış görünümde bir parça seçilince / seçim kalkınca çağrılır (bilgi kartı için). */
  parcaSecildi?: (ad: ParcaAdi | null) => void;
  /** Enerji akışı animasyonu başlayınca / bitince çağrılır (akış kartı için). */
  akisDegisti?: (tur: AkisTuru | null) => void;
};

export type Mod = 'dis' | 'gecis' | 'ic' | 'parca';
export type { AkisTuru, KapiAdi, ParcaAdi, Varyant };

export type Sahne = {
  /** Kamerayı başlangıç açısına döndürür. */
  sifirla: () => void;
  /** Kapıyı açıp kamerayı o koltuğa götürür (varsayılan: sürücü kapısı). */
  iceriGir: (kapi?: KapiAdi) => void;
  /** Kamerayı dışarı alır ve kapıyı kapatır. */
  disariCik: () => void;
  /** Patlatılmış görünümü açar (true) ya da aracı yeniden birleştirir (false). */
  parcalar: (ac: boolean) => void;
  /** Patlatılmış görünümde parçayı vurgular ve kamerayı ona çevirir; null seçimi kaldırır. */
  parcaSec: (ad: ParcaAdi | null) => void;
  /** Klavyeyle gezinme: +1 sonraki, −1 önceki parça. */
  parcaKaydir: (adim: number) => void;
  /** Patlatılmış görünümde enerji akışı animasyonu (sürüş, AC şarj, DC hızlı şarj); null durdurur. */
  akis: (tur: AkisTuru | null) => void;
  /**
   * Adım 26 — adım adım anlatım: akış kartındaki `i`. adımın (0'dan) parçaları ve akış yolları öne çıkar,
   * diğerleri soluklaşır; null tüm akışı yeniden eşit gösterir. Kamera yerinde kalır.
   */
  akisAdimi: (i: number | null) => void;
  /** Adım 27: etiket metinlerini değiştirir (dil değişince). */
  etiketAdlari: (adlar: EtiketAdlari) => void;
  /** Yerleşim varyantını değiştirir (çekiş türü, soket yeri); sahnedeki bileşenler yeniden kurulur. */
  varyant: (v: Varyant) => void;
  /** Adım 41: gövde rengini değiştirir (yalnızca Blender modelinde; kodla üretilen yedek araçta etkisiz). */
  boyaRengi: (b: BoyaTanimi) => void;
  /** Gövde rengi değiştirilebiliyor mu (Blender modeli yüklendiyse). */
  renkDestekli: boolean;
  /** Sahneyi ve GPU kaynaklarını temizler. */
  kapat: () => void;
};

const YESIL = 0x22c55e;
const KAMERA_BASLANGIC = { x: 5.4, y: 2.5, z: 6.6 };
const HEDEF_Y = 0.72;
/**
 * Patlatılmış görünüm: gövde ne kadar yükselir, ne kadar saydamlaşır; kamera nereden bakar.
 * Deneme günlüğü: yarı saydam gövde (yerinde ya da yükseltilmiş) parçaları örtüyor ve yansımalar
 * parlak lekeler bırakıyordu → gövde yükselirken tamamen kaybolur; tekerlekler bağlam için kalır.
 */
const PATLAT = { kaldir: 0.7, opaklik: 0, sure: 1.8 };
const PARCA_KAMERA = { x: 4.4, y: 3.9, z: 5.6 };
const PARCA_HEDEF_Y = 0.75;
/**
 * Adım 5 — parça seçilince vurgulama yöntemi (deneme günlüğü):
 * 'soluk' = diğer parçalar koyu yarı saydam olur (seçilen), 'tel' = diğerleri tel kafes, 'isik' = yalnızca seçilen parlar.
 */
const VURGU: 'soluk' | 'tel' | 'isik' = 'soluk';
const ODAK_SURE = 0.9;
/** Masaüstünde bilgi kartı sahnenin sağını kaplar (w-80 + boşluk); seçilen parça kalan alanın ortasına kayar. */
const KART_PAYI_PX = (320 + 12) / 2;
/**
 * Parçaya özel kamera ayarı. Soket küçük ve yüzü aracın soluna (−z) bakar → o yandan ve yakından;
 * kablo ve soğutma hattı tüm araca yayılır → genel görünüm (deneme günlüğü: yakın odakta kesiliyordu).
 */
const ODAK: Partial<Record<ParcaAdi, { yon?: [number, number, number]; mesafe?: number; egim?: number }>> = {
  // Soketin yönü yerleşim varyantına göre değişir (bilesen.soketYonu); burada yalnızca mesafe
  soket: { mesafe: 1.5 },
  reduktor: { yon: [0.35, 0.45, 1] },
  kablo: { mesafe: 6.6, egim: 0.62 },
  sogutma: { mesafe: 7.2, egim: 0.62 },
};
/**
 * Adım 6 — enerji akışı. Yöntem deneme günlüğünde karşılaştırıldı ('parcacik' seçildi).
 * Tempo yalnızca görsel karşılaştırmadır: DC hızlı şarj daha yoğun ve hızlı, AC şarj daha seyrek.
 */
const AKIS_YONTEMI: 'parcacik' | 'serit' = 'parcacik';
/** Adım 23: doluluk şeridinin bir döngüsü (saniye; temsili). */
const DOLUM_DONGU: Record<'ac' | 'dc', { sure: number }> = { ac: { sure: 8 }, dc: { sure: 3.2 } };
const AKIS_TEMPO: Record<AkisTuru, AkisTempo> = {
  surus: { yogunluk: 7, hiz: 0.9 },
  geri: { yogunluk: 5, hiz: 0.7 },
  ac: { yogunluk: 4, hiz: 0.45 },
  dc: { yogunluk: 10, hiz: 1.3 },
};
/** Akışta kamera: hangi yükseklik açısından bakılır (uzaklık adım 12 kadrajıyla hesaplanır). */
const YUKARI = new Vector3(0, 1, 0);
/** Adım 33: radyatörün tahrik ünitesini örtme oranı başına kadraj puanına eklenen ceza katsayısı. */
const ORTME_CEZASI = 1.5;
const AKIS_KAMERA: Record<AkisTuru, { egim: number }> = {
  surus: { egim: 0.62 },
  geri: { egim: 0.62 },
  ac: { egim: 0.55 },
  dc: { egim: 0.55 },
};
/**
 * Adım 26 — akış kartındaki 4 maddenin (src/data/parcaBilgileri.ts → AKIS_BILGILERI) sahnedeki karşılığı:
 * hangi parçalar ve hangi akış yolları öne çıkar. 'tekerlek' = tekerlekler ve aks milleri.
 * Şarj cihazı (wallbox / istasyon) hiçbir zaman soluklaşmaz; 1. maddede zaten konu odur.
 */
type AdimVurgusu = { parcalar: (ParcaAdi | 'tekerlek')[]; bolumler: AkisBolumu[] };
const AKIS_ADIMLARI: Record<AkisTuru, AdimVurgusu[]> = {
  surus: [
    { parcalar: ['batarya'], bolumler: ['batInv'] },
    { parcalar: ['inverter', 'kablo'], bolumler: ['batInv', 'invMotor'] },
    { parcalar: ['motor', 'reduktor', 'tekerlek'], bolumler: ['invMotor'] },
    { parcalar: ['motor', 'inverter', 'batarya', 'kablo'], bolumler: ['invMotor', 'batInv'] },
  ],
  geri: [
    { parcalar: ['tekerlek', 'reduktor', 'motor'], bolumler: [] },
    { parcalar: ['motor'], bolumler: ['invMotor'] },
    { parcalar: ['inverter', 'batarya', 'kablo'], bolumler: ['batInv'] },
    { parcalar: ['batarya'], bolumler: ['batInv'] },
  ],
  ac: [
    { parcalar: [], bolumler: ['besleme', 'sarj'] },
    { parcalar: ['soket', 'obc', 'kablo'], bolumler: ['soketObc'] },
    { parcalar: ['obc', 'batarya', 'kablo'], bolumler: ['obcBat'] },
    { parcalar: ['obc'], bolumler: ['besleme', 'sarj', 'soketObc'] },
  ],
  dc: [
    { parcalar: [], bolumler: ['sarj'] },
    { parcalar: ['soket', 'kablo'], bolumler: ['sarj', 'soketBat'] },
    { parcalar: ['batarya', 'kablo'], bolumler: ['soketBat'] },
    { parcalar: ['batarya', 'sogutma'], bolumler: ['soketBat', 'sogutma'] },
  ],
};
/** Sürüş animasyonunda rotorun dönüş hızı (rad/sn, görsel). */
const ROTOR_HIZ = 7;
/**
 * Adım 24 — geri kazanım (rejeneratif frenleme) döngüsü (saniye; temsili): tekerlekler ve rotor
 * sürüş hızından yavaşlayarak döner, döngü başa sarar. Batarya şeridi bu sürede biraz yükselir.
 */
const GERI_DONGU = 4.5;
const GERI_DOLUM = { bas: 0.5, son: 0.56 } as const;
/** Tekerleğin dönen bir akış (sürüş / geri kazanım) olup olmadığı. */
const tahrikAkisi = (t: AkisTuru | null): t is 'surus' | 'geri' => t === 'surus' || t === 'geri';

/**
 * Zemin gölgesi: gerçek gölge haritası yerine tuvalde çizilen yumuşak radyal leke.
 * Deneme günlüğü: gölge haritası (PCFSoft) mobilde pahalı ve kenarı keskin; bu yöntem
 * tek doku + tek dörtgenle her cihazda aynı görünüyor.
 */
function zeminGolgesi(): Mesh {
  const tuval = document.createElement('canvas');
  tuval.width = tuval.height = 256;
  const ctx = tuval.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 128);
    g.addColorStop(0, 'rgba(0,0,0,0.85)');
    g.addColorStop(0.45, 'rgba(0,0,0,0.45)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const doku = new CanvasTexture(tuval);
  doku.colorSpace = SRGBColorSpace;
  const golge = new Mesh(
    new CircleGeometry(1, 48),
    new MeshBasicMaterial({ map: doku, transparent: true, depthWrite: false }),
  );
  golge.rotation.x = -Math.PI / 2;
  golge.scale.set(2.85, 1.45, 1);
  golge.position.y = 0.002;
  return golge;
}

/** Döner platform: koyu disk + ince yeşil halka. */
function platform(): Group {
  const grup = new Group();
  const disk = new Mesh(
    new CircleGeometry(3.0, 64),
    new MeshStandardMaterial({
      color: 0x161a17,
      roughness: 0.95,
      metalness: 0,
    }),
  );
  disk.rotation.x = -Math.PI / 2;
  const halka = new Mesh(
    new RingGeometry(2.97, 3.0, 128),
    new MeshBasicMaterial({ color: YESIL, transparent: true, opacity: 0.7 }),
  );
  halka.rotation.x = -Math.PI / 2;
  halka.position.y = 0.001;
  grup.add(disk, halka);
  return grup;
}

export function sahneKur(kap: HTMLElement, sec: SahneSecenekleri = {}): Sahne {
  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  // Adım 10: piksel oranı en fazla 2; kare süresi ölçülerek yavaş cihazda kademeli düşürülür (aşağıda)
  let pikselOrani = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pikselOrani);
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 1);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.touchAction = 'none';
  kap.appendChild(renderer.domElement);

  const sahne = new Scene();
  sahne.background = new Color(0x000000);

  const kamera = new PerspectiveCamera(40, 1, 0.1, 100);
  kamera.position.set(KAMERA_BASLANGIC.x, KAMERA_BASLANGIC.y, KAMERA_BASLANGIC.z);

  // Işık: gökyüzü/zemin dolgu + üstten anahtar ışık + arkadan yeşil kontur ışığı
  // Blender modelinde yansımalar stüdyo ortamından gelir; dolgu ışığı azaltılır (boya düz / mat görünmesin)
  sahne.add(new HemisphereLight(0xe5f9ec, 0x0a0a0a, sec.model ? 0.55 : 1.4));
  const anahtar = new DirectionalLight(0xffffff, 2.2);
  anahtar.position.set(4, 7, 5);
  // Kontur ışığı nötr: yeşil kontur parlak siyah tavanda ve çamurluklarda yeşil leke yapıyordu
  const kontur = new DirectionalLight(0xdbe7e0, 0.55);
  kontur.position.set(-5, 3, -6);
  sahne.add(anahtar, kontur);

  // Yansımalar için ortam haritası: three.js'in kodla ürettiği nötr "oda" (dış dosya yok).
  // Deneme günlüğü: ortam haritası olmadan boya ve cam düz/mat görünüyordu.
  const pmrem = new PMREMGenerator(renderer);
  const ortam = pmrem.fromScene(sec.model ? studyoOrtami() : new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  sahne.environment = ortam;
  sahne.environmentIntensity = sec.model ? 1.0 : 0.55;

  const arac = sec.model ? modeldenArac(sec.model) : aracOlustur();
  // Adım 41: gövde rengi (Blender modelinde boya tek malzeme: gövde, kapılar, ayna kabukları)
  const renkDestekli = Boolean(sec.model);
  const boyaRengi = (b: BoyaTanimi) => {
    if (!renkDestekli) return;
    const boya = arac.malzemeler.boya as MeshStandardMaterial;
    boya.color.setHex(b.renk);
    boya.metalness = b.metal;
    boya.roughness = b.puruz;
  };
  if (sec.boyaRengi) boyaRengi(sec.boyaRengi);
  let bilesen: Bilesenler = bilesenlerOlustur(sec.varyant ?? VARSAYILAN_VARYANT);
  sahne.add(platform(), zeminGolgesi(), arac.kok, bilesen.kok);

  const kontrol = new OrbitControls(kamera, renderer.domElement);
  kontrol.target.set(0, HEDEF_Y, 0);
  kontrol.enableDamping = true;
  kontrol.dampingFactor = 0.08;
  kontrol.enablePan = false;
  kontrol.minDistance = 4;
  kontrol.maxDistance = 12;
  kontrol.minPolarAngle = 0.25;
  kontrol.maxPolarAngle = Math.PI / 2 - 0.06; // zeminin altına inilmesin
  kontrol.rotateSpeed = 0.7;
  const azHareket = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  kontrol.autoRotate = (sec.otomatikDonus ?? true) && !azHareket;
  kontrol.autoRotateSpeed = 0.8;
  kontrol.update();
  // Kullanıcı tuttuğu anda otomatik dönüş kalıcı olarak durur
  const dokunuldu = () => {
    kontrol.autoRotate = false;
  };
  kontrol.addEventListener('start', dokunuldu);

  // -------------------------------------------------------------------------
  // Adım 3: kapıya tıklayınca kapı açılır, kamera koltuğa yumuşakça geçer.
  // -------------------------------------------------------------------------
  let mod: Mod = 'dis';
  /** Adım 10: hareketsiz sahnede çizim durur; bir şey değişince kaç kare daha çizileceği. */
  let kirli = 3;
  const isaretle = () => {
    kirli = Math.max(kirli, 3);
  };

  const modAyarla = (m: Mod) => {
    mod = m;
    sec.modDegisti?.(m);
  };

  type Gecis = {
    bas: number;
    sure: number;
    adim: (t: number) => void;
    bitti?: () => void;
  };
  let gecisler: Gecis[] = [];
  const gecisEkle = (sure: number, adim: (t: number) => void, bitti?: () => void, gecikme = 0) => {
    gecisler.push({
      bas: performance.now() + gecikme * 1000,
      sure: (azHareket ? 0.25 : 1) * sure * 1000,
      adim,
      bitti,
    });
  };
  const yumusat = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const gecisleriIlerlet = () => {
    if (!gecisler.length) return;
    const simdi = performance.now();
    const bitenler: Gecis[] = [];
    for (const g of gecisler) {
      if (simdi < g.bas) continue;
      const t = Math.min((simdi - g.bas) / Math.max(g.sure, 1), 1);
      g.adim(yumusat(t));
      if (t >= 1) bitenler.push(g);
    }
    if (bitenler.length) {
      gecisler = gecisler.filter((g) => !bitenler.includes(g));
      for (const g of bitenler) g.bitti?.();
      // Bitiş geri çağrıları durumu değiştirebilir (kapı kapanır, kart açılır) → birkaç kare daha çiz
      isaretle();
    }
  };

  const kapiAc = (k: KapiBilgisi, ac: boolean, sure: number, gecikme = 0) => {
    const bas = k.grup.rotation.y;
    const son = ac ? k.acikAci : 0;
    gecisEkle(sure, (t) => (k.grup.rotation.y = bas + (son - bas) * t), undefined, gecikme);
  };

  const disFov = () => (kamera.aspect < 1 ? 52 : 40);
  const icFov = () => (kamera.aspect < 1 ? 74 : 62);
  const icBakis = new Vector3(1, -0.1, 0).normalize();
  let aktifKapi: KapiBilgisi | null = null;

  /** Kamerayı (ve bakış noktasını) eğri boyunca götürür; görüş açısını da yumuşakça değiştirir. */
  const kameraYolu = (konumlar: Vector3[], hedefler: Vector3[], fovSon: number, sure: number, bitti: () => void) => {
    const yol = new CatmullRomCurve3(konumlar, false, 'centripetal');
    const hedefYol = new CatmullRomCurve3(hedefler, false, 'centripetal');
    const fovBas = kamera.fov;
    const h = new Vector3();
    gecisEkle(
      sure,
      (t) => {
        yol.getPoint(t, kamera.position);
        hedefYol.getPoint(t, h);
        kamera.fov = fovBas + (fovSon - fovBas) * t;
        kamera.updateProjectionMatrix();
        kamera.lookAt(h);
      },
      bitti,
    );
  };

  const disAyarlari = () => {
    kontrol.minDistance = 4;
    kontrol.maxDistance = 12;
    kontrol.minPolarAngle = 0.25;
    kontrol.maxPolarAngle = Math.PI / 2 - 0.06;
    kontrol.enableZoom = true;
    kontrol.rotateSpeed = 0.7;
  };
  const icAyarlari = () => {
    // Göz noktasının hemen önündeki hedefin çevresinde dönmek = başını çevirmek
    kontrol.minDistance = 0.12;
    kontrol.maxDistance = 0.12;
    kontrol.minPolarAngle = 0.7;
    kontrol.maxPolarAngle = 2.3;
    kontrol.enableZoom = false;
    kontrol.rotateSpeed = 0.4;
  };

  const iceriGir = (ad: KapiAdi = 'onSol') => {
    if (mod !== 'dis') return;
    const k = arac.kapiBilgileri.find((b) => b.ad === ad);
    if (!k) return;
    aktifKapi = k;
    modAyarla('gecis');
    kontrol.autoRotate = false;
    kontrol.enabled = false;
    const isaret = Math.sign(k.goz.z);
    const kapiOrtaX = k.ad.startsWith('on') ? 0.42 : -0.45;
    kapiAc(k, true, 0.75);
    kameraYolu(
      [
        kamera.position.clone(),
        new Vector3(kapiOrtaX, 1.4, isaret * 3.1),
        new Vector3(kapiOrtaX - 0.05, 1.24, isaret * 0.72),
        k.goz.clone(),
      ],
      [
        kontrol.target.clone(),
        new Vector3(kapiOrtaX, 1.0, 0),
        new Vector3(k.goz.x + 0.6, 1.05, 0),
        k.goz.clone().addScaledVector(icBakis, 1),
      ],
      icFov(),
      2.4,
      () => {
        kontrol.target.copy(k.goz).addScaledVector(icBakis, 0.12);
        icAyarlari();
        kontrol.enabled = true;
        kontrol.update();
        modAyarla('ic');
        // Oturunca kapı kapanır: yanda dış sac yerine kapı döşemesi görünür
        kapiAc(k, false, 0.8);
      },
    );
  };

  const disariCik = () => {
    if (mod !== 'ic' || !aktifKapi) return;
    const k = aktifKapi;
    modAyarla('gecis');
    kontrol.enabled = false;
    const isaret = Math.sign(k.goz.z);
    const kapiOrtaX = k.ad.startsWith('on') ? 0.42 : -0.45;
    const son = new Vector3(KAMERA_BASLANGIC.x, KAMERA_BASLANGIC.y, isaret * KAMERA_BASLANGIC.z);
    // Önce kapı açılır, kamera kapı yarı açıkken yola çıkar
    kapiAc(k, true, 0.6);
    kameraYolu(
      [
        kamera.position.clone(),
        new Vector3(kapiOrtaX - 0.05, 1.24, isaret * 0.72),
        new Vector3(kapiOrtaX + 0.6, 1.6, isaret * 3.4),
        son,
      ],
      [kontrol.target.clone(), new Vector3(kapiOrtaX, 1.0, 0), new Vector3(0, 0.9, 0), new Vector3(0, HEDEF_Y, 0)],
      disFov(),
      2.2,
      () => {
        kontrol.target.set(0, HEDEF_Y, 0);
        kapiAc(k, false, 0.7);
        disAyarlari();
        kontrol.enabled = true;
        kontrol.update();
        aktifKapi = null;
        modAyarla('dis');
      },
    );
  };

  // -------------------------------------------------------------------------
  // Adım 4: patlatılmış görünüm. Gövde (tekerlekler hariç) yükselip saydamlaşır, iç mekân gizlenir;
  // altındaki tahrik ve şarj bileşenleri birbirinden ayrılır (bilesenler.ts).
  // -------------------------------------------------------------------------
  const govdeNesneleri = arac.kok.children.filter((c) => !arac.tekerlekler.includes(c as Group));
  const govdeYlari = govdeNesneleri.map((n) => n.position.y);
  type SaydamBilgi = {
    m: Material;
    opak: number;
    saydam: boolean;
    derinlik: boolean;
  };
  const saydamlar: SaydamBilgi[] = [];
  {
    const goruldu = new Set<unknown>();
    for (const n of govdeNesneleri) {
      if (n === arac.ic) continue;
      n.traverse((c) => {
        if (!(c instanceof Mesh || c instanceof Line)) return;
        for (const m of Array.isArray(c.material) ? c.material : [c.material]) {
          if (goruldu.has(m)) continue;
          goruldu.add(m);
          saydamlar.push({
            m,
            opak: m.opacity,
            saydam: m.transparent,
            derinlik: m.depthWrite,
          });
        }
      });
    }
  }
  let patlatma = 0;
  let saydamMi = false;
  const patlatmaUygula = (t: number) => {
    patlatma = t;
    const kalk = PATLAT.kaldir * yumusat(Math.min(t / 0.8, 1));
    govdeNesneleri.forEach((n, i) => (n.position.y = govdeYlari[i] + kalk));
    const o = 1 - (1 - PATLAT.opaklik) * Math.min(t / 0.5, 1);
    const saydamOlsun = t > 0;
    for (const s of saydamlar) {
      if (saydamOlsun !== saydamMi) {
        s.m.transparent = saydamOlsun || s.saydam;
        s.m.depthWrite = saydamOlsun ? false : s.derinlik;
        s.m.needsUpdate = true;
      }
      s.m.opacity = s.opak * o;
    }
    saydamMi = saydamOlsun;
    arac.ic.visible = t === 0;
    // Tamamen saydamsa çizme (yansımalar ve parlamalar da kaybolsun)
    const govdeGorunsun = o > 0.005;
    for (const n of govdeNesneleri) if (n !== arac.ic) n.visible = govdeGorunsun;
    bilesen.patlat(t);
  };

  const parcalar = (ac: boolean) => {
    if (ac ? mod !== 'dis' : mod !== 'parca') return;
    if (odakta) return;
    akisDurdur();
    if (seciliParca) {
      seciliParca = null;
      vurguKaldir();
      sec.parcaSecildi?.(null);
    }
    if (kayma > 0) {
      kayma = 0;
      kaymaUygula();
    }
    modAyarla('gecis');
    kontrol.autoRotate = false;
    kontrol.enabled = false;
    const bas = patlatma;
    const son = ac ? 1 : 0;
    gecisEkle(PATLAT.sure, (t) => patlatmaUygula(bas + (son - bas) * t));
    // Kamera: patlatınca biraz yukarıdan ve uzaktan, birleştirince başlangıç açısı (aynı yanda kalır)
    const isaret = Math.sign(kamera.position.z) || 1;
    const k = ac ? PARCA_KAMERA : KAMERA_BASLANGIC;
    const hedefY = ac ? PARCA_HEDEF_Y : HEDEF_Y;
    let sonKonum = new Vector3(k.x * Math.sign(kamera.position.x || 1), k.y, isaret * k.z);
    let sonHedef = new Vector3(0, hedefY, 0);
    if (ac) {
      // Adım 30: dikey ekranda parçaların tamamı boş alana sığacak şekilde
      const g = genelKadraj(Math.sign(kamera.position.x || 1), isaret);
      sonHedef = g.merkez;
      sonKonum = g.merkez.clone().addScaledVector(g.yon, g.mesafe);
    }
    const ara = kamera.position.clone().lerp(sonKonum, 0.5).multiplyScalar(1.04);
    kameraYolu(
      [kamera.position.clone(), ara, sonKonum],
      [kontrol.target.clone(), kontrol.target.clone().lerp(sonHedef, 0.5), sonHedef],
      disFov(),
      PATLAT.sure,
      () => {
        kontrol.target.copy(sonHedef);
        disAyarlari();
        if (ac) kontrol.maxDistance = 16;
        kontrol.enabled = true;
        kontrol.update();
        modAyarla(ac ? 'parca' : 'dis');
      },
    );
  };

  // -------------------------------------------------------------------------
  // Adım 5: patlatılmış görünümde parçaya tıklayınca / dokununca vurgulama ve kamera odağı.
  // Bilgi kartı sayfada (React) gösterilir; sahne yalnızca hangi parçanın seçildiğini bildirir.
  // -------------------------------------------------------------------------
  const solukMz = new MeshStandardMaterial({
    color: 0x3b4249,
    roughness: 0.85,
    metalness: 0,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    wireframe: VURGU === 'tel',
  });
  if (VURGU === 'tel') solukMz.opacity = 0.18;
  const isikMzler = new Map<Material, Material>();
  const takas = new Map<Mesh, Material | Material[]>();
  const meshler = (kok: Object3D) => {
    const l: Mesh[] = [];
    kok.traverse((c) => {
      if (c instanceof Mesh) l.push(c);
    });
    return l;
  };
  const vurguKaldir = () => {
    for (const [m, mat] of takas) m.material = mat;
    takas.clear();
  };
  const vurguUygula = (ad: ParcaAdi, korunan: Object3D[] = [bilesen.parcalar[ad]]) => {
    vurguKaldir();
    const secili = bilesen.parcalar[ad];
    if (VURGU === 'isik') {
      // Seçilen parçanın malzemelerinin parlayan kopyası (paylaşılan malzemeler diğer parçaları etkilemesin)
      for (const m of meshler(secili)) {
        const asil = m.material as Material;
        let k = isikMzler.get(asil);
        if (!k) {
          k = asil.clone();
          if (k instanceof MeshStandardMaterial) {
            k.emissive.set(YESIL);
            k.emissiveIntensity = 0.35;
          }
          isikMzler.set(asil, k);
        }
        takas.set(m, asil);
        m.material = k;
      }
      return;
    }
    // Tekerlekler de soluklaşır: yakın odakta seçilen parçanın önünü kapatıyorlardı
    for (const g of [...bilesen.kok.children, ...arac.tekerlekler]) {
      if (korunan.includes(g) || g.name.startsWith('cihaz-') || g.name === 'akis') continue;
      for (const m of meshler(g)) {
        takas.set(m, m.material);
        m.material = solukMz;
      }
    }
  };

  let seciliParca: ParcaAdi | null = null;
  let odakta = false;
  // Görüntü kaydırma (0 = yok, 1 = kart payı kadar sola): kamera konumunu değil yalnızca izdüşümü kaydırır
  let kayma = 0;
  const kartYanda = () => window.matchMedia?.('(min-width: 640px)').matches ?? true;
  const kaymaUygula = () => {
    const w = Math.max(kap.clientWidth, 1);
    const h = Math.max(kap.clientHeight, 1);
    if (kayma > 0.001) kamera.setViewOffset(w, h, kayma * KART_PAYI_PX, 0, w, h);
    else kamera.clearViewOffset();
  };
  const parcaKutusu = new Box3();
  const parcaSec = (ad: ParcaAdi | null) => {
    if (mod !== 'parca' || odakta) return;
    if (akisTuru) {
      // Akış sürerken parçaya dokunmak akışı durdurur ve parçayı seçer
      akisDurdur();
      if (!ad) {
        geneleDon();
        return;
      }
    } else if (ad === seciliParca) return;
    seciliParca = ad;
    if (ad) vurguUygula(ad);
    else vurguKaldir();
    sec.parcaSecildi?.(ad);
    // Kamera: aynı bakış yönünden parçanın merkezine yaklaş (parçaya özel ayar varsa o yönden)
    const basYon = kamera.position.clone().sub(kontrol.target).normalize();
    let sonYon = basYon.clone();
    let merkez: Vector3;
    let mesafe: number;
    if (ad) {
      parcaKutusu.setFromObject(bilesen.parcalar[ad]);
      merkez = parcaKutusu.getCenter(new Vector3());
      const boyut = parcaKutusu.getSize(new Vector3()).length();
      const ozel = ODAK[ad];
      mesafe = (ozel?.mesafe ?? Math.min(Math.max(boyut * 1.45, 2.1), 7.6)) * (kamera.aspect < 1 ? 1.15 : 1);
      if (ad === 'soket') sonYon = bilesen.soketYonu.clone();
      else if (ozel?.yon) sonYon = new Vector3(...ozel.yon).normalize();
      else if (ozel?.egim) {
        // Aynı yatay yönden, sabit yükseklik açısıyla (yayılmış sistemlerin tamamı kadraja girsin)
        sonYon.y = 0;
        sonYon.normalize().multiplyScalar(Math.cos(ozel.egim));
        sonYon.y = Math.sin(ozel.egim);
      }
    } else {
      // Adım 30: dikey ekranda genel görünüm kadrajı (yatayda sabit açı, yön aynı kalır)
      const g = genelKadraj(Math.sign(basYon.x) || 1, Math.sign(basYon.z) || 1);
      merkez = g.merkez;
      mesafe = g.mesafe;
      if (kamera.aspect < 1) sonYon = g.yon;
    }
    odaklan(merkez, sonYon, mesafe, ad && kartYanda() ? 1 : 0, ad ? 1.2 : 4);
  };
  const genelMesafe = () => new Vector3(PARCA_KAMERA.x, PARCA_KAMERA.y - PARCA_HEDEF_Y, PARCA_KAMERA.z).length();
  /**
   * Adım 30 — patlatılmış görünümün genel kamerası. Yatay ekranda sabit açı (PARCA_KAMERA). Dikey ekranda
   * (telefon) sabit açı aracı ekranın üst yarısında küçük bırakıyordu: parçaların açık hâli ve tekerlekler
   * uyarı ile düğmeler arasındaki boş alana sığdırılır; biraz daha uçtan / yukarıdan bakan adaylardan
   * boş alanı en çok dolduran seçilir. `isaret`: kameranın kaldığı yan (x ve z işaretleri).
   */
  const genelKadraj = (isaretX: number, isaretZ: number) => {
    const yon = new Vector3(PARCA_KAMERA.x * isaretX, PARCA_KAMERA.y - PARCA_HEDEF_Y, PARCA_KAMERA.z * isaretZ);
    const varsayilan = { merkez: new Vector3(0, PARCA_HEDEF_Y, 0), yon: yon.clone().normalize(), mesafe: genelMesafe() };
    if (kamera.aspect >= 1) return varsayilan;
    // Parçaların açık (patlatılmış) konumu ölçülür; ölçüm aynı karede geri alınır (çizilmez)
    const onceki = patlatma;
    bilesen.patlat(1);
    bilesen.kok.updateWorldMatrix(true, true);
    const noktalar = kutuNoktalari([...Object.values(bilesen.parcalar), ...arac.tekerlekler]);
    bilesen.patlat(onceki);
    const alan = {
      genislik: Math.max(kap.clientWidth, 1),
      yukseklik: Math.max(kap.clientHeight, 1),
      sol: 18,
      sag: 18,
      ust: 104,
      alt: 112,
    };
    const egim0 = Math.asin(varsayilan.yon.y);
    let secim: { merkez: Vector3; yon: Vector3; mesafe: number; doluluk: number } | null = null;
    for (const sapma of [0, -0.4, 0.4, -0.8, 0.8]) {
      for (const egimEk of [0, 0.15, 0.3]) {
        const y = varsayilan.yon.clone().setY(0).normalize().applyAxisAngle(YUKARI, sapma);
        const egim = egim0 + egimEk;
        y.multiplyScalar(Math.cos(egim)).setY(Math.sin(egim));
        const k = kadrajHesapla(noktalar, y, disFov(), alan, 4, 16);
        // Ölçüt: izdüşümün boş alanı ne kadar doldurduğu (yalnızca uzaklık, yatay sığan geniş açıyı
        // seçiyordu). Belirgin kazanç (%10) yoksa varsayılan açıya yakın olan kalsın.
        if (!secim || k.doluluk > secim.doluluk * 1.1) secim = { yon: y, ...k };
      }
    }
    return secim ?? varsayilan;
  };
  /** Genel görünüme dönüş (akış / parça seçimi kapanınca): aynı yanda kalarak. */
  const geneleDon = () => {
    const g = genelKadraj(Math.sign(kamera.position.x - kontrol.target.x) || 1, Math.sign(kamera.position.z - kontrol.target.z) || 1);
    odaklan(g.merkez, kamera.aspect >= 1 ? null : g.yon, g.mesafe, 0);
  };
  /**
   * Kamerayı aynı bakış yönünden (ya da `sonYonGirdi` yönünden) `merkez`e `mesafe` uzaklığa küresel
   * bir geçişle götürür; `sonKayma` bilgi kartı payı (0/1).
   */
  const odaklan = (merkez: Vector3, sonYonGirdi: Vector3 | null, mesafe: number, sonKayma: number, minMesafe = 4) => {
    const basYon = kamera.position.clone().sub(kontrol.target);
    const basMesafe = basYon.length();
    basYon.normalize();
    const sonYon = sonYonGirdi ?? basYon.clone();
    const basHedef = kontrol.target.clone();
    const yon = new Vector3();
    const basKayma = kayma;
    odakta = true;
    kontrol.enabled = false;
    gecisEkle(
      ODAK_SURE,
      (t) => {
        // Hedefin çevresinde küresel geçiş: kamera aracın içinden geçmesin (karşı yana dönerken yukarıdan)
        yon.lerpVectors(basYon, sonYon, t);
        yon.y += Math.sin(Math.PI * t) * 0.6 * (1 - basYon.dot(sonYon)) * 0.5;
        yon.normalize();
        kontrol.target.lerpVectors(basHedef, merkez, t);
        kamera.position.copy(kontrol.target).addScaledVector(yon, basMesafe + (mesafe - basMesafe) * t);
        if (kamera.position.y < 0.25) kamera.position.y = 0.25;
        kamera.lookAt(kontrol.target);
        kayma = basKayma + (sonKayma - basKayma) * t;
        kaymaUygula();
      },
      () => {
        odakta = false;
        kontrol.minDistance = minMesafe;
        kontrol.enabled = true;
        kontrol.update();
      },
    );
  };
  /** Klavyeyle sıradaki / önceki parça. */
  const parcaKaydir = (adim: number) => {
    const i = seciliParca ? PARCA_ADLARI.indexOf(seciliParca) : adim > 0 ? -1 : 0;
    parcaSec(PARCA_ADLARI[(i + adim + PARCA_ADLARI.length) % PARCA_ADLARI.length]);
  };

  // -------------------------------------------------------------------------
  // Adım 6: enerji akışı animasyonları (patlatılmış görünümde).
  //  - sürüş: batarya (DC) → inverter → motor (AC); rotor, dişliler, aks milleri ve tekerlekler döner
  //  - AC şarj: ev tipi şarj ünitesi → soket → OBC (AC→DC) → batarya
  //  - DC hızlı şarj: istasyon (dönüşüm istasyonda) → soket → doğrudan batarya; OBC devre dışı
  // -------------------------------------------------------------------------
  let akisTuru: AkisTuru | null = null;
  /** Adım 26: akış kartında seçili madde (null = tüm akış). */
  let akisAdimNo: number | null = null;
  let akisCizimi: AkisCizimi | null = null;
  // Adım 23: şarjda batarya doluluk şeridi (%10 → %80 döngü). Süreler yalnızca görsel karşılaştırma:
  // DC daha hızlı ve sona doğru yavaşlar (güç batarya doldukça düşer), AC düz ilerler.
  let dolumZamani = 0;
  const dolumOrani = (tur: 'ac' | 'dc', t: number) => {
    const ayar = DOLUM_DONGU[tur];
    const p = Math.min(1, (t % ayar.sure) / (ayar.sure * 0.82));
    const e = tur === 'dc' ? 1 - (1 - p) * (1 - p) : p;
    return 0.1 + 0.7 * e;
  };
  const akisCizimiKaldir = () => {
    if (!akisCizimi) return;
    akisCizimi.kok.removeFromParent();
    akisCizimi.temizle();
    akisCizimi = null;
  };
  const cihazGoster = (tur: 'ac' | 'dc' | null) => {
    for (const t of ['ac', 'dc'] as const) bilesen.sarjCihazi[t].visible = t === tur;
    bilesen.evPanosu.visible = tur === 'ac';
  };
  /** Akışı sessizce durdurur (kamera yerinde kalır). */
  const akisDurdur = () => {
    if (!akisTuru) return;
    akisTuru = null;
    akisCizimiKaldir();
    cihazGoster(null);
    bilesen.dolumGoster(null);
    vurguKaldir();
    sec.akisDegisti?.(null);
  };
  const akis = (tur: AkisTuru | null) => {
    if (mod !== 'parca' || odakta || tur === akisTuru) return;
    if (!tur) {
      akisDurdur();
      geneleDon();
      return;
    }
    if (seciliParca) {
      seciliParca = null;
      sec.parcaSecildi?.(null);
    }
    akisCizimiKaldir();
    akisTuru = tur;
    akisCizimi = akisCiz(bilesen.akisYollari[tur], AKIS_TEMPO[tur], AKIS_YONTEMI);
    bilesen.kok.add(akisCizimi.kok);
    cihazGoster(tahrikAkisi(tur) ? null : tur);
    dolumZamani = 0;
    // Hareket azaltılmışsa şerit sabit (%80'de; geri kazanımda döngü sonunda) durur
    bilesen.dolumGoster(
      tur === 'surus' ? null : tur === 'geri' ? (azHareket ? GERI_DOLUM.son : GERI_DOLUM.bas) : azHareket ? 0.8 : dolumOrani(tur, 0),
    );
    akisVurgusu(tur, null);
    sec.akisDegisti?.(tur);
    // Kamera: odak noktasına, aynı yatay taraftan (şarjda soket tarafından) sabit eğimle
    const ayar = AKIS_KAMERA[tur];
    const merkez = bilesen.akisMerkezi[tur];
    const yon = kamera.position.clone().sub(kontrol.target);
    if (tahrikAkisi(tur)) {
      // Redüktör dişlileri +z tarafında: o yandan. Tek motorda motorun bulunduğu uçtan 45°'lik açıyla
      // (adım 28: yandan bakınca motor aracın köşesinde küçük kalıyordu); çift motorda iki aks da
      // görünsün diye yandan, biraz çapraz.
      const tekMotor = bilesen.varyant.cekis !== 'dortCeker';
      const capraz = tekMotor ? 1 : 0.35;
      yon.set(merkez.x >= 0 ? capraz : -capraz, 0, 1);
    } else {
      // Soket tarafından ama aracın öbür ucuna doğru kaymış bir açıdan: şarj cihazı kenarda kalır,
      // önüne geçip soketi ve kabloları örtmez (deneme günlüğü: soketin tam karşısından cihaz her şeyi kapatıyordu)
      yon.set(-bilesen.soketYonu.x * 1.6, 0, bilesen.soketYonu.z);
    }
    yon.y = 0;
    yon.normalize().multiplyScalar(Math.cos(ayar.egim));
    yon.y = Math.sin(ayar.egim);
    // Adım 12: akıştaki parçalar, şarj cihazı ve akış yollarının tamamı ekranın boş bölgesine sığsın
    // (eski sabit uzaklık ön soketli AC akışında OBC'yi, önden çekişte kabloları kadraj dışında bırakıyordu)
    let secim = { yon, ...akisKadraji(tur, yon) };
    // Adım 33: tek motorlu sürüş / geri kazanımda motorun bulunduğu uçta radyatör varsa (önden çekiş)
    // kamera radyatörün arkasından bakıyordu: radyatör ön planda büyük, motoru ve redüktörü kısmen örtüyordu.
    // Aynı taraftan (redüktör dişlileri görünür kalsın), farklı yatay / dikey açı adaylarından örtmeyi de
    // cezalandıran puanla seçilir.
    const ortmeDenetimi = tahrikAkisi(tur) && bilesen.varyant.cekis !== 'dortCeker';
    const puan = (k: { merkez: Vector3; mesafe: number }, y: Vector3) =>
      k.mesafe * (1 + (ortmeDenetimi ? ORTME_CEZASI * ortmeOrani(k.merkez, y, k.mesafe) : 0));
    let secimPuani = puan(secim, yon);
    if (ortmeDenetimi && ortmeOrani(secim.merkez, yon, secim.mesafe) > 0.02) {
      for (const sapma of [-0.9, -0.6, -0.3, 0.3, 0.6, 0.9]) {
        // Yatay ekranda yalnızca yatay açı (yukarıdan bakınca kadraj çok yaklaşıp tekerleği kesiyordu);
        // dikey ekranda daha yukarıdan bakan adaylar da (radyatör alta iner, motor açıkta kalır)
        for (const egimEk of kamera.aspect < 1 ? [0, 0.2, 0.4] : [0]) {
          const y = yon.clone().setY(0).normalize().applyAxisAngle(YUKARI, sapma);
          if (y.z < 0.2) continue;
          const egim = ayar.egim + egimEk;
          y.multiplyScalar(Math.cos(egim)).setY(Math.sin(egim));
          const k = akisKadraji(tur, y);
          const p = puan(k, y);
          if (p < secimPuani) {
            secim = { yon: y, ...k };
            secimPuani = p;
          }
        }
      }
    }
    if (kamera.aspect < 1) {
      // Dikey ekranda araç yatay olarak sığmaya çalışırken küçülüyor: biraz daha uçtan ve yukarıdan
      // bakan adaylar arasından nesneleri en büyük gösteren (en yakın) açı seçilir
      for (const sapma of [-0.7, -0.45, -0.2, 0.2, 0.45, 0.7]) {
        for (const egimEk of [0, 0.25]) {
          const y = yon.clone().setY(0).normalize().applyAxisAngle(YUKARI, sapma);
          const egim = ayar.egim + egimEk;
          y.multiplyScalar(Math.cos(egim)).setY(Math.sin(egim));
          // Şarjda soket kameraya dönük kalsın
          if (!tahrikAkisi(tur) && y.x * bilesen.soketYonu.x + y.z * bilesen.soketYonu.z <= 0.15) continue;
          if (ortmeDenetimi && y.z < 0.2) continue;
          const k = akisKadraji(tur, y);
          const p = puan(k, y);
          if (p < secimPuani * 0.97) {
            secim = { yon: y, ...k };
            secimPuani = p;
          }
        }
      }
    }
    odaklan(secim.merkez, secim.yon, secim.mesafe, kartYanda() ? 1 : 0, 2);
  };
  /** Akışın tamamını (adim null) ya da yalnızca kartın `adim`. maddesini öne çıkarır (adım 26). */
  const akisVurgusu = (tur: AkisTuru, adim: number | null) => {
    akisAdimNo = adim;
    const v = adim === null ? null : AKIS_ADIMLARI[tur][adim];
    const adlar: (ParcaAdi | 'tekerlek')[] = v ? v.parcalar : [...bilesen.akisParcalari[tur], ...(tahrikAkisi(tur) ? (['tekerlek'] as const) : [])];
    const korunan: Object3D[] = [];
    for (const a of adlar) {
      // Tekerlekler ve aks milleri (adsız alt gruplar)
      if (a === 'tekerlek') korunan.push(...arac.tekerlekler, ...bilesen.kok.children.filter((c) => !c.name));
      else korunan.push(bilesen.parcalar[a]);
    }
    const ilk = adlar.find((a): a is ParcaAdi => a !== 'tekerlek') ?? bilesen.akisParcalari[tur][0];
    vurguUygula(ilk, korunan);
    akisCizimi?.vurgula(v ? v.bolumler : null);
    isaretle();
  };
  const akisAdimi = (i: number | null) => {
    if (!akisTuru || mod !== 'parca') return;
    const n = AKIS_ADIMLARI[akisTuru].length;
    akisVurgusu(akisTuru, i === null || i < 0 || i >= n ? null : i);
  };
  /**
   * Adım 33: verilen kamera konumundan bakınca radyatörün (soğutma ısı eşanjörü) tahrik ünitesini
   * (motor, inverter, redüktör) ne kadar örttüğü: ekran izdüşümü kesişim alanı / tahrik ünitesi alanı
   * (radyatör kameraya daha yakınsa; değilse 0).
   */
  const ortmeKamerasi = new PerspectiveCamera();
  const ortmeOrani = (merkez: Vector3, yon: Vector3, mesafe: number) => {
    const k = ortmeKamerasi;
    k.fov = disFov();
    k.aspect = kamera.aspect;
    k.near = kamera.near;
    k.far = kamera.far;
    k.updateProjectionMatrix();
    k.position.copy(merkez).addScaledVector(yon.clone().normalize(), mesafe);
    k.lookAt(merkez);
    k.updateMatrixWorld(true);
    const kutu = (nesneler: Object3D[]) => {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, yakin = Infinity;
      for (const n of kutuNoktalari(nesneler)) {
        yakin = Math.min(yakin, n.distanceTo(k.position));
        const p = n.project(k);
        x0 = Math.min(x0, p.x);
        x1 = Math.max(x1, p.x);
        y0 = Math.min(y0, p.y);
        y1 = Math.max(y1, p.y);
      }
      return { x0, x1, y0, y1, yakin };
    };
    bilesen.kok.updateWorldMatrix(true, true);
    const p = bilesen.parcalar;
    const odak = kutu([p.motor, p.inverter, p.reduktor]);
    const radyator = kutu([p.sogutma.children[0]]);
    if (radyator.yakin >= odak.yakin) return 0;
    const gen = Math.max(0, Math.min(odak.x1, radyator.x1) - Math.max(odak.x0, radyator.x0));
    const yuk = Math.max(0, Math.min(odak.y1, radyator.y1) - Math.max(odak.y0, radyator.y0));
    return (gen * yuk) / Math.max((odak.x1 - odak.x0) * (odak.y1 - odak.y0), 1e-6);
  };
  const akisKadraji = (tur: AkisTuru, yon: Vector3) => {
    bilesen.kok.updateWorldMatrix(true, true);
    // Adım 28: tek motorlu sürüş / geri kazanımda kadraj tahrik ünitesine odaklanır — bataryanın tamamı
    // ve tahriksiz aks kadraja alınmaz (batarya → inverter yolu bataryanın ucunu zaten içeri alır).
    const tahrikOdak = tahrikAkisi(tur) && bilesen.varyant.cekis !== 'dortCeker';
    const nesneler: Object3D[] = bilesen.akisParcalari[tur]
      // Kablolar ve soğutma tüm araca yayılır; kadrajı akış yolları belirlesin
      .filter((p) => p !== 'kablo' && p !== 'sogutma' && !(tahrikOdak && p === 'batarya'))
      .map((p) => bilesen.parcalar[p]);
    if (!tahrikAkisi(tur)) {
      nesneler.push(bilesen.sarjCihazi[tur]);
      if (tur === 'ac') nesneler.push(bilesen.evPanosu);
    } else {
      const aks = bilesen.varyant.cekis === 'on' ? 'teker-on-' : 'teker-arka-';
      nesneler.push(...arac.tekerlekler.filter((t) => !tahrikOdak || t.name.startsWith(aks)));
    }
    const noktalar = kutuNoktalari(nesneler);
    // Soğutma devresi aracın önündeki radyatöre kadar uzanır; kadrajı büyütmesin (adım 25)
    for (const y of bilesen.akisYollari[tur].filter((y) => y.akim !== 'sogutma')) {
      for (const n of y.egri.getSpacedPoints(16)) noktalar.push(bilesen.kok.localToWorld(n));
    }
    const w = Math.max(kap.clientWidth, 1);
    const h = Math.max(kap.clientHeight, 1);
    const yanda = kartYanda();
    // Kart payı: görüntü kaydırması (KART_PAYI_PX) sonrası kart sağda kalır → kaydırma öncesi iki yanda yarım pay
    const kart = yanda ? KART_PAYI_PX : 0;
    return kadrajHesapla(noktalar, yon, disFov(), {
      genislik: w,
      yukseklik: h,
      // Adım 28: kenar payları parça etiketlerine (adım 27) yer kalacak kadar; üstte "Temsili görsel"
      // uyarısı telefonda 3 satır
      sol: (yanda ? 32 : 20) + kart,
      sag: (yanda ? 32 : 20) + kart,
      ust: yanda ? 84 : 104,
      alt: yanda ? 58 : 112,
    }, 2.5, 16);
  };

  // -------------------------------------------------------------------------
  // Adım 7: yerleşim varyantları. Bileşenler yeni parametrelerle baştan kurulur; patlatılmış
  // görünümdeyken parçalar kısa bir geçişle yeni yerlerine açılır.
  // -------------------------------------------------------------------------
  const bilesenTemizle = (b: Bilesenler) => {
    b.kok.removeFromParent();
    b.kok.traverse((n) => {
      if (n instanceof Mesh) n.geometry.dispose();
    });
    for (const m of b.malzemeler) m.dispose();
  };
  const varyant = (v: Varyant) => {
    if (mod !== 'dis' && mod !== 'parca') return;
    if (odakta) return;
    const eski = bilesen.varyant;
    if (eski.cekis === v.cekis && eski.soket === v.soket) return;
    const oncekiAkis = akisTuru;
    akisDurdur();
    if (seciliParca) {
      seciliParca = null;
      vurguKaldir();
      sec.parcaSecildi?.(null);
      kayma = 0;
      kaymaUygula();
    }
    bilesenTemizle(bilesen);
    bilesen = bilesenlerOlustur(v);
    sahne.add(bilesen.kok);
    if (mod === 'parca') {
      const bas = 0.55;
      bilesen.patlat(bas);
      gecisEkle(0.9, (t) => bilesen.patlat(bas + (1 - bas) * t), () => {
        if (oncekiAkis && mod === 'parca') akis(oncekiAkis);
      });
    } else bilesen.patlat(patlatma);
  };

  // Tıklama / dokunma: sürükleme ile karışmasın diye yalnızca kısa ve az hareketli basışlar sayılır
  const isin = new Raycaster();
  const fareNokta = new Vector2();
  const isinAyarla = (ox: number, oy: number) => {
    const r = renderer.domElement.getBoundingClientRect();
    fareNokta.set(((ox - r.left) / r.width) * 2 - 1, -((oy - r.top) / r.height) * 2 + 1);
    isin.setFromCamera(fareNokta, kamera);
  };
  const kapiBul = (ox: number, oy: number): KapiBilgisi | null => {
    isinAyarla(ox, oy);
    const vuruslar = isin.intersectObject(arac.kok, true).filter((v) => v.object instanceof Mesh);
    const ilk = vuruslar[0]?.object;
    if (!ilk) return null;
    for (let n: typeof ilk | null = ilk; n; n = n.parent) {
      const k = arac.kapiBilgileri.find((b) => b.grup === n);
      if (k) return k;
    }
    return null;
  };
  /** Patlatılmış görünümde ışının ilk vurduğu görünür parçanın adı. */
  const parcaBul = (ox: number, oy: number): ParcaAdi | null => {
    isinAyarla(ox, oy);
    for (const v of isin.intersectObject(bilesen.kok, true)) {
      if (!(v.object instanceof Mesh) || !v.object.visible) continue;
      for (let n: Object3D | null = v.object; n; n = n.parent) {
        const ad = n.name.startsWith('parca-') ? (n.name.slice(6) as ParcaAdi) : null;
        if (ad && ad in bilesen.parcalar) return ad;
      }
    }
    return null;
  };
  let basis: { x: number; y: number; z: number } | null = null;
  const basildi = (e: PointerEvent) => {
    basis = { x: e.clientX, y: e.clientY, z: performance.now() };
  };
  const birakildi = (e: PointerEvent) => {
    const b = basis;
    basis = null;
    if (!b || (mod !== 'dis' && mod !== 'parca')) return;
    if (Math.hypot(e.clientX - b.x, e.clientY - b.y) > 8 || performance.now() - b.z > 600) return;
    if (mod === 'parca') {
      // Boş alana dokunmak seçimi kaldırır
      parcaSec(parcaBul(e.clientX, e.clientY));
      return;
    }
    const k = kapiBul(e.clientX, e.clientY);
    if (k) iceriGir(k.ad);
  };
  // Fareyle kapının üzerine gelince imleç el olsun (kareye bir kez, son konumla)
  let fareKonum: { x: number; y: number } | null = null;
  const fareGezdi = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.buttons === 0) fareKonum = { x: e.clientX, y: e.clientY };
  };
  const tuval = renderer.domElement;
  // Dokunma/tıklama seçim ya da vurguyu anında değiştirebilir → sonraki birkaç kare çizilsin
  const isaretleOlay = () => isaretle();
  tuval.addEventListener('pointerdown', isaretleOlay);
  tuval.addEventListener('pointerup', isaretleOlay);
  tuval.addEventListener('pointerdown', basildi);
  tuval.addEventListener('pointerup', birakildi);
  tuval.addEventListener('pointermove', fareGezdi);

  // Boyut: kapsayıcıyı izle
  const boyutla = () => {
    const w = Math.max(kap.clientWidth, 1);
    const h = Math.max(kap.clientHeight, 1);
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    kamera.aspect = w / h;
    // Dar (dikey) ekranda aracın tamamı görünsün diye görüş açısını genişlet
    kamera.fov = mod === 'ic' ? icFov() : disFov();
    kamera.updateProjectionMatrix();
    // Bilgi kartı payı: kart yalnızca geniş ekranda sahnenin yanında; dar ekranda altta
    if (kayma > 0 && !odakta) kayma = (seciliParca || akisTuru) && kartYanda() ? 1 : 0;
    kaymaUygula();
  };
  boyutla();
  const ro = new ResizeObserver(() => {
    boyutla();
    isaretle();
  });
  ro.observe(kap);

  // Ekranda değilse çizme (pil/ısı)
  let gorunur = true;
  const io = new IntersectionObserver(([g]) => {
    gorunur = g.isIntersecting;
    isaretle();
  });
  io.observe(kap);

  let ilkKare = true;
  let sonKare = performance.now();
  // Adım 10 — uyarlanır kalite: art arda çizilen karelerin süresi ölçülür; ortalama ~28 fps'in altındaysa
  // piksel oranı 2 → 1,5 → 1 düşürülür (her düşüşten sonra yeniden ölçülür). En az 1 (yazılar/kenarlar bulanıklaşmasın).
  const KALITE_ORNEK = 45;
  const KALITE_ESIK_MS = 36;
  let olcumToplam = 0;
  let olcumSayi = 0;
  const kaliteOlc = (araMs: number, artArda: boolean) => {
    if (!artArda || pikselOrani <= 1) return;
    olcumToplam += araMs;
    olcumSayi++;
    // En az KALITE_ORNEK kare ya da (çok yavaş cihazda) en az 5 kare ve 2 sn ölç
    if (olcumSayi < KALITE_ORNEK && !(olcumSayi >= 5 && olcumToplam >= 2000)) return;
    const ort = olcumToplam / olcumSayi;
    olcumToplam = 0;
    olcumSayi = 0;
    if (ort > KALITE_ESIK_MS) {
      pikselOrani = Math.max(1, pikselOrani - 0.5);
      renderer.setPixelRatio(pikselOrani);
      boyutla();
      tuval.dataset.pikselOrani = String(pikselOrani);
    }
  };
  tuval.dataset.pikselOrani = String(pikselOrani);
  // -------------------------------------------------------------------------
  // Adım 27: patlatılmış görünümde parça etiketleri. Hangi etiketlerin görüneceği duruma göre:
  // parça seçiliyse yalnızca o; akışta akışın (ya da seçili maddenin) parçaları ve şarj cihazı;
  // aksi hâlde tüm etiketli parçalar. Durum imzası değişince ya da geçiş sürerken yeniden kurulur.
  // -------------------------------------------------------------------------
  const etiketler = etiketKatmani(kap);
  let etiketMetinleri: EtiketAdlari | null = sec.etiketAdlari ?? null;
  let etiketImzasi = '';
  const etiketKutusu = new Box3();
  const ustOrta = (nesneler: Object3D[]) => {
    etiketKutusu.makeEmpty();
    for (const n of nesneler) {
      // Şarj cihazında kablo ve fiş hariç (bkz. bilesenler.ts → etiketDisi)
      if (n.children.some((c) => c.userData.etiketDisi)) {
        for (const c of n.children) if (!c.userData.etiketDisi) etiketKutusu.expandByObject(c);
      } else etiketKutusu.expandByObject(n);
    }
    const c = etiketKutusu.getCenter(new Vector3());
    c.y = etiketKutusu.max.y;
    // Adım 29: alt orta da (etiket üstte sığmazsa parçanın altına konur)
    return { nokta: c, altNokta: new Vector3(c.x, etiketKutusu.min.y, c.z) };
  };
  const etiketListesi = (): Etiket[] => {
    const adlar = etiketMetinleri;
    if (!adlar || mod !== 'parca') return [];
    let parcalar: EtiketliParca[];
    let cihaz = false;
    if (seciliParca) parcalar = etiketli(seciliParca) ? [seciliParca] : [];
    else if (akisTuru) {
      const v = akisAdimNo === null ? null : AKIS_ADIMLARI[akisTuru][akisAdimNo];
      const liste = v ? v.parcalar : bilesen.akisParcalari[akisTuru];
      parcalar = ETIKETLI.filter((a) => (liste as string[]).includes(a));
      cihaz = !tahrikAkisi(akisTuru) && (!v || v.bolumler.includes('sarj'));
    } else parcalar = ETIKETLI;
    bilesen.kok.updateWorldMatrix(true, true);
    const sonuc: Etiket[] = [];
    for (const a of parcalar) {
      const g = bilesen.parcalar[a];
      // Çift motorda motor, redüktör ve inverter iki aksta: her birine ayrı etiket (ön / arka)
      const ikili = (a === 'motor' || a === 'reduktor' || a === 'inverter') && bilesen.varyant.cekis === 'dortCeker';
      const kumeler: Object3D[][] = ikili ? [[], []] : [[g]];
      if (ikili) {
        for (const c of g.children) {
          etiketKutusu.setFromObject(c);
          kumeler[etiketKutusu.getCenter(new Vector3()).x >= 0 ? 0 : 1].push(c);
        }
      }
      kumeler
        .filter((k) => k.length)
        .forEach((k, i) =>
          sonuc.push({
            anahtar: `${a}-${i}`,
            metin: adlar[a],
            renk: PARCA_RENK[a],
            ...ustOrta(k),
            tikla: seciliParca === a ? undefined : () => parcaSec(a),
          }),
        );
    }
    // Şarj cihazı etiketi en düşük öncelikte: çakışırsa soket ve parça etiketleri kalır
    if (cihaz && (akisTuru === 'ac' || akisTuru === 'dc')) {
      sonuc.push({
        anahtar: `cihaz-${akisTuru}`,
        metin: akisTuru === 'ac' ? adlar.cihazAc : adlar.cihazDc,
        renk: '#e5e7eb',
        ...ustOrta([bilesen.sarjCihazi[akisTuru]]),
      });
      // Adım 34: AC'de wallbox'ı besleyen ev panosu (en düşük öncelik)
      if (akisTuru === 'ac') {
        sonuc.push({ anahtar: 'pano', metin: adlar.pano, renk: '#e5e7eb', ...ustOrta([bilesen.evPanosu]) });
      }
    }
    return sonuc;
  };
  const etiketBolgesi = () => {
    const yanda = kartYanda();
    const kartAcik = !!(seciliParca || akisTuru);
    // Üstte uyarı etiketi / sıfırla düğmesi; altta ipucu ve düğmeler; masaüstünde sağda bilgi kartı
    return { sol: 8, sag: yanda && kartAcik ? 344 : 8, ust: yanda ? 50 : 84, alt: yanda ? 56 : 104 };
  };
  // Yalnızca geliştirme sunucusunda: modeli istenen açıdan incelemek için (Playwright ekran görüntüleri).
  // Üretim paketinde import.meta.env.DEV false olduğu için bu blok tamamen atılır.
  if (import.meta.env.DEV) {
    (window as unknown as Record<string, unknown>).__arac3d = { kamera, kontrol, arac, sahne, isaretle };
  }
  let oncekiCizildi = false;
  renderer.setAnimationLoop(() => {
    const simdi = performance.now();
    // Sekme gizliyken geçen süre animasyonu sıçratmasın
    const araMs = simdi - sonKare;
    const dt = Math.min(araMs / 1000, 0.1);
    sonKare = simdi;
    if (!gorunur || document.hidden) {
      oncekiCizildi = false;
      return;
    }
    // Adım 10 — gerektiğinde çiz: geçiş, akış, kamera hareketi (sönümleme / otomatik dönüş dahil) ya da
    // dışarıdan bir değişiklik (isaretle) yoksa kare atlanır → hareketsiz sahnede GPU boşta (pil/ısı).
    const gecisVar = gecisler.length > 0;
    gecisleriIlerlet();
    const imza = `${mod}|${seciliParca}|${akisTuru}|${akisAdimNo}|${bilesen.varyant.cekis}|${bilesen.varyant.soket}|${etiketMetinleri?.batarya}|${kartYanda()}`;
    if (imza !== etiketImzasi || (gecisVar && mod === 'parca')) {
      etiketImzasi = imza;
      etiketler.ayarla(etiketListesi());
      isaretle();
    }
    if (akisCizimi && !azHareket) {
      akisCizimi.guncelle(dt);
      if (akisTuru === 'surus') {
        const a = ROTOR_HIZ * dt;
        bilesen.donder(a);
        // Tekerlek: redüktör oranıyla (12/26) — görsel
        arac.donder(a * (12 / 26));
      } else if (akisTuru === 'geri') {
        // Araç yavaşlarken tekerlekler motoru çevirir: hız döngü boyunca düşer, şerit biraz yükselir
        dolumZamani += dt;
        const p = (dolumZamani % GERI_DONGU) / GERI_DONGU;
        const a = ROTOR_HIZ * (1 - 0.8 * p) * dt;
        bilesen.donder(a);
        arac.donder(a * (12 / 26));
        bilesen.dolumGoster(GERI_DOLUM.bas + (GERI_DOLUM.son - GERI_DOLUM.bas) * p);
      } else if (akisTuru) {
        dolumZamani += dt;
        bilesen.dolumGoster(dolumOrani(akisTuru, dolumZamani));
      }
    }
    const kameraDegisti = mod !== 'gecis' && !odakta ? kontrol.update() : false;
    if (fareKonum) {
      const k =
        mod === 'dis' ? kapiBul(fareKonum.x, fareKonum.y) : mod === 'parca' ? parcaBul(fareKonum.x, fareKonum.y) : null;
      tuval.style.cursor = k ? 'pointer' : '';
      fareKonum = null;
    }
    const akisVar = !!akisCizimi && !azHareket;
    if (!gecisVar && !akisVar && !kameraDegisti && !odakta && mod !== 'gecis' && kirli <= 0) {
      oncekiCizildi = false;
      return;
    }
    if (kirli > 0) kirli--;
    kaliteOlc(araMs, oncekiCizildi);
    oncekiCizildi = true;
    renderer.render(sahne, kamera);
    etiketler.guncelle(kamera, etiketBolgesi());
    tuval.dataset.kare = String((Number(tuval.dataset.kare) || 0) + 1);
    if (ilkKare) {
      ilkKare = false;
      sec.hazir?.();
    }
  });

  const api: Sahne = {
    iceriGir,
    disariCik,
    parcalar,
    parcaSec,
    parcaKaydir,
    akis,
    akisAdimi,
    etiketAdlari(adlar) {
      etiketMetinleri = adlar;
    },
    varyant,
    boyaRengi,
    renkDestekli,
    sifirla() {
      if (mod !== 'dis' && mod !== 'parca') return;
      if (odakta) return;
      akisDurdur();
      if (seciliParca) {
        seciliParca = null;
        vurguKaldir();
        sec.parcaSecildi?.(null);
      }
      kayma = 0;
      kaymaUygula();
      kontrol.minDistance = 4;
      if (mod === 'parca') {
        // Adım 30: dikey ekranda genel görünüm kadrajı
        const g = genelKadraj(1, 1);
        kontrol.target.copy(g.merkez);
        kamera.position.copy(g.merkez).addScaledVector(g.yon, g.mesafe);
      } else {
        kamera.position.set(KAMERA_BASLANGIC.x, KAMERA_BASLANGIC.y, KAMERA_BASLANGIC.z);
        kontrol.target.set(0, HEDEF_Y, 0);
      }
      kontrol.update();
    },
    kapat() {
      renderer.setAnimationLoop(null);
      etiketler.temizle();
      ro.disconnect();
      io.disconnect();
      kontrol.removeEventListener('start', dokunuldu);
      tuval.removeEventListener('pointerdown', isaretleOlay);
      tuval.removeEventListener('pointerup', isaretleOlay);
      tuval.removeEventListener('pointerdown', basildi);
      tuval.removeEventListener('pointerup', birakildi);
      tuval.removeEventListener('pointermove', fareGezdi);
      gecisler = [];
      akisCizimiKaldir();
      kontrol.dispose();
      sahne.traverse((n) => {
        if (n instanceof Mesh || n instanceof Line) {
          n.geometry.dispose();
          const mats = Array.isArray(n.material) ? n.material : [n.material];
          for (const m of mats) {
            (m as MeshBasicMaterial).map?.dispose();
            m.dispose();
          }
        }
      });
      for (const m of Object.values(arac.malzemeler)) m.dispose();
      for (const m of bilesen.malzemeler) m.dispose();
      vurguKaldir();
      solukMz.dispose();
      for (const m of isikMzler.values()) m.dispose();
      for (const m of arac.icMalzemeler) {
        (m as MeshBasicMaterial).map?.dispose();
        m.dispose();
      }
      ortam.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
  // Dışarıdan her çağrı (düğmeler, klavye) sahneyi değiştirebilir → çizim yeniden başlasın
  for (const ad of Object.keys(api) as (keyof Sahne)[]) {
    if (typeof api[ad] !== 'function') continue; // değer alanları (renkDestekli) sarılmaz
    const f = api[ad] as (...a: unknown[]) => void;
    (api as Record<keyof Sahne, unknown>)[ad] = (...a: unknown[]) => {
      isaretle();
      f(...a);
    };
  }
  return api;
}

/**
 * Blender'da betikle üretilen araç modeli (kullanıcı kararı, 8 Aralık 2026: kodla yapılan gövde
 * "oyuncak gibi" duruyordu). Model `arac-modeli/arac_modeli.py` ile üretilir — dış model, doku ya da
 * telifli görsel yok; markasız ve temsili (docs/arac-3d-plan.md).
 *
 * GLB'deki düğümler: `govde` (cam ev, tavan, ışık şeritleri dahil), `kapi-{on,arka}-{sol,sag}`,
 * `teker-{on,arka}-{sol,sag}`, `kaliper-{on,arka}-{sol,sag}` (dönmez; adım 45). Malzemeler adlarına göre burada three.js malzemeleriyle değiştirilir
 * (boya, cam, krom, siyah-parlak, plastik, far, stop, doseme, lastik, jant, jant-ic, disk, jant-koyu, kaliper, ayna,
 * ic-panel, ic-trim, ic-isik). İç mekânda `ic-panel` (gösterge paneli) ve kapı döşemeleri Blender'dan gelir (adım 42).
 * Ön kapılarda yan ayna, tüm kapılarda gömme kol vardır (adım 39); kapıyla birlikte açılırlar.
 *
 * Dönen yapı kodla üretilen araçla (govde.ts → aracOlustur) aynıdır; sahne ikisiyle de çalışır.
 */
import {
  Box3,
  CircleGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Object3D,
  Vector3,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import modelAdresi from './model/arac.glb?url';
import { type AracParcalari, KAPI_ACI, type KapiAdi, type KapiBilgisi, OLCU } from './govde';
import { icMekanOlustur, KOLTUK } from './ic';

/** GLB'yi indirir (yalnızca 3D sahne açılınca). */
export async function modelYukle(): Promise<Group> {
  const yukleyici = new GLTFLoader();
  yukleyici.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await yukleyici.loadAsync(modelAdresi);
  return gltf.scene;
}

/**
 * Arka yüzleri (aracın içinden görünen sac) koyu ve mat çizer: içeri girince ya da kapı açılınca
 * gövdenin iç tarafı gümüş gibi parlamasın.
 */
function icYuzKoyu<T extends MeshStandardMaterial>(m: T, anahtar: string): T {
  m.side = DoubleSide;
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n  if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.035, 0.038, 0.042);')
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n  if (!gl_FrontFacing) roughnessFactor = 0.9;',
      )
      .replace(
        '#include <metalnessmap_fragment>',
        '#include <metalnessmap_fragment>\n  if (!gl_FrontFacing) metalnessFactor = 0.0;',
      );
  };
  m.customProgramCacheKey = () => `cargeway-model-${anahtar}`;
  return m;
}

function malzemeler() {
  return {
    // Saten titanyum gri (marka rengi değil); vernik katmanı yansımayı keskinleştirir
    boya: icYuzKoyu(
      new MeshPhysicalMaterial({
        color: 0xb4b8bc,
        metalness: 0.62,
        roughness: 0.3,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
      }),
      'boya',
    ),
    cam: new MeshPhysicalMaterial({
      color: 0x0a100d,
      metalness: 0.2,
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      transparent: true,
      opacity: 0.84,
      depthWrite: false,
      side: DoubleSide,
    }),
    krom: new MeshStandardMaterial({ color: 0xc9ced3, metalness: 1, roughness: 0.16 }),
    /** Yan ayna camı: koyu, keskin yansıma */
    ayna: new MeshStandardMaterial({ color: 0x8a9096, metalness: 1, roughness: 0.04 }),
    'siyah-parlak': icYuzKoyu(
      new MeshPhysicalMaterial({ color: 0x0b0c0d, metalness: 0.3, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 }),
      'siyah',
    ),
    plastik: new MeshStandardMaterial({ color: 0x111214, roughness: 0.78, metalness: 0, side: DoubleSide }),
    far: new MeshStandardMaterial({ color: 0xffffff, emissive: 0xe8f3ff, emissiveIntensity: 1.6, roughness: 0.3 }),
    stop: new MeshStandardMaterial({ color: 0x400404, emissive: 0xff1a12, emissiveIntensity: 1.4, roughness: 0.3 }),
    doseme: new MeshStandardMaterial({ color: 0x1b1e21, roughness: 0.85, metalness: 0.05, side: DoubleSide }),
    lastik: new MeshStandardMaterial({ color: 0x141414, roughness: 0.9, metalness: 0, side: DoubleSide }),
    jant: new MeshStandardMaterial({ color: 0xb9bfc5, roughness: 0.22, metalness: 1, side: DoubleSide }),
    disk: new MeshStandardMaterial({ color: 0x5c6066, roughness: 0.45, metalness: 1, side: DoubleSide }),
    'jant-koyu': new MeshStandardMaterial({ color: 0x1c1f22, roughness: 0.35, metalness: 0.9, side: DoubleSide }),
    // Adım 45: jant namlusu (kolların arasından görünen iç) koyu ve mat; fren kaliperi grafit
    'jant-ic': new MeshStandardMaterial({ color: 0x3a3e42, roughness: 0.55, metalness: 1, side: DoubleSide }),
    kaliper: new MeshStandardMaterial({ color: 0x1a1d20, roughness: 0.4, metalness: 0.3, side: DoubleSide }),
    // Adım 46: koltuklarda koyu yanak, bir ton açık orta panel (eski kod koltuklarının tonları)
    koltuk: new MeshStandardMaterial({ color: 0x1c1f22, roughness: 0.9, metalness: 0 }),
    'koltuk-orta': new MeshStandardMaterial({ color: 0x2f3439, roughness: 0.95, metalness: 0 }),
    // İç mekân (adım 42): Blender'daki gösterge paneli ve kapı döşemeleri
    'ic-panel': new MeshStandardMaterial({ color: 0x15171a, roughness: 0.72, metalness: 0.08, side: DoubleSide }),
    'ic-trim': new MeshStandardMaterial({ color: 0x4a4f55, roughness: 0.5, metalness: 0.25 }),
    'ic-isik': new MeshBasicMaterial({ color: 0x22c55e }),
    // Tavan döşemesi (adım 50): mat kumaş; tavan lambası sıcak beyaz panel
    tavan: new MeshStandardMaterial({ color: 0x2c2f33, roughness: 0.96, metalness: 0, side: DoubleSide }),
    'tavan-lamba': new MeshBasicMaterial({ color: 0xfff1dc }),
    /** Çamurluk içi astarı */
    astar: new MeshStandardMaterial({ color: 0x0b0b0b, roughness: 0.8, metalness: 0.1, side: DoubleSide }),
  };
}

type ModelMalzemeleri = ReturnType<typeof malzemeler>;

/** Düğümdeki (ve alt düğümlerindeki) mesh'lerin malzemelerini adlarına göre değiştirir. */
function malzemeAta(n: Object3D, mz: ModelMalzemeleri) {
  n.traverse((c) => {
    if (!(c instanceof Mesh)) return;
    const eski = c.material as Material;
    const yeni = (mz as Record<string, Material>)[eski.name];
    if (yeni) {
      c.material = yeni;
      eski.dispose();
    }
  });
}

const KAPILAR: Record<KapiAdi, string> = {
  onSol: 'kapi-on-sol',
  arkaSol: 'kapi-arka-sol',
  onSag: 'kapi-on-sag',
  arkaSag: 'kapi-arka-sag',
};

export function modeldenArac(
  model: Group,
): AracParcalari & { malzemeler: Record<string, Material>; icMalzemeler: Material[] } {
  const mz = malzemeler();
  const kok = new Group();
  kok.name = 'arac';
  const bul = (ad: string) => {
    const n = model.getObjectByName(ad);
    if (!n) throw new Error(`3D model: "${ad}" yok`);
    return n;
  };

  const govde = bul('govde');
  malzemeAta(govde, mz);
  kok.add(govde);

  // Kapılar: menteşe (kapının ön kenarı) etrafında dönen Group
  const kapilar = {} as Record<KapiAdi, Group>;
  for (const ad of Object.keys(KAPILAR) as KapiAdi[]) {
    const n = bul(KAPILAR[ad]);
    malzemeAta(n, mz);
    const kutu = new Box3().setFromObject(n);
    const menteseX = kutu.max.x - 0.01;
    const grup = new Group();
    grup.name = KAPILAR[ad];
    grup.position.set(menteseX, 0, 0);
    n.position.x -= menteseX;
    grup.add(n);
    grup.userData.artiZ = ad.endsWith('Sag');
    kapilar[ad] = grup;
    kok.add(grup);
  }
  const kapiBilgileri: KapiBilgisi[] = (Object.keys(kapilar) as KapiAdi[]).map((ad) => {
    const sol = ad.endsWith('Sol');
    const on = ad.startsWith('on');
    return {
      ad,
      grup: kapilar[ad],
      // −z tarafındaki kapı dışarı (−z) doğru açılsın diye ters yönde döner
      acikAci: sol ? -KAPI_ACI : KAPI_ACI,
      goz: new Vector3((on ? KOLTUK.onX : KOLTUK.arkaX) - 0.15, KOLTUK.gozY, (sol ? -1 : 1) * KOLTUK.z),
    };
  });

  // İç mekân: gösterge paneli (adım 42), koltuklar (46), direksiyon (47), orta konsol (48), ekranlar (49), tavan döşemesi ve B direkleri (50) Blender'dan —
  // iç mekân grubuna eklenir ki patlatılmış görünümde onunla birlikte gizlensin. Eski GLB'de yoksa kodla.
  const panel = model.getObjectByName('ic-panel');
  // Koltuklar da Blender'dan (adım 46); eski GLB'de yoksa kodla
  const koltuk = model.getObjectByName('ic-koltuk');
  // Direksiyon da Blender'dan (adım 47)
  const direksiyon = model.getObjectByName('ic-direksiyon');
  // Orta konsol da Blender'dan (adım 48): bardaklıklar, telefon yuvası, dikişli kol dayama
  const konsol = model.getObjectByName('ic-konsol');
  // Orta ekran ve sürücü göstergesi de Blender'dan (adım 49); yüzlerine ic.ts'teki tuval dokuları bağlanır
  const ekran = model.getObjectByName('ic-ekran');
  // Tavan döşemesi, tavan lambası, B direği kaplamaları ve emniyet kemerleri (adım 50)
  const tavan = model.getObjectByName('ic-tavan');
  const icMekan = icMekanOlustur({
    modelPaneli: Boolean(panel),
    modelKoltuklari: Boolean(koltuk),
    modelDireksiyon: Boolean(direksiyon),
    modelKonsolu: Boolean(konsol),
    modelEkrani: Boolean(ekran),
  });
  const icMz = { ...mz, ...icMekan.ekranYuzleri } as ModelMalzemeleri;
  for (const n of [panel, koltuk, direksiyon, konsol, ekran, tavan]) {
    if (!n) continue;
    malzemeAta(n, icMz);
    icMekan.kok.add(n);
  }
  kok.add(icMekan.kok);

  // Çamurluk içi: tekerleğin üstünde koyu yarım silindir astar + iç tarafta kapatma diski
  const kavis = 0.47;
  for (const x of [OLCU.dingilArasi / 2, -OLCU.dingilArasi / 2]) {
    const astar = new Mesh(
      new CylinderGeometry(kavis, kavis, OLCU.genislik - 0.16, 36, 1, true, Math.PI / 2, Math.PI),
      mz.astar,
    );
    astar.rotation.x = Math.PI / 2;
    astar.position.set(x, OLCU.tekerYaricap, 0);
    kok.add(astar);
    for (const yon of [1, -1]) {
      const disk = new Mesh(new CircleGeometry(kavis, 36), mz.astar);
      disk.position.set(x, OLCU.tekerYaricap, yon * 0.42);
      kok.add(disk);
    }
  }

  // Tekerlekler: dönen kısım (ic) aks merkezinde; dönüş ekseni z
  const tekerlekler: Group[] = [];
  for (const ad of ['teker-on-sol', 'teker-on-sag', 'teker-arka-sol', 'teker-arka-sag']) {
    const n = bul(ad);
    malzemeAta(n, mz);
    const grup = new Group();
    grup.name = ad;
    grup.position.copy(n.position);
    n.position.set(0, 0, 0);
    grup.add(n);
    grup.userData.ic = n;
    // Fren kaliperi (adım 45): tekerlekle aynı merkezde ama dönmez (grubun dönmeyen çocuğu)
    const kaliper = model.getObjectByName(ad.replace('teker', 'kaliper'));
    if (kaliper) {
      malzemeAta(kaliper, mz);
      kaliper.position.set(0, 0, 0);
      grup.add(kaliper);
    }
    tekerlekler.push(grup);
    kok.add(grup);
  }
  const donder = (aci: number) => {
    for (const t of tekerlekler) (t.userData.ic as Object3D).rotation.z -= aci;
  };

  for (const n of [govde, ...Object.values(kapilar), ...tekerlekler])
    n.traverse((c) => {
      if (c instanceof Mesh) c.geometry.computeBoundingSphere();
    });

  return {
    kok,
    govde,
    ic: icMekan.kok,
    kapilar,
    kapiBilgileri,
    tekerlekler,
    donder,
    malzemeler: mz as unknown as Record<string, Material>,
    icMalzemeler: icMekan.malzemeler,
  };
}

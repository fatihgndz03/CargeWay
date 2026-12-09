/**
 * Mağaza ürünleri (kullanıcı kararı, 9 Aralık 2026: "sitenin ana yapısı ürün satışına odaklansın; kendi online
 * mağazamız; popüler modelleri ekle, fiyatsız").
 *
 * KURALLAR
 * - Teknik değerler YALNIZCA üreticinin kendi ürün sayfası / veri sayfasından (kaynak + erişim tarihi).
 *   Kaynakta olmayan alan boş bırakılır; tahmin yazılmaz.
 * - Fiyat yok: `fiyat` yalnızca kullanıcı tarihli fiyat listesini verdiğinde doldurulur. Fiyatı olmayan ürün
 *   sepete eklenemez; "Fiyat / teklif iste" gösterilir.
 * - Ürün fotoğrafı yok (üretici görselleri telifli). Kartlarda kodla çizilen markasız çizim kullanılır.
 * - Stok / satış: ödeme altyapısı ve mesafeli satış belgeleri hazır olana kadar `MAGAZA_SATIS_ACIK = false`.
 */
import type { Dil } from '../i18n';

export type Ceviri = Record<Dil, string>;
export type MagazaKategori = 'wallbox' | 'kablo';

/** Online satış (sepet + ödeme) açık mı? Ödeme sağlayıcısı, fiyatlar ve yasal metinler gelene kadar kapalı. */
export const MAGAZA_SATIS_ACIK = false;

export interface MagazaUrunu {
  slug: string;
  kategori: MagazaKategori;
  marka: string;
  model: string;
  /** Desteklenen güç değerleri (kW). Kaynakta kW yoksa boş. */
  gucKw?: number[];
  faz?: '1' | '3' | '1/3';
  baglanti: 'soketli' | 'kablolu' | 'ikisi';
  /** Kablo uzunluğu (m), metin olarak ("5", "5 / 7") */
  kabloM?: string;
  ip?: string;
  ik?: string;
  /** Dahili DC 6 mA kaçak akım algılama */
  dc6ma?: boolean;
  wifi?: boolean | 'opsiyonel';
  ethernet?: boolean | 'opsiyonel';
  lte?: boolean | 'opsiyonel';
  bluetooth?: boolean | 'opsiyonel';
  ocpp?: string;
  rfid?: boolean;
  /** Yük yönetimi: dahil / opsiyonel (harici ekipmanla) */
  yukYonetimi?: 'dahil' | 'opsiyonel';
  olculer?: string;
  agirlik?: string;
  garanti?: Ceviri;
  akim?: string;
  /** Kaynaktaki notlar / belirsizlikler (üç dilde) */
  notlar?: Ceviri[];
  kaynak: { url: string; tur: 'urunSayfasi' | 'veriSayfasi'; erisim: string };
  /** Kullanıcının verdiği tarihli fiyat (TL, KDV dahil) — şimdilik hiçbiri yok */
  fiyat?: { tl: number; tarih: string };
  one?: boolean;
}

const ERISIM = '2026-12-09';

export const MAGAZA_URUNLERI: MagazaUrunu[] = [
  {
    slug: 'vestel-evc04',
    kategori: 'wallbox',
    marka: 'Vestel',
    model: 'EVC04',
    gucKw: [7.4, 11, 22],
    faz: '1/3',
    baglanti: 'ikisi',
    ip: 'IP54',
    ik: 'IK10',
    dc6ma: true,
    wifi: 'opsiyonel',
    ethernet: 'opsiyonel',
    lte: 'opsiyonel',
    bluetooth: 'opsiyonel',
    ocpp: '1.6 JSON',
    rfid: true,
    olculer: '315 × 460 × 135 mm',
    agirlik: '5 – 6,8 kg',
    garanti: { tr: '2 yıl', en: '2 years', az: '2 il' },
    notlar: [
      {
        tr: 'Soketli ve kablolu, 7,4 / 11 / 22 kW varyantları var; Ethernet "akıllı" varyantlarda standart.',
        en: 'Socket and tethered variants at 7.4 / 11 / 22 kW; Ethernet is standard on the "smart" variants.',
        az: 'Soketli və kabelli, 7,4 / 11 / 22 kW variantları var; Ethernet "ağıllı" variantlarda standartdır.',
      },
    ],
    kaynak: { url: 'https://statik.vestel.com.tr/webfiles/20292743_k.pdf', tur: 'veriSayfasi', erisim: ERISIM },
    one: true,
  },
  {
    slug: 'abb-terra-ac',
    kategori: 'wallbox',
    marka: 'ABB',
    model: 'Terra AC wallbox',
    gucKw: [7.4, 11, 22],
    faz: '1/3',
    baglanti: 'ikisi',
    kabloM: '5',
    ip: 'IP54',
    ik: 'IK10',
    wifi: true,
    ethernet: true,
    lte: 'opsiyonel',
    bluetooth: true,
    ocpp: '1.6J',
    rfid: true,
    yukYonetimi: 'opsiyonel',
    olculer: '320 × 195 × 110 mm',
    agirlik: '≈3 kg (soketli)',
    garanti: { tr: '24 ay', en: '24 months', az: '24 ay' },
    notlar: [
      {
        tr: 'Dinamik yük yönetimi harici enerji sayacıyla. Özellikler varyanta göre değişir.',
        en: 'Dynamic load management with an external energy meter. Features vary by variant.',
        az: 'Dinamik yük idarəetməsi xarici enerji sayğacı ilə. Xüsusiyyətlər varianta görə dəyişir.',
      },
    ],
    kaynak: {
      url: 'https://library.e.abb.com/public/05df174f5caf47388976d89d75ebeb96/9AKK107680A2257_en_H_Terra%20AC%20wallbox%20brochure.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM,
    },
    one: true,
  },
  {
    slug: 'wallbox-pulsar-plus',
    kategori: 'wallbox',
    marka: 'Wallbox',
    model: 'Pulsar Plus',
    gucKw: [7.4, 11, 22],
    faz: '1/3',
    baglanti: 'kablolu',
    kabloM: '5 / 7',
    ip: 'IP54',
    ik: 'IK08',
    dc6ma: true,
    wifi: true,
    bluetooth: true,
    olculer: '166 × 163 × 82 mm',
    agirlik: '1 kg (kablosuz)',
    notlar: [
      {
        tr: '7,4 kW tek faz; 11 / 22 kW üç faz. Statik ve dinamik yük yönetimi, güneş enerjisiyle şarj (koşulları kaynakta net değil).',
        en: '7.4 kW single phase; 11 / 22 kW three phase. Static and dynamic load management, solar charging (conditions not detailed in the source).',
        az: '7,4 kW bir faza; 11 / 22 kW üç faza. Statik və dinamik yük idarəetməsi, günəş enerjisi ilə şarj (şərtləri mənbədə aydın deyil).',
      },
    ],
    kaynak: {
      url: 'https://support.wallbox.com/wp-content/uploads/ht_kb/2025/06/Wallbox_Datasheet_PulsarPlus_Tethered_EN_b.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM,
    },
    one: true,
  },
  {
    slug: 'wallbox-pulsar-plus-socket',
    kategori: 'wallbox',
    marka: 'Wallbox',
    model: 'Pulsar Plus Socket',
    gucKw: [7.4, 11, 22],
    faz: '1/3',
    baglanti: 'soketli',
    ip: 'IP55',
    ik: 'IK10',
    dc6ma: true,
    wifi: true,
    bluetooth: true,
    ocpp: '1.6J',
    yukYonetimi: 'opsiyonel',
    olculer: '204 × 313 × 143 mm',
    agirlik: '2,5 kg',
    kaynak: {
      url: 'https://support.wallbox.com/wp-content/uploads/ht_kb/2025/06/Wallbox_Datasheet_PulsarPlusSocket_EN_b.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM,
    },
  },
  {
    slug: 'wallbox-pulsar-max',
    kategori: 'wallbox',
    marka: 'Wallbox',
    model: 'Pulsar Max',
    gucKw: [7.4, 11, 22],
    faz: '1/3',
    baglanti: 'ikisi',
    kabloM: '5 / 7',
    ip: 'IP55',
    ik: 'IK10',
    dc6ma: true,
    wifi: true,
    bluetooth: true,
    yukYonetimi: 'opsiyonel',
    olculer: '198 × 201 × 99 mm (kablolu)',
    agirlik: '1,3 kg (kablolu, kablosuz)',
    notlar: [
      {
        tr: 'Tek faz ve üç faz ayrı modellerdir. Dinamik yük yönetimi harici sayaç gerektirir.',
        en: 'Single- and three-phase are separate models. Dynamic load management requires an external meter.',
        az: 'Bir fazalı və üç fazalı ayrı modellərdir. Dinamik yük idarəetməsi xarici sayğac tələb edir.',
      },
    ],
    kaynak: {
      url: 'https://support.wallbox.com/wp-content/uploads/ht_kb/2025/06/Wallbox_Datasheet_PulsarMax_Tethered_Socket_EN_b.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM,
    },
  },
  {
    slug: 'schneider-evlink-pro-ac-22',
    kategori: 'wallbox',
    marka: 'Schneider Electric',
    model: 'EVlink Pro AC 22 kW (EVB3S22N41)',
    gucKw: [22],
    faz: '3',
    baglanti: 'soketli',
    ip: 'IP55',
    ik: 'IK10',
    dc6ma: true,
    wifi: 'opsiyonel',
    lte: 'opsiyonel',
    ocpp: '1.6J',
    rfid: true,
    notlar: [
      {
        tr: 'İşyeri / otopark tipi. Üretici sayfasına göre satış 31.03.2027\'de sona eriyor.',
        en: 'Workplace / car park type. According to the manufacturer, sales end on 31.03.2027.',
        az: 'İş yeri / dayanacaq tipi. İstehsalçıya görə satış 31.03.2027-də başa çatır.',
      },
    ],
    kaynak: {
      url: 'https://www.se.com/de/de/product/EVB3S22N41/pro-ac-wallbox-22kw-t2s-steckdose-6ma-ip55-ik10-nfc-rfid-reader/',
      tur: 'urunSayfasi',
      erisim: ERISIM,
    },
  },
  {
    slug: 'tesla-wall-connector',
    kategori: 'wallbox',
    marka: 'Tesla',
    model: 'Wall Connector (3. nesil)',
    faz: '1/3',
    baglanti: 'kablolu',
    kabloM: '7,3',
    ip: 'IP55',
    ik: 'IK08',
    dc6ma: true,
    wifi: true,
    bluetooth: true,
    rfid: true,
    akim: '1 – 32 A',
    olculer: '345 × 155 × 110 mm',
    agirlik: '6,8 kg',
    notlar: [
      {
        tr: 'Kaynak cihaz için kW değeri vermiyor; akım kurulumda 32 A\'e kadar ayarlanır. Tek faz 230 V ya da üç faz 400 V.',
        en: 'The source gives no kW rating; current is set up to 32 A during installation. Single phase 230 V or three phase 400 V.',
        az: 'Mənbə cihaz üçün kW dəyəri vermir; cərəyan quraşdırmada 32 A-ə qədər tənzimlənir. Bir faza 230 V və ya üç faza 400 V.',
      },
    ],
    kaynak: {
      url: 'https://energylibrary.tesla.com/docs/Public/Charging/WallConnector/Gen3/Install/3PT2/MID/en-us/GUID-E64AD189-C626-4201-9E0B-8B430EF4F6DB.html',
      tur: 'veriSayfasi',
      erisim: ERISIM,
    },
  },
  {
    slug: 'easee-charge-core',
    kategori: 'wallbox',
    marka: 'Easee',
    model: 'Charge Core',
    gucKw: [7.4, 22],
    faz: '1/3',
    baglanti: 'soketli',
    ip: 'IP54',
    ik: 'IK10',
    dc6ma: true,
    wifi: true,
    lte: true,
    bluetooth: true,
    ocpp: '1.6J',
    rfid: true,
    yukYonetimi: 'dahil',
    olculer: '256 × 193 × 106 mm',
    agirlik: '1,5 kg',
    garanti: { tr: '5 yıl', en: '5 years', az: '5 il' },
    notlar: [
      {
        tr: 'Güç ayarlanabilir: tek faz 1,4–7,4 kW, üç faz 4,1–22 kW. Türkiye\'de satışı doğrulanmadı.',
        en: 'Adjustable power: single phase 1.4–7.4 kW, three phase 4.1–22 kW. Availability in Türkiye not verified.',
        az: 'Güc tənzimlənir: bir faza 1,4–7,4 kW, üç faza 4,1–22 kW. Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    kaynak: {
      url: 'https://download.easee.com/m/59c6c661bcb76b21/original/EN_Charge_Core_Productsheet.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM,
    },
  },
  {
    slug: 'zaptec-go-2',
    kategori: 'wallbox',
    marka: 'Zaptec',
    model: 'Go 2',
    gucKw: [7.4, 22],
    faz: '1/3',
    baglanti: 'soketli',
    ip: 'IP54',
    ik: 'IK10',
    dc6ma: true,
    wifi: true,
    lte: true,
    bluetooth: true,
    ocpp: '1.6J',
    rfid: true,
    olculer: '239 × 178 × 73 mm',
    agirlik: '1,6 kg',
    notlar: [
      {
        tr: '22 kW yalnızca üç faz TN şebekede. Türkiye\'de satışı doğrulanmadı.',
        en: '22 kW only on three-phase TN networks. Availability in Türkiye not verified.',
        az: '22 kW yalnız üç fazalı TN şəbəkəsində. Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    kaynak: { url: 'https://help.zaptec.com/hc/article_attachments/36068564256401', tur: 'veriSayfasi', erisim: ERISIM },
  },
  {
    slug: 'schneider-evlink-kablo-5m',
    kategori: 'kablo',
    marka: 'Schneider Electric',
    model: 'EVlink şarj kablosu 5 m (EVP1CNS32322)',
    faz: '3',
    baglanti: 'kablolu',
    kabloM: '5',
    akim: '32 A',
    notlar: [
      {
        tr: 'Her iki ucu Tip 2. Kaynakta kW ve IP sınıfı yok.',
        en: 'Type 2 at both ends. The source gives no kW or IP rating.',
        az: 'Hər iki ucu Tip 2. Mənbədə kW və IP sinfi yoxdur.',
      },
    ],
    kaynak: {
      url: 'https://www.se.com/nz/en/product/EVP1CNS32322/evlink-charging-cable-5m-32a-3phase-t2t2-iec-ev-accessory/',
      tur: 'urunSayfasi',
      erisim: ERISIM,
    },
    one: true,
  },
  {
    slug: 'schneider-evlink-kablo-7m',
    kategori: 'kablo',
    marka: 'Schneider Electric',
    model: 'EVlink şarj kablosu 7 m (EVP1CNL32322)',
    faz: '3',
    baglanti: 'kablolu',
    kabloM: '7',
    akim: '32 A',
    notlar: [
      {
        tr: 'Her iki ucu Tip 2. Kaynakta kW ve IP sınıfı yok.',
        en: 'Type 2 at both ends. The source gives no kW or IP rating.',
        az: 'Hər iki ucu Tip 2. Mənbədə kW və IP sinfi yoxdur.',
      },
    ],
    kaynak: {
      url: 'https://www.se.com/in/en/product/EVP1CNL32322/charging-cable-evlink-7m-32a-3phase-t2-connector-at-each-end-of-cable/',
      tur: 'urunSayfasi',
      erisim: ERISIM,
    },
  },
];

export const magazaUrunuBul = (slug: string | undefined) => MAGAZA_URUNLERI.find((u) => u.slug === slug);

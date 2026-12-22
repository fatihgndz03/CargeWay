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
export type MagazaKategori = 'wallbox' | 'kablo' | 'inverter';

/** Online satış (sepet + ödeme) açık mı? Ödeme sağlayıcısı, fiyatlar ve yasal metinler gelene kadar kapalı. */
export const MAGAZA_SATIS_ACIK = false;

export type GunesGereksinimi = 'sayac' | 'enerjiYoneticisi' | 'inverter' | 'batarya' | 'belirsiz';

export interface MagazaUrunu {
  slug: string;
  kategori: MagazaKategori;
  marka: string;
  model: string;
  /** Desteklenen güç değerleri (kW). Kaynakta kW yoksa boş. */
  gucKw?: number[];
  faz?: '1' | '3' | '1/3';
  /** Şarj ünitesinin bağlantısı (inverterde yok) */
  baglanti?: 'soketli' | 'kablolu' | 'ikisi';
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
  /**
   * Güneş enerjisiyle (GES fazlası) şarj — YALNIZCA üreticinin kaynağında açıkça yazıyorsa (10 Aralık 2026).
   * Not: özelliğin adı ve gereken ek donanım (sayaç, inverter, enerji yöneticisi) kaynaktaki gibi.
   */
  gunes?: {
    not: Ceviri;
    kaynakUrl: string;
    /**
     * Güneşle şarj için gereken ek donanım — yalnızca yukarıdaki notta (üretici kaynağında) adı geçen (odak planı adım 15,
     * 12 Aralık 2026). tur: sayac / enerjiYoneticisi / inverter / batarya; kaynakta yazmıyorsa 'belirsiz'. ad: kaynaktaki ürün adı.
     */
    gerekli: { tur: GunesGereksinimi; ad?: string };
    /** Otomatik 1 ↔ 3 faz geçişi — yalnızca kaynakta yazıyorsa true. */
    fazGecisi?: true;
  };
  /**
   * İnverter: en yüksek verim (%, kaynaktaki değer). Seride modele göre değişiyorsa
   * verimMin en düşük modelin, verimMaks en yüksek modelin değeri; tek değerse ikisi aynı.
   * Metin, dile göre ozellikler.ts → verimMetni ile biçimlenir.
   */
  verimMin?: number;
  verimMaks?: number;
  /** İnverter: MPPT sayısı */
  mppt?: number;
  /** İnverter: bağlanabilen bataryalar (kaynaktaki adlarıyla; açıklama içerenler üç dilde) */
  batarya?: string | Ceviri;
  /** Kullanıcının verdiği tarihli fiyat (TL, KDV dahil) — şimdilik hiçbiri yok */
  fiyat?: { tl: number; tarih: string };
  one?: boolean;
}

const ERISIM = '2026-12-09';
const ERISIM2 = '2026-12-10';
const ERISIM3 = '2026-12-11';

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
    kaynak: {
      url: 'https://statik.vestel.com.tr/webfiles/20292743_k.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM,
    },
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
    gunes: {
      not: {
        tr: 'Güneşle şarj (eski adı Eco-Smart): "Eco" modu güneş fazlasını şebekeyle karıştırır, "Full green" yalnızca güneşle şarj eder. Wallbox\'ın sattığı enerji sayacı gerekir; inverter kurulumcu tarafından "Export" ayarına alınmalıdır. Full green tek fazda yaklaşık 1,4 kW, üç fazda yaklaşık 4,1 kW fazla olduğunda başlar.',
        en: 'Solar charging (formerly Eco-Smart): "Eco" mode blends solar surplus with grid power, "Full green" charges on solar only. Requires an energy meter sold by Wallbox; the installer must set the inverter to "Export". Full green starts at roughly 1.4 kW surplus on single phase and roughly 4.1 kW on three phase.',
        az: 'Günəşlə şarj (köhnə adı Eco-Smart): "Eco" rejimi günəş artığını şəbəkə ilə qarışdırır, "Full green" yalnız günəşlə şarj edir. Wallbox-un satdığı enerji sayğacı lazımdır; inverter quraşdırıcı tərəfindən "Export" rejiminə qoyulmalıdır. Full green bir fazada təxminən 1,4 kW, üç fazada təxminən 4,1 kW artıq olduqda başlayır.',
      },
      kaynakUrl: 'https://support.wallbox.com/na/knowledge-base/how-to-activate-and-use-eco-smart',
      gerekli: { tur: 'sayac', ad: 'Wallbox' },
    },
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
    gunes: {
      not: {
        tr: 'Veri sayfasında opsiyonel özellik olarak "solar charging" var. Wallbox\'a göre güneşle şarj uyumlu bir enerji sayacıyla çalışır.',
        en: 'The datasheet lists "solar charging" as an optional feature. According to Wallbox, solar charging works with a compatible energy meter.',
        az: 'Məlumat vərəqində opsional xüsusiyyət kimi "solar charging" var. Wallbox-a görə günəşlə şarj uyğun enerji sayğacı ilə işləyir.',
      },
      kaynakUrl: 'https://wallbox.com/media/landings/ecosmart-inbound/EN_INT_20221007_Eco-Smart_Pamphlet_A5_EN.pdf',
      gerekli: { tur: 'sayac', ad: 'Wallbox' },
    },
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
    gunes: {
      not: {
        tr: 'Wallbox\'a göre "solar-ready": Wallbox enerji sayacıyla birlikte güneşle şarja uyumlu (veri sayfası: harici sayaç gerekir).',
        en: 'According to Wallbox it is "solar-ready": compatible with solar charging when paired with a Wallbox power meter (datasheet: requires an external meter).',
        az: 'Wallbox-a görə "solar-ready"dir: Wallbox enerji sayğacı ilə birlikdə günəşlə şarja uyğundur (məlumat vərəqi: xarici sayğac lazımdır).',
      },
      kaynakUrl: 'https://support.wallbox.com/en/knowledge-base/pulsar-max-products-overview/',
      gerekli: { tur: 'sayac', ad: 'Wallbox' },
    },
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
        tr: "İşyeri / otopark tipi. Üretici sayfasına göre satış 31.03.2027'de sona eriyor.",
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
        tr: "Kaynak cihaz için kW değeri vermiyor; akım kurulumda 32 A'e kadar ayarlanır. Tek faz 230 V ya da üç faz 400 V.",
        en: 'The source gives no kW rating; current is set up to 32 A during installation. Single phase 230 V or three phase 400 V.',
        az: 'Mənbə cihaz üçün kW dəyəri vermir; cərəyan quraşdırmada 32 A-ə qədər tənzimlənir. Bir faza 230 V və ya üç faza 400 V.',
      },
    ],
    gunes: {
      not: {
        tr: 'Tesla "Charge on Solar": fazla güneş enerjisiyle şarj; Tesla Powerwall 2 veya 3 şart. Tesla\'nın sayfaları araç uyumluluğu konusunda farklı şeyler söylüyor ve özelliğin Türkiye\'de kullanılabilirliği yazmıyor — kurulumdan önce doğrulanmalı.',
        en: 'Tesla "Charge on Solar": charging with excess solar energy; a Tesla Powerwall 2 or 3 is required. Tesla\'s pages differ on vehicle compatibility and do not state availability in Türkiye — verify before installation.',
        az: 'Tesla "Charge on Solar": artıq günəş enerjisi ilə şarj; Tesla Powerwall 2 və ya 3 şərtdir. Tesla-nın səhifələri avtomobil uyğunluğu barədə fərqli şeylər deyir və xüsusiyyətin Türkiyədə istifadəsi yazılmayıb — quraşdırmadan əvvəl yoxlanmalıdır.',
      },
      kaynakUrl: 'https://www.tesla.com/en_ca/support/charging/wall-connector/rate-plan-charging',
      gerekli: { tur: 'batarya', ad: 'Tesla Powerwall 2 / 3' },
    },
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
        tr: "Güç ayarlanabilir: tek faz 1,4–7,4 kW, üç faz 4,1–22 kW. Türkiye'de satışı doğrulanmadı.",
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
        tr: "22 kW yalnızca üç faz TN şebekede. Türkiye'de satışı doğrulanmadı.",
        en: '22 kW only on three-phase TN networks. Availability in Türkiye not verified.',
        az: '22 kW yalnız üç fazalı TN şəbəkəsində. Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    gunes: {
      not: {
        tr: 'Zaptec: güneş sistemleriyle entegrasyon ve tek / üç faz geçişi destekleniyor. Adlandırılmış bir güneş modu yok; şarj akımı güneş üretimine göre dinamik yük dengeleme ya da OCPP 1.6J ile ayarlanıyor (bunu yapan enerji yöneticisi ayrıca gerekir).',
        en: 'Zaptec: integration with solar systems and 1-to-3 phase switching are supported. There is no named solar mode; the charging current is adjusted to solar output via dynamic load balancing or OCPP 1.6J (an energy manager doing this is needed separately).',
        az: 'Zaptec: günəş sistemləri ilə inteqrasiya və bir / üç faza keçidi dəstəklənir. Adlandırılmış günəş rejimi yoxdur; şarj cərəyanı günəş istehsalına görə dinamik yük balanslaşdırması və ya OCPP 1.6J ilə tənzimlənir (bunu edən enerji idarəedicisi ayrıca lazımdır).',
      },
      kaynakUrl: 'https://docs.zaptec.com/docs/solar-integration-and-zaptec',
      gerekli: { tur: 'enerjiYoneticisi' },
      fazGecisi: true,
    },
    kaynak: {
      url: 'https://help.zaptec.com/hc/article_attachments/36068564256401',
      tur: 'veriSayfasi',
      erisim: ERISIM,
    },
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
      // 22 Aralık 2026 (odak planı adım 59): kaynak Schneider Electric Türkiye ürün sayfasına çevrildi. TR sayfasının ürün adı
      // "Şarj Kablosu, EVlink, 5m, 32A, 3-Faz, T2 konektörlü kablonun iki ucunda" faz, uzunluk, akım ve iki uçta T2 değerlerini
      // birebir doğruluyor; sayfada ayrı teknik tablo yok (kW ve IP yine yazmıyor). Eski kaynak: se.com/nz ürün sayfası.
      url: 'https://www.se.com/tr/tr/product/EVP1CNS32322/',
      tur: 'urunSayfasi',
      erisim: '2026-12-22',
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
  // 10 Aralık 2026: güneş enerjisi (GES) entegre şarj üniteleri ve hibrit inverterler — yalnızca üretici kaynakları.
  {
    slug: 'sma-echarger-22',
    kategori: 'wallbox',
    marka: 'SMA',
    model: 'eCharger 22',
    gucKw: [22],
    faz: '1/3',
    baglanti: 'soketli',
    ip: 'IP54',
    ik: 'IK10',
    dc6ma: true,
    wifi: true,
    ethernet: true,
    rfid: true,
    olculer: '270 × 495 × 190 mm',
    agirlik: '5,0 kg',
    garanti: {
      tr: '5 yıl',
      en: '5 years',
      az: '5 il',
    },
    notlar: [
      {
        tr: 'Güç 1,38–22 kW arasında ayarlanabilir (en fazla 32 A); şifreyle sınırlanabilir (ör. 11 kW). Tip 2 soket; şarj kablosu opsiyonel (5 / 7,5 / 10 m). OCPP 1.6 JSON veri sayfasında "hazırlanıyor" (sonraki yazılım güncellemesi).',
        en: 'Power adjustable from 1.38 to 22 kW (max 32 A); can be capped with a password (e.g. 11 kW). Type 2 socket; charging cable optional (5 / 7.5 / 10 m). OCPP 1.6 JSON is "in preparation" in the datasheet (next software update).',
        az: 'Güc 1,38–22 kW arasında tənzimlənir (ən çox 32 A); şifrə ilə məhdudlaşdırıla bilər (məs. 11 kW). Tip 2 soket; şarj kabeli opsionaldır (5 / 7,5 / 10 m). OCPP 1.6 JSON məlumat vərəqində "hazırlanır" (növbəti proqram yeniləməsi).',
      },
    ],
    gunes: {
      not: {
        tr: 'SMA Sunny Home Manager 2.0 ile akıllı şarj modları; otomatik faz geçişiyle tek fazda da güneş fazlasıyla şarj.',
        en: 'Intelligent charging modes with the SMA Sunny Home Manager 2.0; automatic phase switching allows single-phase solar surplus charging.',
        az: 'SMA Sunny Home Manager 2.0 ilə ağıllı şarj rejimləri; avtomatik faza keçidi ilə bir fazada da günəş artığı ilə şarj.',
      },
      kaynakUrl: 'https://files.sma.de/downloads/eCharger-DS-en-20.pdf',
      gerekli: { tur: 'enerjiYoneticisi', ad: 'SMA Sunny Home Manager 2.0' },
      fazGecisi: true,
    },
    kaynak: {
      url: 'https://files.sma.de/downloads/eCharger-DS-en-20.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM2,
    },
  },
  {
    slug: 'huawei-scharger',
    kategori: 'wallbox',
    marka: 'Huawei',
    model: 'SCharger-7KS-S0 / 22KT-S0',
    gucKw: [7.4, 22],
    faz: '1/3',
    baglanti: 'soketli',
    ip: 'IP54',
    ik: 'IK10',
    dc6ma: true,
    wifi: true,
    ethernet: true,
    bluetooth: true,
    ocpp: '1.6',
    rfid: true,
    olculer: '335 × 180 × 145 mm',
    agirlik: '3 / 3,1 kg',
    notlar: [
      {
        tr: '7KS tek faz (1,4–7,4 kW), 22KT üç faz (1,4–22 kW; tek fazla da şarj edebilir). Tip 2 soket. Yalnızca konut kullanımı için; OCPP ile ticari faturalama desteklenmiyor. Kaçak akım: Tip A (30 mA) + dahili DC 6 mA algılama.',
        en: '7KS single phase (1.4–7.4 kW), 22KT three phase (1.4–22 kW; can also charge on one phase). Type 2 socket. For residential use only; commercial billing via OCPP is not supported. Residual current: Type A (30 mA) + integrated DC 6 mA detection.',
        az: '7KS bir faza (1,4–7,4 kW), 22KT üç faza (1,4–22 kW; bir faza ilə də şarj edə bilər). Tip 2 soket. Yalnız yaşayış istifadəsi üçün; OCPP ilə kommersiya hesablaşması dəstəklənmir. Sızma cərəyanı: Tip A (30 mA) + daxili DC 6 mA aşkarlama.',
      },
    ],
    gunes: {
      not: {
        tr: '"PV Power Preferred" (güneş öncelikli) şarj modu. Huawei inverter / sayaç şartı kaynakta yazmıyor; kurulumda doğrulanmalı.',
        en: '"PV Power Preferred" charging mode. The source does not state whether a Huawei inverter / meter is required; verify at installation.',
        az: '"PV Power Preferred" (günəş prioritetli) şarj rejimi. Huawei inverter / sayğac şərti mənbədə yazılmayıb; quraşdırmada yoxlanmalıdır.',
      },
      kaynakUrl: 'https://solar.huawei.com/en/products/SCharger-7KS-S0-22KT-S0/specs/',
      gerekli: { tur: 'belirsiz' },
    },
    kaynak: {
      url: 'https://solar.huawei.com/en/products/SCharger-7KS-S0-22KT-S0/specs/',
      tur: 'urunSayfasi',
      erisim: ERISIM2,
    },
  },
  {
    slug: 'goodwe-hca-g3',
    kategori: 'wallbox',
    marka: 'GoodWe',
    model: 'HCA G3',
    gucKw: [7, 11, 22],
    faz: '1/3',
    baglanti: 'ikisi',
    kabloM: '7,5',
    ip: 'IP65 (soketli: IP54)',
    ik: 'IK09',
    dc6ma: true,
    wifi: true,
    ethernet: true,
    lte: true,
    bluetooth: true,
    ocpp: '1.6J',
    rfid: true,
    olculer: '235 × 360 × 110 mm',
    agirlik: '6,0–7,0 kg (kablolu), 3,5–4,0 kg (soketli)',
    notlar: [
      {
        tr: '7 kW tek faz (32 A), 11 kW üç faz (16 A), 22 kW üç faz (32 A). 4G için SIM kart dahil değil. Kaçak akım: AC 30 mA + DC 6 mA.',
        en: '7 kW single phase (32 A), 11 kW three phase (16 A), 22 kW three phase (32 A). SIM card for 4G not included. Residual current: AC 30 mA + DC 6 mA.',
        az: '7 kW bir faza (32 A), 11 kW üç faza (16 A), 22 kW üç faza (32 A). 4G üçün SIM kart daxil deyil. Sızma cərəyanı: AC 30 mA + DC 6 mA.',
      },
    ],
    gunes: {
      not: {
        tr: '"PV Priority" ve "PV + BAT" modları; tek / üç faz geçişi entegre. Akıllı enerji özellikleri için GoodWe EzManager3000 enerji yöneticisi gerekir.',
        en: '"PV Priority" and "PV + BAT" modes; integrated 1/3-phase switching. The GoodWe EzManager3000 energy manager is required for smart energy features.',
        az: '"PV Priority" və "PV + BAT" rejimləri; bir / üç faza keçidi inteqrasiya olunub. Ağıllı enerji funksiyaları üçün GoodWe EzManager3000 enerji idarəedicisi lazımdır.',
      },
      kaynakUrl: 'https://en.goodwe.com/hca-g3',
      gerekli: { tur: 'enerjiYoneticisi', ad: 'GoodWe EzManager3000' },
      fazGecisi: true,
    },
    kaynak: {
      url: 'https://en.goodwe.com/Skippower/downloadFileF?id=4832&mid=60',
      tur: 'veriSayfasi',
      erisim: ERISIM2,
    },
  },
  // 11 Aralık 2026 (odak planı adım 5): güneşle şarj odaklı iki ünite daha.
  {
    slug: 'fronius-wattpilot-flex-home',
    kategori: 'wallbox',
    marka: 'Fronius',
    model: 'Wattpilot Flex Home 11 C6 / 22 C6',
    gucKw: [11, 22],
    faz: '1/3',
    baglanti: 'kablolu',
    kabloM: '6',
    ip: 'IP66',
    wifi: true,
    ethernet: true,
    olculer: '325 × 195 × 105 mm',
    agirlik: '4,1 / 5,4 kg',
    notlar: [
      {
        tr: "11 kW ve 22 kW sürümleri; 1 ve 3 faz arasında otomatik geçiş. Tip 2 fişli 6 m sabit kablo. \"Home\" sürümünde MID sayaç yok (\"Pro\" sürümünde var). Ürün sayfasında IK sınıfı, DC 6 mA algılama, OCPP ve garanti yazmıyor. Türkiye'de satışı doğrulanmadı.",
        en: 'Available in 11 kW and 22 kW; automatic switching between 1 and 3 phases. 6 m tethered cable with Type 2 plug. The "Home" version has no MID meter (the "Pro" version does). The product page does not state IK rating, DC 6 mA detection, OCPP or warranty. Availability in Türkiye not verified.',
        az: '11 kW və 22 kW versiyaları; 1 və 3 faza arasında avtomatik keçid. Tip 2 fişli 6 m sabit kabel. "Home" versiyasında MID sayğac yoxdur ("Pro" versiyasında var). Məhsul səhifəsində IK sinfi, DC 6 mA aşkarlama, OCPP və zəmanət yazılmayıb. Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    gunes: {
      not: {
        tr: 'Güneş fazlasıyla 1,38 kW\'tan 11 / 22 kW\'a kadar şarj. Üretici, güneş fazlasıyla şarj için ek bileşenler gerektiğini yazıyor (ayrıntı kullanım kılavuzunda); hangi inverter / sayaç olduğu ürün sayfasında yok, kurulumda doğrulanmalı.',
        en: 'Charges with solar surplus from 1.38 kW up to 11 / 22 kW. The manufacturer states that additional components are required for surplus PV charging (details in the operating instructions); the product page does not name the inverter / meter, so verify at installation.',
        az: 'Günəş artığı ilə 1,38 kW-dan 11 / 22 kW-a qədər şarj. İstehsalçı günəş artığı ilə şarj üçün əlavə komponentlər lazım olduğunu yazır (təfərrüat istifadə təlimatında); hansı inverter / sayğac olduğu məhsul səhifəsində yoxdur, quraşdırmada yoxlanmalıdır.',
      },
      kaynakUrl: 'https://www.fronius.com/en/solar-energy/solar-solutions/e-mobility/wattpilot-flex',
      gerekli: { tur: 'belirsiz' },
      fazGecisi: true,
    },
    kaynak: {
      url: 'https://www.fronius.com/en/solar-energy/solar-solutions/e-mobility/wattpilot-flex',
      tur: 'urunSayfasi',
      erisim: ERISIM3,
    },
  },
  {
    slug: 'solaredge-home-ev-charger',
    kategori: 'wallbox',
    marka: 'SolarEdge',
    model: 'Home EV Charger (EU, 22 kW)',
    gucKw: [4.6, 7.4, 11, 22],
    faz: '1/3',
    baglanti: 'ikisi',
    kabloM: '6',
    ip: 'IP54',
    ik: 'IK10',
    dc6ma: true,
    wifi: true,
    ethernet: true,
    olculer: '643 / 495 × 240 × 142 mm',
    agirlik: '7,8 / 5 kg',
    garanti: { tr: '3 yıl', en: '3 years', az: '3 il' },
    notlar: [
      {
        tr: 'Veri sayfası DS-000191-EU (17 Haziran 2024). Akım 10 / 13 / 16 / 20 / 25 / 32 A ayarlanabilir, tek ya da üç faz. Kablolu (6 m) ve soketli sürümler; ölçü ve ağırlık "kablolu / soketli". RFID ve MID sayaç yalnızca bazı sürümlerde (SE-EVK22CRM-01, SE-EVK22SRM-01). OCPP: "SolarEdge OCPP önceden yapılandırılmış"; sürüm numarası yazmıyor. Türkiye\'de satışı doğrulanmadı.',
        en: 'Datasheet DS-000191-EU (17 June 2024). Current configurable at 10 / 13 / 16 / 20 / 25 / 32 A, single or three phase. Tethered (6 m) and socket versions; dimensions and weight are "tethered / socket". RFID and MID meter only on some versions (SE-EVK22CRM-01, SE-EVK22SRM-01). OCPP: "SolarEdge OCPP pre-configured"; no version number given. Availability in Türkiye not verified.',
        az: 'Məlumat vərəqi DS-000191-EU (17 iyun 2024). Cərəyan 10 / 13 / 16 / 20 / 25 / 32 A tənzimlənir, bir və ya üç faza. Kabelli (6 m) və soketli versiyalar; ölçü və çəki "kabelli / soketli". RFID və MID sayğac yalnız bəzi versiyalarda (SE-EVK22CRM-01, SE-EVK22SRM-01). OCPP: "SolarEdge OCPP əvvəlcədən konfiqurasiya edilib"; versiya nömrəsi yazılmayıb. Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    gunes: {
      not: {
        tr: 'Fazla güneş enerjisiyle araç şarjı. SetApp ile yapılandırılan uyumlu SolarEdge konut inverteri gerekir (veri sayfasında: Home Hub, Home Wave, Short String, Three Phase SE16K / SE17K); bir sahada en fazla üç ünite, inverter yazılımı 4.21 ve üstü.',
        en: 'Charges the car with excess PV. Requires a compatible SolarEdge residential inverter configured with SetApp (per the datasheet: Home Hub, Home Wave, Short String, Three Phase SE16K / SE17K); up to three chargers per site, inverter firmware 4.21 or later.',
        az: 'Artıq günəş enerjisi ilə avtomobil şarjı. SetApp ilə konfiqurasiya edilən uyğun SolarEdge yaşayış inverteri lazımdır (məlumat vərəqində: Home Hub, Home Wave, Short String, Three Phase SE16K / SE17K); bir obyektdə ən çox üç cihaz, inverter proqramı 4.21 və yuxarı.',
      },
      kaynakUrl: 'https://knowledge-center.solaredge.com/sites/kc/files/se-ev-charger-datasheet-eu.pdf',
      gerekli: { tur: 'inverter', ad: 'SolarEdge (Home Hub, Home Wave, Short String, SE16K / SE17K)' },
    },
    kaynak: {
      url: 'https://knowledge-center.solaredge.com/sites/kc/files/se-ev-charger-datasheet-eu.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM3,
    },
  },
  {
    slug: 'huawei-sun2000-ktl-m1',
    kategori: 'inverter',
    marka: 'Huawei',
    model: 'SUN2000-3–10KTL-M1',
    gucKw: [3, 4, 5, 6, 8, 10],
    faz: '3',
    verimMin: 98.2,
    verimMaks: 98.6,
    mppt: 2,
    batarya: 'Huawei LUNA2000-5/10/15-S0, LUNA2000-7/14/21-S1',
    ip: 'IP65',
    olculer: '525 × 470 × 146,5 mm',
    agirlik: '17 kg',
    notlar: [
      {
        tr: 'Üç fazlı ev tipi hibrit inverter serisi. En yüksek verim modele göre: 3 kW %98,2 · 4 kW %98,3 · 5 kW %98,4 · 6 / 8 / 10 kW %98,6. Garanti üretici sayfasında yazmıyor.',
        en: 'Three-phase residential hybrid inverter series. Max efficiency by model: 3 kW 98.2% · 4 kW 98.3% · 5 kW 98.4% · 6 / 8 / 10 kW 98.6%. Warranty is not stated on the manufacturer page.',
        az: 'Üç fazalı ev tipli hibrid inverter seriyası. Ən yüksək səmərəlilik modelə görə: 3 kW %98,2 · 4 kW %98,3 · 5 kW %98,4 · 6 / 8 / 10 kW %98,6. Zəmanət istehsalçı səhifəsində yazılmayıb.',
      },
    ],
    kaynak: {
      url: 'https://solar.huawei.com/en/products/sun2000-3-4-5-6-8-10ktl-m1/specs/',
      tur: 'urunSayfasi',
      erisim: ERISIM2,
    },
  },
  {
    slug: 'fronius-symo-gen24-plus',
    kategori: 'inverter',
    marka: 'Fronius',
    model: 'Symo GEN24 10.0 Plus',
    gucKw: [10],
    faz: '3',
    verimMin: 98.2,
    verimMaks: 98.2,
    mppt: 2,
    batarya: 'Fronius Reserva / Reserva Pro, BYD Battery-Box HVS/HVM, HVS+/HVM+, LG FLEX',
    ip: 'IP66',
    olculer: '529 × 595 × 180 mm',
    agirlik: '23,38 kg',
    notlar: [
      {
        tr: "Değerler serinin 10.0 Plus modeline ait; seride 3.0 / 4.0 / 5.0 / 6.0 / 8.0 / 10.0 Plus ve 12.0 Plus SC var (diğerlerinin değerleri burada yok). Avrupa verimi (ηEU) %97,9. Fronius'un Türkiye'de resmi sitesi ve İstanbul ofisi var.",
        en: "Values are for the series' 10.0 Plus; the series also has 3.0 / 4.0 / 5.0 / 6.0 / 8.0 / 10.0 Plus and 12.0 Plus SC (their values are not listed here). European efficiency (ηEU) 97.9%. Fronius has an official Türkiye website and an Istanbul office.",
        az: 'Dəyərlər seriyanın 10.0 Plus modelinə aiddir; seriyada 3.0 / 4.0 / 5.0 / 6.0 / 8.0 / 10.0 Plus və 12.0 Plus SC var (digərlərinin dəyərləri burada yoxdur). Avropa səmərəliliyi (ηEU) %97,9. Fronius-un Türkiyədə rəsmi saytı və İstanbul ofisi var.',
      },
    ],
    kaynak: {
      url: 'https://www.fronius.com/en/help-center/solar-energy/products/solar-inverters/gen24/symo-gen24-plus/fronius-symo-gen24-10-0-plus',
      tur: 'urunSayfasi',
      erisim: ERISIM2,
    },
  },
  {
    slug: 'sma-sunny-tripower-smart-energy',
    kategori: 'inverter',
    marka: 'SMA',
    model: 'Sunny Tripower Smart Energy',
    gucKw: [5, 6, 8, 10],
    faz: '3',
    verimMin: 98.1,
    verimMaks: 98.2,
    mppt: 2,
    batarya: {
      tr: 'SMA onaylı yüksek voltaj Li-ion bataryalar (tek batarya)',
      en: 'SMA-approved high-voltage Li-ion batteries (one battery)',
      az: 'SMA tərəfindən təsdiqlənmiş yüksək gərginlikli Li-ion batareyalar (bir batareya)',
    },
    ip: 'IP65',
    olculer: '500 × 598 × 173 mm',
    agirlik: '30 kg',
    garanti: {
      tr: '5 yıl (koşullu 5 yıl ücretsiz uzatma)',
      en: '5 years (free 5-year extension on conditions)',
      az: '5 il (şərtlə 5 il pulsuz uzadılma)',
    },
    notlar: [
      {
        tr: "STP5.0 / 6.0 / 8.0 / 10.0-3SE-40. Elektrikli araçla akıllı kullanım için SMA Sunny Home Manager 2.0 gerekir. Uyumlu bataryalar SMA'nın onaylı batarya listesinde.",
        en: "STP5.0 / 6.0 / 8.0 / 10.0-3SE-40. The SMA Sunny Home Manager 2.0 is required for smart use with an electric car. Compatible batteries are on SMA's approved battery list.",
        az: 'STP5.0 / 6.0 / 8.0 / 10.0-3SE-40. Elektrik avtomobili ilə ağıllı istifadə üçün SMA Sunny Home Manager 2.0 lazımdır. Uyğun batareyalar SMA-nın təsdiqlənmiş batareya siyahısındadır.',
      },
    ],
    kaynak: {
      url: 'https://files.sma.de/downloads/STPxx-3SE-40-DS-en-20.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM2,
    },
  },
  {
    slug: 'goodwe-et-plus',
    kategori: 'inverter',
    marka: 'GoodWe',
    model: 'ET PLUS+ (16A)',
    gucKw: [5, 6.5, 8, 10],
    faz: '3',
    verimMin: 98.0,
    verimMaks: 98.2,
    mppt: 2,
    batarya: {
      tr: 'Li-ion, 180–600 V (GoodWe batarya listesi)',
      en: 'Li-ion, 180–600 V (GoodWe battery list)',
      az: 'Li-ion, 180–600 V (GoodWe batareya siyahısı)',
    },
    ip: 'IP66',
    olculer: '415 × 516 × 180 mm',
    agirlik: '24 kg',
    notlar: [
      {
        tr: "GW5KN / 6.5KN / 8KN / 10KN-ET. En yüksek verim: 5 / 6,5 kW %98,0 · 8 / 10 kW %98,2. Garanti veri sayfasında yazmıyor. GoodWe'nin İzmir'de Türkiye ofisi var.",
        en: 'GW5KN / 6.5KN / 8KN / 10KN-ET. Max efficiency: 5 / 6.5 kW 98.0% · 8 / 10 kW 98.2%. Warranty is not stated in the datasheet. GoodWe has a Türkiye office in Izmir.',
        az: 'GW5KN / 6.5KN / 8KN / 10KN-ET. Ən yüksək səmərəlilik: 5 / 6,5 kW %98,0 · 8 / 10 kW %98,2. Zəmanət məlumat vərəqində yazılmayıb. GoodWe-nin İzmirdə Türkiyə ofisi var.',
      },
    ],
    kaynak: {
      url: 'https://en.goodwe.com/Ftp/EN/Downloads/Datasheet/GW_ET%20PLUS+%20(16A)_Datasheet-EN.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM2,
    },
  },
];

/** Güneş enerjisiyle şarj bilgisi kaynakta olan şarj üniteleri */
export const gunesUyumluMu = (u: MagazaUrunu) => Boolean(u.gunes);

export const magazaUrunuBul = (slug: string | undefined) => MAGAZA_URUNLERI.find((u) => u.slug === slug);

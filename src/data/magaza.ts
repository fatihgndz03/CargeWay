/**
 * Mağaza ürünleri (kullanıcı kararı, 9 Aralık 2026: "sitenin ana yapısı ürün satışına odaklansın; kendi online
 * mağazamız; popüler modelleri ekle, fiyatsız").
 *
 * KURALLAR
 * - Teknik değerler YALNIZCA üreticinin kendi ürün sayfası / veri sayfasından (kaynak + erişim tarihi).
 *   Kaynakta olmayan alan boş bırakılır; tahmin yazılmaz.
 * - Fiyat yok: `fiyat` yalnızca kullanıcı tarihli fiyat listesini verdiğinde doldurulur. Fiyatı olmayan ürün
 *   sepete eklenemez; "Fiyat / teklif iste" gösterilir.
 * - Ürün fotoğrafları (site sahibinin kararı, 23 Aralık 2026): üreticinin resmi sitesinden — önce Türkiye, yoksa
 *   üreticinin başka bir ülkedeki resmi sitesi (araçlardaki gibi; bayi / haber siteleri olmaz). Kaynak `src/data/fotograflar.ts`
 *   → FOTO_KAYNAKLARI'nda; fotoğrafı olmayan üründe kodla çizilen markasız çizim kalır.
 * - Aksesuarlar (23 Aralık 2026): kablo, taşınabilir şarj cihazı, adaptör, stand ve kablo askısı — değerler aynı kuralla.
 * - Stok / satış: ödeme altyapısı ve mesafeli satış belgeleri hazır olana kadar `MAGAZA_SATIS_ACIK = false`.
 */
import type { VeriDili } from '../i18n';

export type Ceviri = Record<VeriDili, string>;
export type MagazaKategori = 'wallbox' | 'kablo' | 'inverter' | 'tasinabilir' | 'adaptor' | 'aksesuar';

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
const ERISIM4 = '2026-12-23';
const ERISIM5 = '2026-12-24';
const ERISIM6 = '2026-12-25';
const ERISIM7 = '2026-12-26';
const ERISIM8 = '2026-12-27';
const ERISIM9 = '2026-12-28';
const ERISIM10 = '2026-12-29';
const ERISIM11 = '2026-12-30';
const ERISIM12 = '2027-01-01';
const ERISIM13 = '2027-01-02';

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
    gucKw: [22],
    faz: '3',
    baglanti: 'kablolu',
    kabloM: '7',
    akim: '32 A',
    notlar: [
      {
        tr: 'Her iki ucu Tip 2; 22 kW, üç faz, 32 A (Schneider Almanya ürün adı: "Ladekabel T2-T2 22kW-3ph (32A) 7m"). Kaynakta IP sınıfı yok.',
        en: 'Type 2 at both ends; 22 kW, three-phase, 32 A (Schneider Germany product name: "Ladekabel T2-T2 22kW-3ph (32A) 7m"). The source gives no IP rating.',
        az: 'Hər iki ucu Tip 2; 22 kW, üç faza, 32 A (Schneider Almaniya məhsul adı: "Ladekabel T2-T2 22kW-3ph (32A) 7m"). Mənbədə IP sinfi yoxdur.',
      },
    ],
    kaynak: {
      // 24 Aralık 2026: kaynak Schneider Electric Almanya ürün sayfasına çevrildi (Türkiye sayfası yok). Ürün adı 22 kW, 3 faz,
      // 32 A, 7 m ve iki uçta T2 değerlerini veriyor. Eski kaynak: se.com/in ürün sayfası (kW yazmıyordu).
      url: 'https://www.se.com/de/de/product/EVP1CNL32322/evlink-ladekabel-t2t2-22kw3ph-32a-7m/',
      tur: 'urunSayfasi',
      erisim: ERISIM5,
    },
  },
  // 23 Aralık 2026 (site sahibinin isteği: "şarj üniteleri ve şarj aksesuarlarını çeşitlendir, resimlerini ekle"):
  // yeni şarj ünitesi ve aksesuarlar — değerler üreticilerin resmi (global / Avrupa) ürün sayfalarından.
  {
    slug: 'juice-charger-me-3',
    kategori: 'wallbox',
    marka: 'Juice Technology',
    model: 'JUICE CHARGER me 3 unlimited',
    gucKw: [11, 22],
    faz: '3',
    akim: '6 – 32 A',
    ip: 'IP67',
    ik: 'IK10',
    dc6ma: true,
    ethernet: true,
    ocpp: '1.5 / 1.6',
    rfid: true,
    yukYonetimi: 'dahil',
    olculer: '280 × 280 × 125 mm',
    agirlik: '6,5 kg',
    notlar: [
      {
        tr: 'Çıkış 11 kW (16 A, üç faz); 22 kW\'a (32 A) ayarlanabilir. Giriş 230 V tek faz ya da 400 V üç faz, 6–32 A. Modbus TCP ve EEBUS; 250 üniteye kadar ana / bağımlı yük yönetimi; MID sayaç. Kurulumu yetkili elektrikçi yapmalı.',
        en: 'Output 11 kW (16 A, three-phase); adjustable to 22 kW (32 A). Input 230 V single-phase or 400 V three-phase, 6–32 A. Modbus TCP and EEBUS; master / slave load management for up to 250 units; MID meter. Must be installed by a qualified electrician.',
        az: 'Çıxış 11 kW (16 A, üç faza); 22 kW-a (32 A) tənzimlənə bilər. Giriş 230 V tək faza və ya 400 V üç faza, 6–32 A. Modbus TCP və EEBUS; 250 cihaza qədər əsas / asılı yük idarəsi; MID sayğac. Quraşdırmanı səlahiyyətli elektrik ustası etməlidir.',
      },
    ],
    kaynak: { url: 'https://juice.world/en/products/juice-charger-me-3', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'juice-booster-3-air',
    kategori: 'tasinabilir',
    marka: 'Juice Technology',
    model: 'JUICE BOOSTER 3 air',
    gucKw: [11],
    faz: '1/3',
    akim: '6 – 16 A',
    ip: 'IP67',
    dc6ma: true,
    olculer: 'Ø 53 × 213 mm',
    agirlik: '0,7 kg (kablosuz) · 1,8 kg (kablo ve fişle)',
    notlar: [
      {
        tr: 'Taşınabilir (mobil) şarj cihazı: 1,4–11 kW AC, 230 V tek faz / 400 V üç faz; araç tarafı Tip 2. Temel sette CEE16 / 400 V adaptör, sıcaklık sensörlü Schuko adaptör, taşıma çantası ve 2 RFID kart var. Duvara takılıp wallbox gibi de kullanılabilir (duvar tutucusu ayrı).',
        en: 'Portable (mobile) charger: 1.4–11 kW AC, 230 V single-phase / 400 V three-phase; Type 2 on the vehicle side. The Basic Set includes a CEE16 / 400 V adapter, a Schuko adapter with temperature sensor, a carrying bag and 2 RFID cards. It can also be wall-mounted and used as a wallbox (mount sold separately).',
        az: 'Daşına bilən (mobil) şarj cihazı: 1,4–11 kW AC, 230 V tək faza / 400 V üç faza; avtomobil tərəfi Tip 2. Əsas dəstdə CEE16 / 400 V adapter, temperatur sensorlu Schuko adapter, daşıma çantası və 2 RFID kart var. Divara bərkidilib wallbox kimi də istifadə oluna bilər (divar tutacağı ayrıca).',
      },
    ],
    kaynak: { url: 'https://juice.world/en/products/jb3air-basic-set', tur: 'urunSayfasi', erisim: ERISIM4 },
    one: true,
  },
  {
    slug: 'juice-booster-2',
    kategori: 'tasinabilir',
    marka: 'Juice Technology',
    model: 'JUICE BOOSTER 2',
    gucKw: [22],
    faz: '1/3',
    akim: '6 – 32 A',
    kabloM: '3,1',
    ip: 'IP67',
    ik: 'IK10',
    dc6ma: true,
    olculer: 'Ø 70 × 225 mm',
    agirlik: '1,0 kg (kablosuz) · 4,1 kg (kablo ve fişle)',
    garanti: { tr: '24 ay', en: '24 months', az: '24 ay' },
    notlar: [
      {
        tr: 'Taşınabilir şarj cihazı, wallbox ya da Tip 2 kablo olarak kullanılabilir (3\'ü 1 arada): 1,4–22 kW AC, araç tarafı Tip 2. Temel sette CEE32 / 400 V adaptör, sıcaklık sensörlü Schuko adaptör ve taşıma çantası var.',
        en: 'Usable as a portable charger, wallbox or Type 2 cable (3-in-1): 1.4–22 kW AC, Type 2 on the vehicle side. The Basic Set includes a CEE32 / 400 V adapter, a Schuko adapter with temperature sensor and a carrying bag.',
        az: 'Daşına bilən şarj cihazı, wallbox və ya Tip 2 kabel kimi istifadə oluna bilər (3-ü 1-də): 1,4–22 kW AC, avtomobil tərəfi Tip 2. Əsas dəstdə CEE32 / 400 V adapter, temperatur sensorlu Schuko adapter və daşıma çantası var.',
      },
    ],
    kaynak: { url: 'https://juice.world/en/products/jb2-basic-set', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'go-e-charger-gemini-flex-2',
    kategori: 'tasinabilir',
    marka: 'go-e',
    model: 'go-e Charger Gemini flex 2.0',
    gucKw: [11, 22],
    faz: '1/3',
    akim: '6 – 16 A (11 kW) · 6 – 32 A (22 kW)',
    wifi: true,
    lte: true,
    ocpp: '1.6',
    rfid: true,
    olculer: '≈ 155 × 260 × 110 mm',
    agirlik: '≈ 1,63 kg (11 kW) · 1,82 kg (22 kW)',
    notlar: [
      {
        tr: 'Taşınabilir (mobil) wallbox; duvar tutucusunda sabit de kullanılabilir. İki sürüm: 11 kW (30 cm kablo + kırmızı CEE 16 A fiş) ve 22 kW (CEE 32 A fiş); başka prizler için adaptör ayrı. 230 V tek faz / 400 V üç faz, uygulamadan 1 / 3 faz geçişi. Tip 2 soketli (araç için Tip 2 kablo gerekir). Doğru akım algılamalı DC koruma modülü, kablo kilidi, statik yük dengeleme; HTTP API, MQTT, Modbus TCP. Fabrikadan eSIM ile en az 5 yıl mobil bağlantı. Kurulum / bağlantı ülke kurallarına uygun yapılmalı.',
        en: 'Portable (mobile) wallbox; can also be used fixed in the wall bracket. Two versions: 11 kW (30 cm cable + red CEE 16 A plug) and 22 kW (CEE 32 A plug); adapters for other sockets are sold separately. 230 V single-phase / 400 V three-phase, 1 / 3-phase switching via the app. Type 2 socket (a Type 2 cable is needed for the car). DC protection module with direct current detection, cable locking, static load balancing; HTTP API, MQTT, Modbus TCP. Factory eSIM with at least 5 years of cellular connectivity. Installation / connection must follow local rules.',
        az: 'Daşına bilən (mobil) wallbox; divar tutacağında sabit də istifadə oluna bilər. İki versiya: 11 kW (30 sm kabel + qırmızı CEE 16 A fiş) və 22 kW (CEE 32 A fiş); digər rozetkalar üçün adapter ayrıca. 230 V tək faza / 400 V üç faza, tətbiqdən 1 / 3 faza keçidi. Tip 2 rozetkalı (avtomobil üçün Tip 2 kabel lazımdır). Sabit cərəyan aşkarlamalı DC qoruma modulu, kabel kilidi, statik yük balanslaşdırması; HTTP API, MQTT, Modbus TCP. Zavoddan eSIM ilə ən azı 5 il mobil əlaqə. Quraşdırma / qoşulma yerli qaydalara uyğun olmalıdır.',
      },
    ],
    gunes: {
      not: {
        tr: 'Üreticiye göre go-e Charger ve go-e Controller ile güneş fazlasıyla tam otomatik şarj ve dinamik yük yönetimi yapılır; API, OCPP ya da başka bir enerji yönetim sistemiyle de bağlanabilir.',
        en: 'According to the manufacturer, the go-e Charger with the go-e Controller charges fully automatically with PV surplus and adds dynamic load management; it can also be connected via API, OCPP or another energy management system.',
        az: 'İstehsalçıya görə go-e Charger və go-e Controller ilə günəş artığı ilə tam avtomatik şarj və dinamik yük idarəsi edilir; API, OCPP və ya başqa enerji idarəetmə sistemi ilə də qoşula bilər.',
      },
      kaynakUrl: 'https://go-e.com/en/products/go-e-charger-gemini-flex-2-0',
      gerekli: { tur: 'enerjiYoneticisi', ad: 'go-e Controller' },
    },
    kaynak: { url: 'https://go-e.com/en/products/go-e-charger-gemini-flex-2-0', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'juice-adaptor-tip2',
    kategori: 'adaptor',
    marka: 'Juice Technology',
    model: 'JUICE CONNECTOR Tip 2 adaptörü',
    gucKw: [13.8, 22],
    faz: '3',
    notlar: [
      {
        tr: 'JUICE BOOSTER\'ı Mod 3 şarj kablosuna çevirir (genel şarj istasyonlarının Tip 2 prizinde). En yüksek güç: JUICE BOOSTER 3 air ile 13,8 kW (400 V, 20 A), JUICE BOOSTER 2 ile 22 kW (400 V, 32 A). Yalnızca JUICE BOOSTER 3 air ve 2 ile uyumlu.',
        en: 'Turns the JUICE BOOSTER into a Mode 3 charging cable (at the Type 2 socket of public stations). Maximum power: 13.8 kW (400 V, 20 A) with JUICE BOOSTER 3 air, 22 kW (400 V, 32 A) with JUICE BOOSTER 2. Compatible only with JUICE BOOSTER 3 air and 2.',
        az: 'JUICE BOOSTER-i Mod 3 şarj kabelinə çevirir (ictimai stansiyaların Tip 2 rozetkasında). Ən yüksək güc: JUICE BOOSTER 3 air ilə 13,8 kW (400 V, 20 A), JUICE BOOSTER 2 ilə 22 kW (400 V, 32 A). Yalnız JUICE BOOSTER 3 air və 2 ilə uyğundur.',
      },
    ],
    kaynak: { url: 'https://juice.world/en/products/adapter-typ2', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'juice-adaptor-cee16',
    kategori: 'adaptor',
    marka: 'Juice Technology',
    model: 'JUICE CONNECTOR CEE16 / 400 V adaptörü',
    gucKw: [11],
    faz: '3',
    akim: '16 A',
    notlar: [
      {
        tr: 'Kırmızı CEE16 (400 V) sanayi prizinden şarj: 11 kW (16 A, üç faz). JUICE BOOSTER adaptörü tanıyıp gücü kendiliğinden ayarlar. JUICE BOOSTER 3 air ve 2 ile uyumlu.',
        en: 'Charging from a red CEE16 (400 V) industrial socket: 11 kW (16 A, three-phase). The JUICE BOOSTER recognises the adapter and sets the power automatically. Compatible with JUICE BOOSTER 3 air and 2.',
        az: 'Qırmızı CEE16 (400 V) sənaye rozetkasından şarj: 11 kW (16 A, üç faza). JUICE BOOSTER adapteri tanıyıb gücü özü tənzimləyir. JUICE BOOSTER 3 air və 2 ilə uyğundur.',
      },
    ],
    kaynak: { url: 'https://juice.world/en/products/adapter-cee16-rot', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'juice-adaptor-schuko',
    kategori: 'adaptor',
    marka: 'Juice Technology',
    model: 'JUICE CONNECTOR Schuko (AB) adaptörü',
    gucKw: [3],
    faz: '1',
    akim: '13 A',
    notlar: [
      {
        tr: 'Ev prizinden (Schuko, 230 V) şarj: 3,0 kW (13 A, tek faz). Pimlerdeki ısıyı izleyen sıcaklık sensörü var. JUICE BOOSTER 3 air ve 2 ile uyumlu.',
        en: 'Charging from a household socket (Schuko, 230 V): 3.0 kW (13 A, single-phase). A temperature sensor monitors the heat at the pins. Compatible with JUICE BOOSTER 3 air and 2.',
        az: 'Ev rozetkasından (Schuko, 230 V) şarj: 3,0 kW (13 A, tək faza). Sancaqlardakı istiliyi izləyən temperatur sensoru var. JUICE BOOSTER 3 air və 2 ilə uyğundur.',
      },
    ],
    kaynak: { url: 'https://juice.world/en/products/adapter-schuko', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'juice-uzatma-kablosu-5m',
    kategori: 'kablo',
    marka: 'Juice Technology',
    model: 'JUICE BOOSTER uzatma kablosu 5 m',
    gucKw: [11, 22],
    faz: '3',
    kabloM: '5',
    notlar: [
      {
        tr: 'JUICE BOOSTER ile adaptörü arasına takılır; iki sürüm: JUICE BOOSTER 3 air (11 kW, 16 A) ve JUICE BOOSTER 2 (22 kW, 32 A). Üretici notu: standart, güç kaynağı ile kablo içi koruma cihazı (IC-CPD) arasında uzatma kablosuna izin vermiyor; kablo bu açıdan standarda uymuyor, üretici güvenli ve test edilmiş olduğunu belirtiyor.',
        en: 'Plugs in between the JUICE BOOSTER and its adapter; two versions: JUICE BOOSTER 3 air (11 kW, 16 A) and JUICE BOOSTER 2 (22 kW, 32 A). Manufacturer note: the standard does not allow extension cables between the power source and the IC-CPD, so in this respect the cable does not comply with the standard; the manufacturer states it is safe and tested.',
        az: 'JUICE BOOSTER ilə adapteri arasına taxılır; iki versiya: JUICE BOOSTER 3 air (11 kW, 16 A) və JUICE BOOSTER 2 (22 kW, 32 A). İstehsalçı qeydi: standart enerji mənbəyi ilə kabel daxili qoruma cihazı (IC-CPD) arasında uzatma kabelinə icazə vermir; kabel bu baxımdan standarta uyğun deyil, istehsalçı onun təhlükəsiz və sınaqdan keçmiş olduğunu bildirir.',
      },
    ],
    kaynak: { url: 'https://juice.world/en/products/verlangerungskabel-5m', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'wallbox-sarj-kablosu',
    kategori: 'kablo',
    marka: 'Wallbox',
    model: 'Şarj kablosu Tip 2 (5 / 7 m)',
    gucKw: [22],
    faz: '3',
    kabloM: '5 / 7',
    akim: '32 A',
    notlar: [
      {
        tr: 'Tip 2 (üç faz) ya da Tip 1 (tek faz) uçlu seçenekleri var; en fazla 32 A ve 22 kW. Wallbox Copper SB ve diğer markaların soketli üniteleriyle uyumlu. IP sınıfı kaynakta yok.',
        en: 'Available with Type 2 (three-phase) or Type 1 (single-phase) connectors; up to 32 A and 22 kW. Compatible with the Wallbox Copper SB and other brands\' socket chargers. IP rating not given in the source.',
        az: 'Tip 2 (üç faza) və ya Tip 1 (tək faza) uclu variantları var; ən çox 32 A və 22 kW. Wallbox Copper SB və digər markaların soketli cihazları ilə uyğundur. IP sinfi mənbədə yoxdur.',
      },
    ],
    kaynak: { url: 'https://wallbox.com/en_uk/accessories-vehicle-electric', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'easee-sarj-kablosu',
    kategori: 'kablo',
    marka: 'Easee',
    model: 'Easee Charging Cable (Tip 2)',
    gucKw: [7.4, 11, 22],
    faz: '1/3',
    kabloM: '4 / 5 / 7,5',
    akim: '32 A',
    ip: 'IP54',
    notlar: [
      {
        tr: 'Mod 3 kablo, iki ucu Tip 2; 7,4 kW (tek faz), 11 ve 22 kW (üç faz) sürümleri. IP54 (takılıyken IP44). Easee ünitesine kalıcı kilitlenebilir. Tasarım: Phoenix Contact.',
        en: 'Mode 3 cable, Type 2 at both ends; 7.4 kW (single-phase), 11 and 22 kW (three-phase) versions. IP54 (IP44 when connected). Can be permanently locked to the Easee charger. Designed by Phoenix Contact.',
        az: 'Mod 3 kabel, hər iki ucu Tip 2; 7,4 kW (tək faza), 11 və 22 kW (üç faza) versiyaları. IP54 (qoşulu olanda IP44). Easee cihazına daimi kilidlənə bilər. Dizayn: Phoenix Contact.',
      },
    ],
    kaynak: { url: 'https://easee.com/en/products/accessories/charging-cable/', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'zaptec-sarj-kablosu',
    kategori: 'kablo',
    marka: 'Zaptec',
    model: 'Şarj kablosu Tip 2, 32 A, üç faz (5 / 7,5 m)',
    gucKw: [22],
    faz: '3',
    kabloM: '5 / 7,5',
    akim: '32 A',
    ip: 'IP54',
    notlar: [
      {
        tr: 'Tip 2, 32 A üç faz, 22 kW; çalışma sıcaklığı −30 / +50 °C; IEC 62196-2. 5 m ve 7,5 m ayrı ürünler.',
        en: 'Type 2, 32 A three-phase, 22 kW; operating temperature −30 / +50 °C; IEC 62196-2. The 5 m and 7.5 m versions are separate products.',
        az: 'Tip 2, 32 A üç faza, 22 kW; iş temperaturu −30 / +50 °C; IEC 62196-2. 5 m və 7,5 m ayrı məhsullardır.',
      },
    ],
    kaynak: { url: 'https://www.zaptec.com/accessories/charging-cable-5m-type-2-32a-3-fase', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'go-e-kablo-tip2-5m',
    kategori: 'kablo',
    marka: 'go-e',
    model: 'Tip 2 kablo Black Edition (22 kW\'a kadar), 5 m',
    gucKw: [22],
    faz: '1/3',
    kabloM: '5',
    akim: '32 A',
    ip: 'IP55',
    agirlik: '3,29 kg',
    notlar: [
      {
        tr: 'go-e resmi mağazasındaki ürün sayfası (makale no. CH-10-07-7): iki ucu Tip 2, tek ve üç faz şarj, 1,4–22 kW, en çok 32 A üç faz; kesit 5 × 6 mm², gümüş kaplı kontaklar, TPU kılıf; EN 50620:2017, EN 62196-1 / -2, CE. Tip 2 soketli tüm şarj ünitelerine ve Tip 2 girişli araçlara uygun. 2,5 m ve 7,5 m sürümleri ayrı ürünler. Menşei Çin. go-e bir Avusturya üreticisidir; Türkiye\'de satışı doğrulanmadı.',
        en: 'Product page in the official go-e shop (article no. CH-10-07-7): Type 2 at both ends, single- and three-phase charging, 1.4–22 kW, up to 32 A three-phase; cross-section 5 × 6 mm², silver-plated contacts, TPU sheath; EN 50620:2017, EN 62196-1 / -2, CE. Suits all chargers with a Type 2 socket and cars with a Type 2 inlet. The 2.5 m and 7.5 m versions are separate products. Country of origin China. go-e is an Austrian manufacturer; availability in Türkiye not verified.',
        az: 'go-e rəsmi mağazasındakı məhsul səhifəsi (məqalə no. CH-10-07-7): hər iki ucu Tip 2, tək və üç faza şarj, 1,4–22 kW, ən çox 32 A üç faza; en kəsiyi 5 × 6 mm², gümüş örtüklü kontaktlar, TPU örtük; EN 50620:2017, EN 62196-1 / -2, CE. Tip 2 rozetkalı bütün şarj cihazlarına və Tip 2 girişli avtomobillərə uyğundur. 2,5 m və 7,5 m versiyaları ayrı məhsullardır. Mənşəyi Çin. go-e Avstriya istehsalçısıdır; Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    kaynak: { url: 'https://shop.go-e.com/en/ev-charging-cable/type-2-charging-cable-black-5-m/', tur: 'urunSayfasi', erisim: ERISIM6 },
  },
  {
    slug: 'go-e-kablo-tip2-tip1-5m',
    kategori: 'kablo',
    marka: 'go-e',
    model: 'Tip 2 → Tip 1 kablo, 7,4 kW, 5 m',
    gucKw: [7.4],
    faz: '1',
    kabloM: '5',
    akim: '32 A',
    agirlik: '2,30 kg',
    notlar: [
      {
        tr: 'go-e resmi mağazasındaki ürün sayfası (makale no. CH-11-03): ünite tarafı Tip 2, araç tarafı Tip 1 uçlu kablo; Tip 1 girişli elektrikli ve şarj edilebilir hibrit araçları Tip 2 soketli ünitelerde şarj etmek için. Yalnızca tek faz, 1,4–7,4 kW, en çok 32 A; kesit 3 × 6 mm², gümüş kaplı kontaklar, TPU kılıf; EN 50620:2017, EN 62196-1 / -2, CE. IP sınıfı sayfada yok. Menşei Çin.',
        en: 'Product page in the official go-e shop (article no. CH-11-03): cable with Type 2 on the charger side and Type 1 on the car side, for charging electric cars and plug-in hybrids with a Type 1 inlet at chargers with a Type 2 socket. Single-phase only, 1.4–7.4 kW, up to 32 A; cross-section 3 × 6 mm², silver-plated contacts, TPU sheath; EN 50620:2017, EN 62196-1 / -2, CE. IP rating not given on the page. Country of origin China.',
        az: 'go-e rəsmi mağazasındakı məhsul səhifəsi (məqalə no. CH-11-03): cihaz tərəfi Tip 2, avtomobil tərəfi Tip 1 uclu kabel; Tip 1 girişli elektrik və plug-in hibrid avtomobilləri Tip 2 rozetkalı cihazlarda şarj etmək üçün. Yalnız tək faza, 1,4–7,4 kW, ən çox 32 A; en kəsiyi 3 × 6 mm², gümüş örtüklü kontaktlar, TPU örtük; EN 50620:2017, EN 62196-1 / -2, CE. IP sinfi səhifədə yoxdur. Mənşəyi Çin.',
      },
    ],
    kaynak: { url: 'https://shop.go-e.com/en/ev-charging-cable/type-2-to-type%201-charging-cable-7-4-kw-5-m-black/', tur: 'urunSayfasi', erisim: ERISIM6 },
  },
  {
    slug: 'go-e-adaptor-seti-gemini-flex-22',
    kategori: 'adaptor',
    marka: 'go-e',
    model: 'Adaptör seti Gemini flex 22 kW (3 parça)',
    gucKw: [3.7, 11],
    faz: '1/3',
    akim: '16 A',
    ip: 'IP55',
    notlar: [
      {
        tr: 'go-e resmi mağazasındaki ürün sayfası (makale no. CH-04-07): go-e Charger Gemini flex 22 kW ve Gemini flex 2.0 22 kW (32 A CEE kırmızı fişli) taşınabilir ünitelerini başka prizlere bağlayan 3 parçalı set; go-eCharger HOME+ 22 kW ile de uyumlu. Adaptör tanıma, şarj akımını kendiliğinden en çok 16 A\'e düşürür. CEE kırmızı 16 A (üç faz): en çok 11 kW (400 V, 16 A), 0,53 kg. CEE mavi 16 A (kamp prizi, tek faz): en çok 3,7 kW (230 V, 16 A), 0,45 kg. Topraklı ev prizi (tek faz): en çok 3,7 kW (230 V, 16 A), 10 A\'e düşürülünce 2,3 kW, 0,45 kg; üretici bu adaptörle 10 A önerir ve uygulamada ülke ayarının yapılmasını ister. Her adaptör 30 cm, IP55, menşei Avusturya. Üreticiye göre set İsviçre\'de, ev prizi adaptörü Birleşik Krallık\'ta kullanılamaz.',
        en: 'Product page in the official go-e shop (article no. CH-04-07): a 3-piece set that connects the go-e Charger Gemini flex 22 kW and Gemini flex 2.0 22 kW (with a 32 A red CEE plug) portable chargers to other sockets; also compatible with the go-eCharger HOME+ 22 kW. Adapter recognition automatically limits the charging current to 16 A. CEE red 16 A (three-phase): up to 11 kW (400 V, 16 A), 0.53 kg. CEE blue 16 A (camping socket, single-phase): up to 3.7 kW (230 V, 16 A), 0.45 kg. Earthed household socket (single-phase): up to 3.7 kW (230 V, 16 A), 2.3 kW when reduced to 10 A, 0.45 kg; the manufacturer recommends 10 A with this adapter and requires the country setting in the app. Each adapter is 30 cm, IP55, made in Austria. According to the manufacturer the set may not be used in Switzerland, and the household-socket adapter may not be used in the UK.',
        az: 'go-e rəsmi mağazasındakı məhsul səhifəsi (məqalə no. CH-04-07): go-e Charger Gemini flex 22 kW və Gemini flex 2.0 22 kW (32 A qırmızı CEE fişli) daşınan cihazlarını başqa rozetkalara qoşan 3 hissəli dəst; go-eCharger HOME+ 22 kW ilə də uyğundur. Adapter tanıma şarj cərəyanını özü ən çox 16 A-ya endirir. CEE qırmızı 16 A (üç faza): ən çox 11 kW (400 V, 16 A), 0,53 kq. CEE mavi 16 A (kamp rozetkası, tək faza): ən çox 3,7 kW (230 V, 16 A), 0,45 kq. Torpaqlanmış ev rozetkası (tək faza): ən çox 3,7 kW (230 V, 16 A), 10 A-ya endiriləndə 2,3 kW, 0,45 kq; istehsalçı bu adapterlə 10 A tövsiyə edir və tətbiqdə ölkə ayarının edilməsini tələb edir. Hər adapter 30 sm, IP55, mənşəyi Avstriya. İstehsalçıya görə dəst İsveçrədə, ev rozetkası adapteri Böyük Britaniyada istifadə edilə bilməz.',
      },
    ],
    kaynak: { url: 'https://shop.go-e.com/en/adapters/adapter-set-gemini-flex-22-kw/', tur: 'urunSayfasi', erisim: ERISIM7 },
  },
  {
    slug: 'go-e-standfuss-kablo-askili',
    kategori: 'aksesuar',
    marka: 'go-e',
    model: 'Ayaklı stand MB, kablo askılı (antrasit)',
    notlar: [
      {
        tr: 'go-e resmi mağazasındaki ürün sayfası (makale no. CH-20-20-02): duvar olmayan yerlerde go-e Charger Gemini ve Gemini 2.0 duvar ünitelerini dış mekâna kurmak için toz boyalı çelik stand; entegre kablo askısı. Yükseklik yaklaşık 151 cm; 2 mm et kalınlıklı dikdörtgen çelik profil, 10 mm çelik taban plakası, zemine 4 delikle sabitleme; besleme kablosu standın içinden geçirilir, sıçramaya dayanıklı kablo rakoru. Ünite montaj plakası ölçüsü 22 × 34 cm. Menşei Almanya. Şarj ünitesi ve Tip 2 kablo dahil değil; isteğe bağlı çatı ve betona gömme taban plakası ayrı ürünler. Üretici, standın topraklamasının yerinde bir elektrik uzmanınca kontrol edilmesini istiyor.',
        en: 'Product page in the official go-e shop (article no. CH-20-20-02): a powder-coated steel stand for installing go-e Charger Gemini and Gemini 2.0 wall units outdoors where no wall is available; integrated cable holder. Height approx. 151 cm; rectangular steel tube with 2 mm walls, 10 mm steel base plate, floor anchoring via 4 holes; the supply cable runs through the stand, splash-proof cable gland. Mounting plate for the charger 22 × 34 cm. Made in Germany. Charger and Type 2 cable not included; an optional roof and a base plate for casting into concrete are separate products. The manufacturer requires the stand\'s earthing to be checked on site by a qualified electrician.',
        az: 'go-e rəsmi mağazasındakı məhsul səhifəsi (məqalə no. CH-20-20-02): divar olmayan yerlərdə go-e Charger Gemini və Gemini 2.0 divar cihazlarını açıq havada quraşdırmaq üçün toz boyalı polad stend; inteqrasiya olunmuş kabel asqısı. Hündürlük təxminən 151 sm; 2 mm divar qalınlıqlı düzbucaqlı polad profil, 10 mm polad dayaq lövhəsi, yerə 4 deşiklə bərkitmə; qidalanma kabeli stendin içindən keçirilir, sıçramaya davamlı kabel rakoru. Cihaz montaj lövhəsinin ölçüsü 22 × 34 sm. Mənşəyi Almaniya. Şarj cihazı və Tip 2 kabel daxil deyil; istəyə bağlı dam və betona tökülən dayaq lövhəsi ayrı məhsullardır. İstehsalçı stendin torpaqlanmasının yerində elektrik mütəxəssisi tərəfindən yoxlanmasını tələb edir.',
      },
    ],
    kaynak: { url: 'https://shop.go-e.com/en/accessories/pedestal-with-cable-holder-mb-anthracite/', tur: 'urunSayfasi', erisim: ERISIM7 },
  },
  {
    slug: 'go-e-kablo-askisi-standfuss-mb',
    kategori: 'aksesuar',
    marka: 'go-e',
    model: 'Kablo askısı (ayaklı stand MB için)',
    notlar: [
      {
        tr: 'go-e resmi mağazasındaki ürün sayfası (makale no. CH-20-22): go-e ayaklı stand MB (antrasit) üzerine takılan, hava koşullarına dayanıklı şarj kablosu askısı; çelik, antrasit renk, toz boya (yüksek korozyon ve darbe dayanımı). Kutu içeriği: kablo askısı. Menşei Almanya. Stand ve şarj ünitesi dahil değil; kablo askılı stand (MB) ayrıca satılıyor. Ölçü ve ağırlık kaynakta yok.',
        en: 'Product page in the official go-e shop (article no. CH-20-22): a weatherproof charging-cable holder that mounts on the go-e pedestal MB (anthracite); steel, anthracite colour, powder coating (high corrosion and impact resistance). In the box: cable holder. Made in Germany. Pedestal and charger not included; a pedestal MB with the cable holder fitted is sold separately. Dimensions and weight are not given in the source.',
        az: 'go-e rəsmi mağazasındakı məhsul səhifəsi (məqalə no. CH-20-22): go-e ayaqlı stend MB (antrasit) üzərinə taxılan, hava şəraitinə davamlı şarj kabeli asqısı; polad, antrasit rəng, toz boya (yüksək korroziya və zərbə davamlılığı). Qutunun tərkibi: kabel asqısı. Mənşəyi Almaniya. Stend və şarj cihazı daxil deyil; kabel asqılı stend (MB) ayrıca satılır. Ölçü və çəki mənbədə yoxdur.',
      },
    ],
    kaynak: { url: 'https://shop.go-e.com/en/accessories/cable-holder-pedestal-mb-anthracite/', tur: 'urunSayfasi', erisim: ERISIM11 },
  },
  {
    slug: 'go-e-taban-plakasi-standfuss-mb',
    kategori: 'aksesuar',
    marka: 'go-e',
    model: 'Taban plakası (ayaklı stand MB için)',
    olculer: 'Plaka 20 × 15 cm, yükseklik 40 cm',
    notlar: [
      {
        tr: 'go-e resmi mağazasındaki ürün sayfası (makale no. CH-20-21): go-e ayaklı stand MB (antrasit) için betona gömülen taban plakası; beton temele dökülür, plakadaki 4 cıvatayla stand hızlıca sabitlenir. Boş boru (spiral) ile kablo girişi plakanın içinden yapılabilir; böylece elektrikçi şarj ünitesinin bağlantısını önceden hazırlayabilir. 10 mm kalınlıkta çelik plaka, antrasit renk, toz boya (yüksek korozyon ve darbe dayanımı); kablo girişi / boru çapı 5 cm. Kutu içeriği: taban plakası. Stand ve şarj ünitesi dahil değil.',
        en: 'Product page in the official go-e shop (article no. CH-20-21): a base plate for casting into concrete, for the go-e pedestal MB (anthracite); it is poured into a concrete foundation and the 4 bolts in the plate allow quick mounting of the pedestal. Cable entry through the plate is possible via an empty conduit, so an electrician can prepare the charger connection in advance. 10 mm thick steel plate, anthracite colour, powder coating (high corrosion and impact resistance); diameter for cable entry / conduit 5 cm. In the box: base plate. Pedestal and charger not included.',
        az: 'go-e rəsmi mağazasındakı məhsul səhifəsi (məqalə no. CH-20-21): go-e ayaqlı stend MB (antrasit) üçün betona tökülən dayaq lövhəsi; beton bünövrəyə tökülür, lövhədəki 4 boltla stend tez bərkidilir. Boş boru ilə kabel girişi lövhənin içindən edilə bilər; beləliklə elektrik ustası şarj cihazının qoşulmasını əvvəlcədən hazırlaya bilər. 10 mm qalınlıqda polad lövhə, antrasit rəng, toz boya (yüksək korroziya və zərbə davamlılığı); kabel girişi / boru diametri 5 sm. Qutunun tərkibi: dayaq lövhəsi. Stend və şarj cihazı daxil deyil.',
      },
    ],
    kaynak: { url: 'https://shop.go-e.com/en/accessories/base-plate-pedestal-mb/', tur: 'urunSayfasi', erisim: ERISIM13 },
  },
  // 2 Ocak 2027 (2. çalışma): go-e ayaklı stand MB çatısı (odak planı adım 72).
  {
    slug: 'go-e-cati-standfuss-mb',
    kategori: 'aksesuar',
    marka: 'go-e',
    model: 'Çatı (ayaklı stand MB için)',
    olculer: 'Çatı 40 × 25 cm',
    notlar: [
      {
        tr: 'go-e resmi mağazasındaki ürün sayfası (makale no. CH-20-23): go-e ayaklı stand MB (antrasit) üzerine takılan çatı. Malzeme çelik, renk antrasit, toz boya (yüksek korozyon ve darbe dayanımı, hava koşullarına dayanıklı); çatı ölçüsü 40 × 25 cm. Kutu içeriği: çatı ve standa montaj malzemesi. Stand, kablo askısı ve şarj ünitesi dahil değil. Menşe: Almanya.',
        en: 'Product page in the official go-e shop (article no. CH-20-23): a roof that mounts on the go-e pedestal MB (anthracite). Material steel, colour anthracite, powder coating (high corrosion and impact resistance, weather resistant); roof dimensions 40 × 25 cm. In the box: roof and fixing material for mounting it on the pedestal. Pedestal, cable holder and charger not included. Country of origin: Germany.',
        az: 'go-e rəsmi mağazasındakı məhsul səhifəsi (məqalə no. CH-20-23): go-e ayaqlı stend MB (antrasit) üzərinə taxılan dam. Material polad, rəng antrasit, toz boya (yüksək korroziya və zərbə davamlılığı, hava şəraitinə davamlı); dam ölçüsü 40 × 25 sm. Qutunun tərkibi: dam və stendə montaj materialı. Stend, kabel asqısı və şarj cihazı daxil deyil. Mənşə: Almaniya.',
      },
    ],
    kaynak: { url: 'https://shop.go-e.com/en/accessories/roof-top-pedestal-mb-anthracite/', tur: 'urunSayfasi', erisim: ERISIM13 },
  },
  {
    slug: 'go-e-ikiz-standfuss-kablo-askili',
    kategori: 'aksesuar',
    marka: 'go-e',
    model: 'twin pedestal MB',
    notlar: [
      {
        tr: 'go-e resmi mağazasındaki ürün sayfası (makale no. CH-20-20-03): duvar olmayan yerlerde iki go-e Charger Gemini ya da Gemini 2.0 duvar ünitesini tek direğe kurmak için dış mekâna uygun, toz boyalı çelik çift stand; 2 entegre kablo askısı. Yükseklik yaklaşık 151 cm; 2 mm et kalınlıklı dikdörtgen çelik profil, 10 mm çelik taban plakası, zemine 4 gömme delikle sabitleme; ünitelerin duvar montaj plakaları için 2 × 4 bağlantı noktası; besleme kablosu standın içinden geçirilir, sıçramaya dayanıklı kablo rakoru. Montaj plakası ölçüsü 22 × 34 cm. Kutu içeriği: çift stand, kablo askılı 2 duvar braketi, montaj malzemesi, kılavuz. Menşei Almanya. Şarj üniteleri ve Tip 2 kablolar dahil değil; isteğe bağlı çatı ve betona gömme taban plakası ayrı ürünler. Üretici, standın topraklamasının yerinde bir elektrik uzmanınca kontrol edilmesini istiyor.',
        en: 'Product page in the official go-e shop (article no. CH-20-20-03): a weatherproof, powder-coated steel double stand for mounting two go-e Charger Gemini or Gemini 2.0 wall units on a single post where no wall is available; 2 integrated cable holders. Height approx. 151 cm; rectangular steel tube with 2 mm walls, 10 mm steel base plate, floor anchoring via 4 embedded holes; 2 × 4 mounting points for the chargers\' wall mounting plates; the supply cable runs through the stand, splash-proof cable gland. Mounting plate 22 × 34 cm. In the box: double stand, 2 wall brackets with cable holder, fixing material, instructions. Made in Germany. Chargers and Type 2 cables not included; an optional roof and a base plate for casting into concrete are separate products. The manufacturer requires the stand\'s earthing to be checked on site by a qualified electrician.',
        az: 'go-e rəsmi mağazasındakı məhsul səhifəsi (məqalə no. CH-20-20-03): divar olmayan yerlərdə iki go-e Charger Gemini və ya Gemini 2.0 divar cihazını bir dirəyə quraşdırmaq üçün açıq havaya uyğun, toz boyalı polad qoşa stend; 2 inteqrasiya olunmuş kabel asqısı. Hündürlük təxminən 151 sm; 2 mm divar qalınlıqlı düzbucaqlı polad profil, 10 mm polad dayaq lövhəsi, yerə 4 gömmə deşiklə bərkitmə; cihazların divar montaj lövhələri üçün 2 × 4 bərkitmə nöqtəsi; qidalanma kabeli stendin içindən keçirilir, sıçramaya davamlı kabel rakoru. Montaj lövhəsinin ölçüsü 22 × 34 sm. Qutunun tərkibi: qoşa stend, kabel asqılı 2 divar braketi, montaj materialı, təlimat. Mənşəyi Almaniya. Şarj cihazları və Tip 2 kabellər daxil deyil; istəyə bağlı dam və betona tökülən dayaq lövhəsi ayrı məhsullardır. İstehsalçı stendin torpaqlanmasının yerində elektrik mütəxəssisi tərəfindən yoxlanmasını tələb edir.',
      },
    ],
    kaynak: { url: 'https://shop.go-e.com/en/accessories/go-e-twin-pedestal-mb-anthracite-with-cable-holder/', tur: 'urunSayfasi', erisim: ERISIM8 },
  },
  {
    slug: 'go-e-tower-fbs-gemini',
    kategori: 'aksesuar',
    marka: 'go-e',
    model: 'Tower FBS Gemini',
    olculer: '≈ 26,5 × 154,3 × 24,2 cm (G × Y × D)',
    agirlik: '29,1 kg',
    notlar: [
      {
        tr: 'go-e resmi mağazasındaki ürün sayfası (makale no. CH-20-01): go-e Charger Gemini / Gemini 2.0 (11 ya da 22 kW) duvar ünitesini otoparka kurmak için çatılı şarj sütunu; galvanizli, toz boyalı çelik (siyah / gri), kilitli kapı (anahtarlı), 2 mm çelik sac, duvar montaj plakası için 4 bağlantı noktası, bağlantı kablosu sütunun içinden ya da bağlantı kapağından geçirilir (sıçramaya dayanıklı kablo rakoru), zemine 4 gömme delikle sabitlenir. Üreticiye göre çatı ve öne çıkan yan paneller IP65 sınıfındaki üniteyi rüzgâr ve hava koşullarına karşı ayrıca korur. Kutu içeriği: gövde, ekipman rafı, kilit plakası, iç gövde, Gemini kapısı (anahtarlı), ön montajlı bağlantı kapağı, taban gövdesi ve vida takımı. Menşei Almanya. Şarj ünitesi dahil değil; go-eCharger HOMEfix için ayrı kapı var. Üretici, sütunun topraklamasının yerinde bir uzmanca kontrol edilmesini istiyor.',
        en: 'Product page in the official go-e shop (article no. CH-20-01): a charging pole with roof for installing a go-e Charger Gemini / Gemini 2.0 (11 or 22 kW) wall unit in a parking space; galvanised, powder-coated steel (black / grey), lockable door (with key), 2 mm steel plate, 4 mounting points for the wall mounting plate, the connection cable is led through the column or the connection flap (splash-proof cable gland), anchored to the ground through 4 recessed holes. According to the manufacturer, the roof and extended side panels give the IP65 unit extra protection against wind and weather. In the box: housing, equipment rack, locking plate, inner casing, Gemini door (with key), pre-assembled connection flap, base housing and screws. Made in Germany. Charger not included; a separate door is available for the go-eCharger HOMEfix. The manufacturer requires the pole\'s earthing to be checked on site by a qualified specialist.',
        az: 'go-e rəsmi mağazasındakı məhsul səhifəsi (məqalə no. CH-20-01): go-e Charger Gemini / Gemini 2.0 (11 və ya 22 kW) divar cihazını dayanacağa quraşdırmaq üçün damlı şarj sütunu; sinklənmiş, toz boyalı polad (qara / boz), kilidli qapı (açarlı), 2 mm polad təbəqə, divar montaj lövhəsi üçün 4 bərkitmə nöqtəsi, qoşulma kabeli sütunun içindən və ya qoşulma qapağından keçirilir (sıçramaya davamlı kabel rakoru), yerə 4 gömmə deşiklə bərkidilir. İstehsalçıya görə dam və önə çıxan yan panellər IP65 sinifli cihazı külək və hava şəraitindən əlavə qoruyur. Qutunun tərkibi: gövdə, avadanlıq rəfi, kilid lövhəsi, daxili gövdə, Gemini qapısı (açarlı), əvvəlcədən quraşdırılmış qoşulma qapağı, alt gövdə və vint dəsti. Mənşəyi Almaniya. Şarj cihazı daxil deyil; go-eCharger HOMEfix üçün ayrıca qapı var. İstehsalçı sütunun torpaqlanmasının yerində mütəxəssis tərəfindən yoxlanmasını tələb edir.',
      },
    ],
    kaynak: { url: 'https://shop.go-e.com/en/accessories/go-e-tower-fbs-gemini/', tur: 'urunSayfasi', erisim: ERISIM8 },
  },
  {
    slug: 'go-e-tower-fbs-wall-gemini',
    kategori: 'aksesuar',
    marka: 'go-e',
    model: 'Tower FBS Wall Gemini',
    olculer: '≈ 26,5 × 56,3 × 24,2 cm (G × Y × D)',
    agirlik: '13,5 kg',
    notlar: [
      {
        tr: 'go-e resmi mağazasındaki ürün sayfası (makale no. CH-20-03): go-e Charger Gemini / Gemini 2.0 (11 ya da 22 kW) duvar ünitesini duvara monte etmek için çatılı hava koruma kutusu; galvanizli, toz boyalı çelik (siyah / gri), kilitli kapı (anahtarlı), duvar montaj plakası için 4 bağlantı noktası, besleme kablosu alttan bağlantı kapağından sıçramaya dayanıklı kablo rakoruyla içeri alınır. Üreticiye göre çatı ve öne çıkan yan paneller IP65 sınıfındaki üniteyi rüzgâr ve hava koşullarına karşı ayrıca korur. Kutu içeriği: gövde, ekipman rafı, kilit plakası, iç gövde, Gemini kapısı (anahtarlı), ön montajlı bağlantı kapağı ve vida takımı. Menşei Almanya. Şarj ünitesi dahil değil; go-eCharger HOMEfix kapısı ve otoparka kurulum için Tower FBS Base zemin sütunu ayrıca sunuluyor. Üretici, olası topraklamanın yerinde bir uzmanca kontrol edilmesini istiyor.',
        en: 'Product page in the official go-e shop (article no. CH-20-03): a weather protection housing with roof for mounting a go-e Charger Gemini / Gemini 2.0 (11 or 22 kW) wall unit on a wall; galvanised, powder-coated steel (black / grey), lockable door (with key), 4 mounting points for the wall mounting plate, the supply cable is fed in from below through the connection flap with a splash-proof cable gland. According to the manufacturer, the roof and extended side panels give the IP65 unit extra protection against wind and weather. In the box: housing, equipment rack, locking plate, inner casing, Gemini door (with key), pre-assembled connection flap and screws. Made in Germany. Charger not included; a go-eCharger HOMEfix door and the Tower FBS Base floor column for car park installation are offered separately. The manufacturer requires any earthing to be checked on site by a qualified specialist.',
        az: 'go-e rəsmi mağazasındakı məhsul səhifəsi (məqalə no. CH-20-03): go-e Charger Gemini / Gemini 2.0 (11 və ya 22 kW) divar cihazını divara quraşdırmaq üçün damlı hava qoruma qutusu; sinklənmiş, toz boyalı polad (qara / boz), kilidli qapı (açarlı), divar montaj lövhəsi üçün 4 bərkitmə nöqtəsi, qidalanma kabeli aşağıdan qoşulma qapağından sıçramaya davamlı kabel rakoru ilə içəri salınır. İstehsalçıya görə dam və önə çıxan yan panellər IP65 sinifli cihazı külək və hava şəraitindən əlavə qoruyur. Qutunun tərkibi: gövdə, avadanlıq rəfi, kilid lövhəsi, daxili gövdə, Gemini qapısı (açarlı), əvvəlcədən quraşdırılmış qoşulma qapağı və vint dəsti. Mənşəyi Almaniya. Şarj cihazı daxil deyil; go-eCharger HOMEfix qapısı və dayanacağa quraşdırma üçün Tower FBS Base yer sütunu ayrıca təklif olunur. İstehsalçı mümkün torpaqlamanın yerində mütəxəssis tərəfindən yoxlanmasını tələb edir.',
      },
    ],
    kaynak: { url: 'https://shop.go-e.com/en/accessories/go-e-tower-fbs-wall-gemini/', tur: 'urunSayfasi', erisim: ERISIM9 },
  },
  {
    slug: 'go-e-tower-fbs-base',
    kategori: 'aksesuar',
    marka: 'go-e',
    model: 'Tower FBS Base',
    olculer: '≈ 26,5 × 89 × 24,2 cm (G × Y × D)',
    agirlik: '15,7 kg',
    notlar: [
      {
        tr: 'go-e resmi mağazasındaki ürün sayfası (makale no. CH-20-05): go-e Tower FBS Wall Gemini ve Tower FBS Wall HOME koruma kutularını otoparkta zemine kurmak için alt sütun; galvanizli, toz boyalı çelik (siyah / gri), 2 mm çelik sac, bağlantı kablosu zeminden sütunun içinden geçirilir (sıçramaya dayanıklı kablo rakoru), zemine 4 gömme delikle sabitlenebilir. Kutu içeriği: kapılı alt gövde ve vida takımı. Menşei Almanya. Koruma kutusu ve şarj ünitesi dahil değil.',
        en: 'Product page in the official go-e shop (article no. CH-20-05): a base column for installing the go-e Tower FBS Wall Gemini and Tower FBS Wall HOME housings on the ground in a car park; galvanised, powder-coated steel (black / grey), 2 mm steel plate, the connection cable is led up through the column from the ground (splash-proof cable gland), can be anchored to the ground through 4 embedded holes. In the box: base enclosure with door and screws. Made in Germany. Housing and charger not included.',
        az: 'go-e rəsmi mağazasındakı məhsul səhifəsi (məqalə no. CH-20-05): go-e Tower FBS Wall Gemini və Tower FBS Wall HOME qoruma qutularını dayanacaqda yerə quraşdırmaq üçün alt sütun; sinklənmiş, toz boyalı polad (qara / boz), 2 mm polad təbəqə, qoşulma kabeli yerdən sütunun içindən keçirilir (sıçramaya davamlı kabel rakoru), yerə 4 gömmə deşiklə bərkidilə bilər. Qutunun tərkibi: qapılı alt gövdə və vint dəsti. Mənşəyi Almaniya. Qoruma qutusu və şarj cihazı daxil deyil.',
      },
    ],
    kaynak: { url: 'https://shop.go-e.com/en/accessories/go-e-tower-fbs-base/', tur: 'urunSayfasi', erisim: ERISIM9 },
  },
  {
    slug: 'go-e-stand-pro',
    kategori: 'aksesuar',
    marka: 'go-e',
    model: 'Stand PRO & CORE',
    olculer: '≈ 1157 × 176 × 107,5 mm (Y × G × D)',
    agirlik: '≈ 5,39 kg',
    notlar: [
      {
        tr: "go-e resmi mağazasındaki ürün sayfası (makale no. CH-20-30): duvara montajın mümkün olmadığı yerlerde go-e Charger PRO ya da CORE serisinden bir veya iki şarj ünitesini taşıyan, toz boyalı alüminyum ayaklı stand (siyah); iç ve dış mekân. Ünitelerle gelen fiş tutucu standa takılabilir; kablolama standdaki açıklıklardan yapılır. Beton temele, birlikte gelen 4 adet M10×90 dübelle 4 gömme delikten sabitlenir. Menşei Avusturya. Şarj ünitesi, fiş tutucu ve Tip 2 kablo dahil değil. Üretici, standın topraklamasının yerinde bir uzmanca kontrol edilmesini istiyor. Gemini / Gemini 2.0 duvar üniteleri için ayrı \"ayaklı stand MB\" var.",
        en: 'Product page in the official go-e shop (article no. CH-20-30): a powder-coated aluminium stand (black) that holds one or two chargers of the go-e Charger PRO or CORE series where wall mounting is not possible; indoor and outdoor. The plug holder supplied with the chargers can be mounted on the stand; cabling runs through the openings in the stand. It is anchored to a concrete foundation through 4 embedded holes with the supplied 4 × M10×90 bolt anchors. Made in Austria. Charger, plug holder and Type 2 cable not included. The manufacturer requires the stand\'s earthing to be checked on site by a qualified specialist. For Gemini / Gemini 2.0 wall units there is a separate "pedestal MB".',
        az: 'go-e rəsmi mağazasındakı məhsul səhifəsi (məqalə no. CH-20-30): divara montajın mümkün olmadığı yerlərdə go-e Charger PRO və ya CORE seriyasından bir və ya iki şarj cihazını daşıyan, toz boyalı alüminium ayaqlı stend (qara); daxili və açıq məkan. Cihazlarla gələn fiş tutucu stendə taxıla bilər; kabelləmə stenddəki açıqlıqlardan aparılır. Beton bünövrəyə, birlikdə gələn 4 ədəd M10×90 dübellə 4 gömmə deşikdən bərkidilir. Mənşəyi Avstriya. Şarj cihazı, fiş tutucu və Tip 2 kabel daxil deyil. İstehsalçı stendin torpaqlanmasının yerində mütəxəssis tərəfindən yoxlanmasını tələb edir. Gemini / Gemini 2.0 divar cihazları üçün ayrıca "ayaqlı stend MB" var.',
      },
    ],
    kaynak: { url: 'https://shop.go-e.com/en/accessories/go-e-stand-pro/', tur: 'urunSayfasi', erisim: ERISIM7 },
  },
  {
    slug: 'wallbox-pedestal',
    kategori: 'aksesuar',
    marka: 'Wallbox',
    model: 'Pedestal (ayaklı stand)',
    notlar: [
      {
        tr: 'Duvara montaj yerine ya da dış mekânda ünite için ayaklı stand; ev ve işyeri sürümleri (işyerinde tekli / çiftli). İsteğe bağlı yağmur kapağı. Ölçü ve malzeme kaynakta yok.',
        en: 'A floor stand instead of a wall mount or for an outdoor charger; home and business versions (single / dual for business). Optional rain cover. Dimensions and material are not given in the source.',
        az: 'Divara montaj əvəzinə və ya açıq havada cihaz üçün ayaqlı stend; ev və iş yeri versiyaları (iş yerində tək / qoşa). İstəyə bağlı yağış örtüyü. Ölçü və material mənbədə yoxdur.',
      },
    ],
    kaynak: { url: 'https://wallbox.com/en_uk/accessories-vehicle-electric', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'easee-base',
    kategori: 'aksesuar',
    marka: 'Easee',
    model: 'Easee Base (stand)',
    olculer: '1170 × 160 × 80 mm (Y × G × D)',
    notlar: [
      {
        tr: 'Alüminyum ve paslanmaz çelik, toz boyalı ayaklı stand; tek, çift ya da dört ünite (1 / 2 / 4 yönlü). "Power Rail" ile birden fazla stand seri bağlanabilir; kablo askıları entegre.',
        en: 'Powder-coated aluminium and stainless-steel post for one, two or four chargers (1 / 2 / 4-way). Several posts can be connected in series via the "Power Rail"; integrated cable hooks.',
        az: 'Alüminium və paslanmayan poladdan, toz boyalı ayaqlı stend; bir, iki və ya dörd cihaz (1 / 2 / 4 istiqamətli). "Power Rail" ilə bir neçə stend ardıcıl qoşula bilər; kabel asqıları inteqrasiya olunub.',
      },
    ],
    kaynak: { url: 'https://easee.com/en/products/accessories/base/', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'juice-charger-me-3-stand',
    kategori: 'aksesuar',
    marka: 'Juice Technology',
    model: 'JUICE CHARGER me 3 standı',
    notlar: [
      {
        tr: 'Bir ya da iki JUICE CHARGER me 3 için iki parçalı stand, yaklaşık 1,5 m; her yanda kablo askısı ve fiş yuvası. Duvar montaj kiti ve yaylı kablo düzenleyici ayrı seçenekler.',
        en: 'Two-part stand for one or two JUICE CHARGER me 3 units, about 1.5 m high; a cable holder and plug holder on each side. A wall-mounting kit and spring-loaded cable management are separate options.',
        az: 'Bir və ya iki JUICE CHARGER me 3 üçün iki hissəli stend, təxminən 1,5 m; hər tərəfdə kabel asqısı və fiş yuvası. Divar montaj dəsti və yaylı kabel tənzimləyicisi ayrıca seçimlərdir.',
      },
    ],
    kaynak: { url: 'https://juice.world/en/products/juice-charger-me-3-standfuss', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'wallbox-kablo-askisi',
    kategori: 'aksesuar',
    marka: 'Wallbox',
    model: 'Kablo askısı (Cable Holder)',
    notlar: [
      {
        tr: 'Tüm Wallbox ünitelerine uygun; plastik ya da alüminyum, siyah ya da beyaz; Tip 1 ve Tip 2 fişler için.',
        en: 'Fits all Wallbox chargers; plastic or aluminium, black or white; for Type 1 and Type 2 connectors.',
        az: 'Bütün Wallbox cihazlarına uyğundur; plastik və ya alüminium, qara və ya ağ; Tip 1 və Tip 2 fişlər üçün.',
      },
    ],
    kaynak: { url: 'https://wallbox.com/en_uk/accessories-vehicle-electric', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'easee-u-hook',
    kategori: 'aksesuar',
    marka: 'Easee',
    model: 'Easee U-Hook (kablo askısı)',
    olculer: '50 × 70 × 46 mm (G × Y × D)',
    notlar: [
      {
        tr: 'SS304 paslanmaz çelik, toz boyalı (beyaz / siyah / kırmızı); "Mirror" sürümü el ile parlatılmış SS316 aside dayanıklı çelik. Vidalarla duvara takılır.',
        en: 'SS304 stainless steel, powder-coated (white / black / red); the "Mirror" edition is hand-polished SS316 acid-resistant steel. Screws to the wall.',
        az: 'SS304 paslanmayan polad, toz boyalı (ağ / qara / qırmızı); "Mirror" versiyası əllə cilalanmış SS316 turşuya davamlı polad. Vintlərlə divara bərkidilir.',
      },
    ],
    kaynak: { url: 'https://easee.com/en/products/accessories/u-hook/', tur: 'urunSayfasi', erisim: ERISIM4 },
  },
  {
    slug: 'zaptec-chill-kablo-askisi',
    kategori: 'aksesuar',
    marka: 'Zaptec',
    model: 'Zaptec Chill (kablo askısı)',
    garanti: { tr: '5 yıl', en: '5 years', az: '5 il' },
    notlar: [
      {
        tr: 'Ağır şarj kabloları için sağlam kablo askısı; ev duvarında ya da garajda kullanılır. Ölçü ve malzeme kaynakta yok.',
        en: 'A sturdy cable holder for heavy charging cables, for a house wall or garage. Dimensions and material are not given in the source.',
        az: 'Ağır şarj kabelləri üçün möhkəm kabel asqısı; ev divarında və ya qarajda istifadə olunur. Ölçü və material mənbədə yoxdur.',
      },
    ],
    kaynak: { url: 'https://www.zaptec.com/accessories/zaptec-chill-cableholder', tur: 'urunSayfasi', erisim: ERISIM4 },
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
    ip: 'IP54',
    ik: 'IK10',
    dc6ma: true,
    wifi: true,
    ethernet: true,
    ocpp: '1.6J',
    rfid: true,
    olculer: '325 × 195 × 105 mm',
    agirlik: '4,1 / 5,4 kg',
    notlar: [
      {
        tr: "Fronius veri sayfası (\"SE_DS_WattpilotFlex_EN\", 2 Aralık 2026): 11 kW ve 22 kW sürümleri (tek fazda 3,68 / 7,36 kW), 1 ve 3 faz arasında otomatik geçiş, ayarlanabilir akım 6–16 A / 6–32 A. Tip 2 fişli 6 m sabit kablo. Kaçak akım algılama cihazda: 20 mA AC, 6 mA DC (ayrıca üstte bir kaçak akım ve bir otomatik sigorta gerekir). Koruma sınıfı IP54, darbe dayanımı IK10; iç ve dış mekân. Arayüzler LAN, Wi-Fi, RFID, ISO 15118; OCPP 1.6 J; dinamik yük dengeleme dahil (internet bağlantısı gerekir). \"Home\" sürümünde kalibre (MID / Eichrecht) sayaç yok (\"Pro\" sürümünde var). Ağırlık kabloyla 4,1 / 5,4 kg. Koruma sınıfı daha önce ürün sayfasında IP66 görülmüştü; tarihli veri sayfası ve yardım merkezi IP54 dediği için IP54 yazıldı. Garanti veri sayfasında yok. Türkiye'de satışı doğrulanmadı.",
        en: 'Fronius datasheet ("SE_DS_WattpilotFlex_EN", 2 December 2026): 11 kW and 22 kW versions (3.68 / 7.36 kW single-phase), automatic switching between 1 and 3 phases, configurable current 6–16 A / 6–32 A. 6 m tethered cable with Type 2 plug. Residual current detection in the device: 20 mA AC, 6 mA DC (an upstream RCD and circuit breaker are still required). Protection class IP54, impact resistance IK10; indoor and outdoor. Interfaces LAN, Wi-Fi, RFID, ISO 15118; OCPP 1.6 J; dynamic load balancing integrated (needs an internet connection). The "Home" version has no calibrated (MID / Eichrecht) meter (the "Pro" version does). Weight including cable 4.1 / 5.4 kg. The product page had earlier shown IP66; the dated datasheet and the help center both say IP54, so IP54 is used. Warranty is not stated in the datasheet. Availability in Türkiye not verified.',
        az: 'Fronius məlumat vərəqi ("SE_DS_WattpilotFlex_EN", 2 dekabr 2026): 11 kW və 22 kW versiyaları (tək fazada 3,68 / 7,36 kW), 1 və 3 faza arasında avtomatik keçid, tənzimlənən cərəyan 6–16 A / 6–32 A. Tip 2 fişli 6 m sabit kabel. Sızma cərəyanı aşkarlama cihazdadır: 20 mA AC, 6 mA DC (yuxarıda əlavə sızma cərəyanı açarı və avtomat açar lazımdır). Qoruma sinfi IP54, zərbəyə davamlılıq IK10; daxili və açıq məkan. İnterfeyslər LAN, Wi-Fi, RFID, ISO 15118; OCPP 1.6 J; dinamik yük balanslaşdırma daxildir (internet bağlantısı lazımdır). "Home" versiyasında kalibrlənmiş (MID / Eichrecht) sayğac yoxdur ("Pro" versiyasında var). Kabel ilə çəki 4,1 / 5,4 kq. Qoruma sinfi əvvəllər məhsul səhifəsində IP66 görünmüşdü; tarixli məlumat vərəqi və yardım mərkəzi IP54 dediyi üçün IP54 yazıldı. Zəmanət məlumat vərəqində yoxdur. Türkiyədə satışı təsdiqlənməyib.',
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
      url: 'https://www.fronius.com/~/downloads/Solar%20Energy/Datasheets/SE_DS_Fronius_Wattpilot_Flex_EN.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM7,
    },
  },
  {
    slug: 'fronius-wattpilot-flex-pro',
    kategori: 'wallbox',
    marka: 'Fronius',
    model: 'Wattpilot Flex Pro 11 C6E / 22 C6E',
    gucKw: [11, 22],
    faz: '1/3',
    baglanti: 'kablolu',
    kabloM: '6',
    akim: '6–16 A / 6–32 A',
    ip: 'IP54',
    ik: 'IK10',
    dc6ma: true,
    wifi: true,
    ethernet: true,
    ocpp: '1.6J',
    rfid: true,
    yukYonetimi: 'dahil',
    olculer: '325 × 195 × 105 mm',
    agirlik: '4,1 / 5,4 kg',
    notlar: [
      {
        tr: "Fronius veri sayfası (\"SE_DS_Fronius_Wattpilot_Flex_EN\", EN V06, 2 Aralık 2026), \"Wattpilot Flex Pro\" sayfası: 11 kW ve 22 kW sürümleri (tek fazda 3,68 / 7,36 kW), 1 ve 3 faz arasında otomatik geçiş, ayarlanabilir akım 6–16 A / 6–32 A. Tip 2 fişli 6 m sabit kablo. Home sürümünden farkı: MID onaylı enerji sayacı (doğruluk sınıfı B) ve Alman ölçü ve kalibrasyon mevzuatına (Mess- und Eichrecht) uygunluk — üretici bunu şirket araçlarının şarj edilen kWh'sinin işverene faturalanması için öneriyor; renk antrasit. Kaçak akım algılama cihazda: 20 mA AC, 6 mA DC (ayrıca üstte bir kaçak akım ve bir otomatik sigorta gerekir). IP54, IK10; iç ve dış mekân. Arayüzler LAN, Wi-Fi, 2 dijital giriş, RFID, ISO 15118; OCPP 1.6 J; dinamik yük dengeleme dahil (internet bağlantısı gerekir). Ağırlık kabloyla 4,1 / 5,4 kg. Garanti veri sayfasında yok. Türkiye'de satışı doğrulanmadı.",
        en: 'Fronius datasheet ("SE_DS_Fronius_Wattpilot_Flex_EN", EN V06, 2 December 2026), "Wattpilot Flex Pro" page: 11 kW and 22 kW versions (3.68 / 7.36 kW single-phase), automatic switching between 1 and 3 phases, configurable current 6–16 A / 6–32 A. 6 m tethered cable with Type 2 plug. Difference from the Home version: MID-approved energy meter (accuracy class B) and conformity with German calibration law (Mess- und Eichrecht) — the manufacturer recommends it for company cars so the charged kWh can be billed to the employer; colour anthracite. Residual current detection in the device: 20 mA AC, 6 mA DC (an upstream RCD and circuit breaker are still required). IP54, IK10; indoor and outdoor. Interfaces LAN, Wi-Fi, 2 digital inputs, RFID, ISO 15118; OCPP 1.6 J; dynamic load balancing integrated (needs an internet connection). Weight including cable 4.1 / 5.4 kg. Warranty is not stated in the datasheet. Availability in Türkiye not verified.',
        az: 'Fronius məlumat vərəqi ("SE_DS_Fronius_Wattpilot_Flex_EN", EN V06, 2 dekabr 2026), "Wattpilot Flex Pro" səhifəsi: 11 kW və 22 kW versiyaları (tək fazada 3,68 / 7,36 kW), 1 və 3 faza arasında avtomatik keçid, tənzimlənən cərəyan 6–16 A / 6–32 A. Tip 2 fişli 6 m sabit kabel. Home versiyasından fərqi: MID təsdiqli enerji sayğacı (dəqiqlik sinfi B) və Almaniyanın ölçmə və kalibrləmə qanunvericiliyinə (Mess- und Eichrecht) uyğunluq — istehsalçı bunu şirkət avtomobilləri üçün, şarj edilən kWh-ın işəgötürənə hesablanması məqsədilə tövsiyə edir; rəng antrasit. Sızma cərəyanı aşkarlama cihazdadır: 20 mA AC, 6 mA DC (yuxarıda əlavə sızma cərəyanı açarı və avtomat açar lazımdır). IP54, IK10; daxili və açıq məkan. İnterfeyslər LAN, Wi-Fi, 2 rəqəmsal giriş, RFID, ISO 15118; OCPP 1.6 J; dinamik yük balanslaşdırma daxildir (internet bağlantısı lazımdır). Kabel ilə çəki 4,1 / 5,4 kq. Zəmanət məlumat vərəqində yoxdur. Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    gunes: {
      not: {
        tr: 'Veri sayfası: güneş fazlasıyla dinamik şarj 1,38 kW\'tan 11 / 22 kW\'a kadar (230 V / 400 V), otomatik 1 / 3 faz geçişi. Güneş fazlasıyla şarj için ek bileşenler gerekir (ayrıntı kullanım kılavuzunda); hangi inverter / sayaç olduğu veri sayfasında yok, kurulumda doğrulanmalı.',
        en: 'Datasheet: dynamic PV surplus charging from 1.38 kW up to 11 / 22 kW (at 230 V / 400 V), automatic 1-/3-phase switching. Additional components are required for PV-optimised charging (details in the operating instructions); the datasheet does not name the inverter / meter, so verify at installation.',
        az: 'Məlumat vərəqi: günəş artığı ilə dinamik şarj 1,38 kW-dan 11 / 22 kW-a qədər (230 V / 400 V), avtomatik 1 / 3 faza keçidi. Günəş artığı ilə şarj üçün əlavə komponentlər lazımdır (təfərrüat istifadə təlimatında); hansı inverter / sayğac olduğu məlumat vərəqində yoxdur, quraşdırmada yoxlanmalıdır.',
      },
      kaynakUrl: 'https://www.fronius.com/~/downloads/Solar%20Energy/Datasheets/SE_DS_Fronius_Wattpilot_Flex_EN.pdf',
      gerekli: { tur: 'belirsiz' },
      fazGecisi: true,
    },
    kaynak: {
      url: 'https://www.fronius.com/~/downloads/Solar%20Energy/Datasheets/SE_DS_Fronius_Wattpilot_Flex_EN.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM7,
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
    slug: 'growatt-thor-ew1',
    kategori: 'wallbox',
    marka: 'Growatt',
    model: 'THOR 07 / 11 / 22AS-P-EW1',
    gucKw: [7, 11, 22],
    faz: '1/3',
    baglanti: 'kablolu',
    kabloM: '5',
    ip: 'IP65',
    dc6ma: true,
    wifi: true,
    ethernet: true,
    lte: 'opsiyonel',
    ocpp: '1.6',
    rfid: true,
    yukYonetimi: 'dahil',
    olculer: '220 × 405 × 95 mm',
    agirlik: '4,35 kg (7 kW) · 5,63 kg (11 / 22 kW)',
    akim: '32 A (7 kW, 230 V) · 16 A (11 kW, 400 V) · 32 A (22 kW, 400 V)',
    garanti: { tr: '3 yıl', en: '3 years', az: '3 il' },
    notlar: [
      {
        tr: 'Veri sayfası Ekim 2026 (THOR_07-22AS-P-EW1_Datasheet_EN_202610). Üç sürüm: 7 kW tek faz (230 V), 11 ve 22 kW üç faz (400 V). IEC 62196-2 Tip 2, 5 m kablolu. AC 30 mA + DC 6 mA kaçak akım koruması, acil durdurma butonu, segment LCD. Şarj başlatma: uygulama, Plug & Charge, RFID. Çalışma modları: hızlı, güneş bağlantılı (PV Linkage), düşük tarife, yük dengeleme. Duvar tutucusu dahil, zemin direği opsiyonel. Konut kullanımı için. Growatt bir Çin (Shenzhen) üreticisidir; Türkiye\'de satışı doğrulanmadı.',
        en: 'Datasheet October 2026 (THOR_07-22AS-P-EW1_Datasheet_EN_202610). Three versions: 7 kW single-phase (230 V), 11 and 22 kW three-phase (400 V). IEC 62196-2 Type 2, 5 m tethered cable. AC 30 mA + DC 6 mA residual current protection, emergency stop button, segment LCD. Charge activation: app, Plug & Charge, RFID. Work modes: fast, PV Linkage, off-peak, load balancing. Wall bracket included, ground-mounting pole optional. For private use. Growatt is a Chinese (Shenzhen) manufacturer; availability in Türkiye not verified.',
        az: 'Məlumat vərəqi oktyabr 2026 (THOR_07-22AS-P-EW1_Datasheet_EN_202610). Üç versiya: 7 kW bir faza (230 V), 11 və 22 kW üç faza (400 V). IEC 62196-2 Tip 2, 5 m kabelli. AC 30 mA + DC 6 mA sızma cərəyanı qoruması, təcili dayandırma düyməsi, seqment LCD. Şarjın başladılması: tətbiq, Plug & Charge, RFID. İş rejimləri: sürətli, günəşlə əlaqəli (PV Linkage), aşağı tarif, yük balansı. Divar tutacağı daxil, yer dirəyi opsional. Şəxsi istifadə üçün. Growatt Çin (Şençjen) istehsalçısıdır; Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    gunes: {
      not: {
        tr: 'Üreticiye göre güneş fazlasıyla %100 şarj (PV Linkage modu) ve Growatt güneş / depolama sistemiyle kolay entegrasyon; GroHome Manager ile ek sayaç olmadan RF bağlantısı. Hangi inverter / sayacın gerektiği ürün sayfasında ayrıca yazmıyor; kurulumda kontrol edilmeli.',
        en: 'According to the manufacturer, 100% solar surplus charging (PV Linkage mode) and easy integration into a Growatt solar / storage system; native RF linkage with GroHome Manager, no extra meter. The product page does not state which inverter / meter is required; check during installation.',
        az: 'İstehsalçıya görə günəş artığı ilə 100% şarj (PV Linkage rejimi) və Growatt günəş / saxlama sistemi ilə asan inteqrasiya; GroHome Manager ilə əlavə sayğac olmadan RF əlaqəsi. Hansı inverter / sayğacın lazım olduğu məhsul səhifəsində ayrıca yazılmayıb; quraşdırmada yoxlanmalıdır.',
      },
      kaynakUrl: 'https://en.growatt.com/products/thor-07-11-22as-p-ew1',
      gerekli: { tur: 'belirsiz' },
    },
    kaynak: { url: 'https://en.growatt.com/upload/file/THOR_07-22AS-P-EW1_Datasheet_EN_202610.pdf', tur: 'veriSayfasi', erisim: ERISIM5 },
  },
  // 25 Aralık 2026: THOR'un soketli sürümü (odak planı adım 80).
  {
    slug: 'growatt-thor-s-ew1',
    kategori: 'wallbox',
    marka: 'Growatt',
    model: 'THOR 07 / 11 / 22AS-S-EW1 (soketli)',
    gucKw: [7, 11, 22],
    faz: '1/3',
    baglanti: 'soketli',
    ip: 'IP65',
    dc6ma: true,
    wifi: true,
    ethernet: true,
    lte: 'opsiyonel',
    ocpp: '1.6',
    rfid: true,
    yukYonetimi: 'dahil',
    olculer: '220 × 405 × 95 mm',
    agirlik: '2,55 kg (7 kW) · 2,57 kg (11 / 22 kW)',
    akim: '32 A (7 kW, 230 V) · 16 A (11 kW, 400 V) · 32 A (22 kW, 400 V)',
    garanti: { tr: '3 yıl', en: '3 years', az: '3 il' },
    notlar: [
      {
        tr: 'Veri sayfası Ekim 2026 (THOR_07-22AS-S-EW1_Datasheet_EN_202610). Kablolu THOR EW1\'in soketli sürümü: IEC 62196-2 Tip 2 priz (kablo ayrı), ürün sayfasına göre dahili kapaklı (shutter) koruma. Üç sürüm: 7 kW tek faz (230 V), 11 ve 22 kW üç faz (400 V). AC 30 mA + DC 6 mA kaçak akım koruması (ürün sayfası: Tip A RCD), acil durdurma butonu, segment LCD. Şarj başlatma: uygulama, Plug & Charge, RFID. Çalışma modları: hızlı, güneş bağlantılı (PV Linkage), düşük tarife, yük dengeleme. Duvar tutucusu dahil, zemin direği opsiyonel. Konut kullanımı için. Growatt bir Çin (Shenzhen) üreticisidir; Türkiye\'de satışı doğrulanmadı.',
        en: 'Datasheet October 2026 (THOR_07-22AS-S-EW1_Datasheet_EN_202610). Socket version of the tethered THOR EW1: IEC 62196-2 Type 2 socket (cable sold separately), with a built-in shutter according to the product page. Three versions: 7 kW single-phase (230 V), 11 and 22 kW three-phase (400 V). AC 30 mA + DC 6 mA residual current protection (product page: Type A RCD), emergency stop button, segment LCD. Charge activation: app, Plug & Charge, RFID. Work modes: fast, PV Linkage, off-peak, load balancing. Wall bracket included, ground-mounting pole optional. For private use. Growatt is a Chinese (Shenzhen) manufacturer; availability in Türkiye not verified.',
        az: 'Məlumat vərəqi oktyabr 2026 (THOR_07-22AS-S-EW1_Datasheet_EN_202610). Kabelli THOR EW1-in rozetkalı versiyası: IEC 62196-2 Tip 2 rozetka (kabel ayrıca), məhsul səhifəsinə görə daxili qapaqlı (shutter) qoruma. Üç versiya: 7 kW bir faza (230 V), 11 və 22 kW üç faza (400 V). AC 30 mA + DC 6 mA sızma cərəyanı qoruması (məhsul səhifəsi: Tip A RCD), təcili dayandırma düyməsi, seqment LCD. Şarjın başladılması: tətbiq, Plug & Charge, RFID. İş rejimləri: sürətli, günəşlə əlaqəli (PV Linkage), aşağı tarif, yük balansı. Divar tutacağı daxil, yer dirəyi opsional. Şəxsi istifadə üçün. Growatt Çin (Şençjen) istehsalçısıdır; Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    gunes: {
      not: {
        tr: 'Üreticiye göre güneş fazlasıyla %100 şarj (PV Linkage modu) ve Growatt güneş / depolama sistemiyle kolay entegrasyon; GroHome Manager ile ek sayaç olmadan RF bağlantısı. Hangi inverter / sayacın gerektiği ürün sayfasında ayrıca yazmıyor; kurulumda kontrol edilmeli.',
        en: 'According to the manufacturer, 100% solar surplus charging (PV Linkage mode) and easy integration into a Growatt solar / storage system; native RF linkage with GroHome Manager, no extra meter. The product page does not state which inverter / meter is required; check during installation.',
        az: 'İstehsalçıya görə günəş artığı ilə 100% şarj (PV Linkage rejimi) və Growatt günəş / saxlama sistemi ilə asan inteqrasiya; GroHome Manager ilə əlavə sayğac olmadan RF əlaqəsi. Hansı inverter / sayğacın lazım olduğu məhsul səhifəsində ayrıca yazılmayıb; quraşdırmada yoxlanmalıdır.',
      },
      kaynakUrl: 'https://en.growatt.com/products/thor-07-11-22as-s-ew1',
      gerekli: { tur: 'belirsiz' },
    },
    kaynak: { url: 'https://en.growatt.com/upload/file/THOR_07-22AS-S-EW1_Datasheet_EN_202610.pdf', tur: 'veriSayfasi', erisim: ERISIM6 },
  },
  {
    slug: 'sungrow-ac22e-01',
    kategori: 'wallbox',
    marka: 'Sungrow',
    model: 'AC22E-01',
    gucKw: [7.4, 11, 22],
    faz: '1/3',
    baglanti: 'kablolu',
    kabloM: '5 / 7',
    ip: 'IP65',
    ik: 'IK10',
    dc6ma: true,
    wifi: true,
    ethernet: true,
    ocpp: '1.6J',
    rfid: true,
    yukYonetimi: 'opsiyonel',
    olculer: '214 × 346 × 125 mm',
    agirlik: '< 6,65 kg',
    akim: '32 A / 16 A (ayarlanabilir)',
    notlar: [
      {
        tr: 'Veri sayfası sürüm 7 (© 2025). Üç fazda 22 kW ya da 11 kW (ayarlanabilir), tek fazda 7,4 kW; otomatik faz geçişi. Tip 2 fişli kablo 5 m, 7 m isteğe bağlı. Haberleşme: WLAN / Ethernet / 4G ve RS485 (veri sayfası hangisinin standart olduğunu ayrıca yazmıyor). MID onaylı sayaç isteğe bağlı. Yük yönetimi / dengeleme için ayrıca Sungrow Smart Energy Meter gerekir. Duvara montaj standart, direk isteğe bağlı. Ürün sayfasında soketli ve kapaklı (Fransa standardı) sürümlerden de söz ediliyor. Garanti veri sayfasında yok. Sungrow bir Çin (Hefei) üreticisidir; Türkiye\'de satışı doğrulanmadı.',
        en: 'Datasheet version 7 (© 2025). 22 kW or 11 kW three-phase (configurable), 7.4 kW single-phase; automatic phase switching. Tethered Type 2 cable 5 m, 7 m optional. Communication: WLAN / Ethernet / 4G and RS485 (the datasheet does not say which are standard). MID-certified meter optional. Load management / balancing needs an additional Sungrow Smart Energy Meter. Wall mounting by default, stand column optional. The product page also mentions socket and shutter (French standard) versions. No warranty on the datasheet. Sungrow is a Chinese (Hefei) manufacturer; availability in Türkiye not verified.',
        az: 'Məlumat vərəqi versiya 7 (© 2025). Üç fazada 22 kW və ya 11 kW (tənzimlənir), bir fazada 7,4 kW; avtomatik faza keçidi. Tip 2 fişli kabel 5 m, 7 m opsional. Rabitə: WLAN / Ethernet / 4G və RS485 (məlumat vərəqi hansının standart olduğunu ayrıca yazmır). MID təsdiqli sayğac opsional. Yük idarəetməsi / balansı üçün əlavə Sungrow Smart Energy Meter lazımdır. Divara montaj standart, dirək opsional. Məhsul səhifəsində rozetkalı və qapaqlı (Fransa standartı) versiyalardan da bəhs olunur. Zəmanət məlumat vərəqində yoxdur. Sungrow Çin (Hefey) istehsalçısıdır; Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    gunes: {
      not: {
        tr: 'Veri sayfasına göre Sungrow hibrit çözümüyle birlikte güneş enerjisinden en yüksek yararlanma; uyumlu hibrit inverterler SHRT / SHRS / SHT. Farklı şarj modları yalnızca SHRT hibrit invertere doğrudan bağlıyken; SHT ve diğer Sungrow inverterlerinde Sungrow iHomeManager kurulmalı.',
        en: 'Per the datasheet, maximum solar energy usage together with the Sungrow hybrid solution; compatible hybrid inverters SHRT / SHRS / SHT. The different charging modes are only available with a direct connection to an SHRT hybrid inverter; with SHT and other Sungrow inverters, the Sungrow iHomeManager must be installed.',
        az: 'Məlumat vərəqinə görə Sungrow hibrid həlli ilə birlikdə günəş enerjisindən maksimum istifadə; uyğun hibrid inverterlər SHRT / SHRS / SHT. Müxtəlif şarj rejimləri yalnız SHRT hibrid invertera birbaşa qoşulduqda; SHT və digər Sungrow inverterlərində Sungrow iHomeManager quraşdırılmalıdır.',
      },
      kaynakUrl: 'https://info-support.sungrowpower.com/datasheet-materials/2105e8e5-a1b3-4114-a8b5-854bb4307d1b.pdf',
      gerekli: { tur: 'inverter', ad: 'Sungrow SHRT / SHRS / SHT hibrit inverter (SHT ve diğerlerinde iHomeManager)' },
      fazGecisi: true,
    },
    kaynak: {
      url: 'https://info-support.sungrowpower.com/datasheet-materials/2105e8e5-a1b3-4114-a8b5-854bb4307d1b.pdf',
      tur: 'veriSayfasi',
      erisim: ERISIM5,
    },
  },
  // 29 Aralık 2026: Sigenergy EV AC Charger 2 (odak planı adım 72, farklı marka).
  {
    slug: 'sigen-ev-ac-charger-2',
    kategori: 'wallbox',
    marka: 'Sigenergy',
    model: 'Sigen EV AC Charger 2',
    gucKw: [7, 11, 22],
    faz: '1/3',
    baglanti: 'ikisi',
    kabloM: '5 / 7,5',
    ip: 'IP65',
    yukYonetimi: 'opsiyonel',
    agirlik: '4 kg (kapaklı Tip 2 soket) · 6,2 kg (5 m kablolu) · 7,4 kg (7,5 m kablolu)',
    notlar: [
      {
        tr: 'Sigenergy ürün sayfası ve teknik özellikler sekmesi: nominal şarj gücü 7 / 11 / 22 kW; 7 kW 220–240 V tek faz (1W+N+PE), 11 / 22 kW 220–240 V / 380–415 V üç faz (3W+N+PE). Araç bağlantısı Tip 2 kablolu ya da kapaklı Tip 2 soket; kablo 5 ya da 7,5 m. Doğal soğutma, IP65. Dinamik yük yönetimi Sigen Power Sensor ile. Üretici ünitenin V2X\'e (V2H / V2G) hazır olduğunu yazıyor; V2X araç uyumuna, sistem yapılandırmasına ve yerel düzenlemelere bağlı. Teknik özellikler sayfasında IK sınıfı, DC kaçak akım koruması, bağlantı türleri (Wi-Fi / Ethernet / LTE), OCPP, ölçüler ve garanti yazmıyor (veri sayfası indirme merkezinde, açılmadı). Türkiye\'de satışı doğrulanmadı.',
        en: 'Sigenergy product page and specifications tab: nominal charging power 7 / 11 / 22 kW; 7 kW at 220–240 V single-phase (1W+N+PE), 11 / 22 kW at 220–240 V / 380–415 V three-phase (3W+N+PE). Vehicle connection: tethered Type 2 connector or Type 2 socket with shutter; cable 5 or 7.5 m. Natural convection cooling, IP65. Dynamic load management with the Sigen Power Sensor. The manufacturer states the unit is V2X ready (V2H / V2G); V2X depends on vehicle compatibility, system configuration and local regulations. IK rating, DC residual current protection, connectivity (Wi-Fi / Ethernet / LTE), OCPP, dimensions and warranty are not listed on the specifications page (the datasheet is in the download centre and was not opened). Availability in Türkiye not verified.',
        az: 'Sigenergy məhsul səhifəsi və texniki xüsusiyyətlər bölməsi: nominal şarj gücü 7 / 11 / 22 kW; 7 kW 220–240 V bir faza (1W+N+PE), 11 / 22 kW 220–240 V / 380–415 V üç faza (3W+N+PE). Avtomobil qoşulması: kabelli Tip 2 və ya qapaqlı Tip 2 soket; kabel 5 və ya 7,5 m. Təbii soyutma, IP65. Dinamik yük idarəetməsi Sigen Power Sensor ilə. İstehsalçı cihazın V2X-ə (V2H / V2G) hazır olduğunu yazır; V2X avtomobil uyğunluğundan, sistem konfiqurasiyasından və yerli qaydalardan asılıdır. Texniki xüsusiyyətlər səhifəsində IK sinfi, DC sızma cərəyanı qoruması, əlaqə növləri (Wi-Fi / Ethernet / LTE), OCPP, ölçülər və zəmanət yazılmayıb (məlumat vərəqi yükləmə mərkəzindədir, açılmadı). Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    gunes: {
      not: {
        tr: 'Üreticinin ev şarjı sayfasına göre "PV Surplus Charging": aracı güneş fazlasıyla şarj etme; ayrıca ev bataryasıyla hızlandırılmış şarj (Battery Boost) ve Sigen AI modu. Ünite Sigenergy ekosistemiyle (SigenStor) birlikte sunuluyor; güneş fazlası şarj için hangi inverter / sayacın şart olduğu ayrıca yazmıyor, kurulumda kontrol edilmeli.',
        en: 'According to the manufacturer\'s home charging page, "PV Surplus Charging": charge the car with surplus solar power; also Battery Boost charging from the home battery and Sigen AI Mode. The unit is presented with the Sigenergy ecosystem (SigenStor); which inverter / meter is required for solar surplus charging is not stated separately, check during installation.',
        az: 'İstehsalçının ev şarjı səhifəsinə görə "PV Surplus Charging": avtomobili günəş artığı ilə şarj etmək; həmçinin ev batareyası ilə sürətləndirilmiş şarj (Battery Boost) və Sigen AI rejimi. Cihaz Sigenergy ekosistemi (SigenStor) ilə birlikdə təqdim olunur; günəş artığı ilə şarj üçün hansı inverter / sayğacın tələb olunduğu ayrıca yazılmayıb, quraşdırmada yoxlanmalıdır.',
      },
      kaynakUrl: 'https://www.sigenergy.com/en/ev-ac-charger-2-home',
      gerekli: { tur: 'belirsiz' },
    },
    kaynak: { url: 'https://www.sigenergy.com/en/products/ev-ac-charger-2/spec', tur: 'urunSayfasi', erisim: ERISIM10 },
  },
  // 29 Aralık 2026 (2. çalışma): Deye Smart EV Charger (odak planı adım 72, yeni marka; Çinli inverter üreticisi).
  {
    slug: 'deye-sun-evse-eu-ac',
    kategori: 'wallbox',
    marka: 'Deye',
    model: 'Smart EV Charger SUN-EVSE11K01 / 22K01-EU-AC',
    gucKw: [7, 11, 22],
    faz: '1/3',
    baglanti: 'kablolu',
    kabloM: '4,2',
    ip: 'IP66',
    dc6ma: true,
    wifi: true,
    bluetooth: true,
    olculer: '104 × 264 × 57,5 mm (G × Y × D)',
    agirlik: '3,7 kg',
    notlar: [
      {
        tr: 'Deye ürün sayfasındaki teknik tablo: SUN-EVSE11K01-EU-AC üç faz (3L+N+PE, 230 / 400 V, 16 A) en çok 11 kW; SUN-EVSE22K01-EU-AC tek faz (L+N+PE, 230 V) 7 kW ya da üç faz (3L+N+PE, 230 / 400 V, 32 A) 22 kW. Tek şarj tabancası, kablo 4,2 m; IP66; 6 mA DC kaçak akım koruması; Tip II aşırı gerilim koruması; çalışma sıcaklığı −40 … +55 °C; haberleşme LoRa / Wi-Fi / BLE. Üreticiye göre ünite inverterin AC çıkışına doğrudan bağlanabiliyor ve inverter tarafından LoRa ile yönetiliyor; şarj "tak ve şarj et" ya da zamanlanmış. Araç tarafındaki fiş türü, OCPP, IK sınıfı ve garanti sayfada yazmıyor. Türkiye\'de satışı doğrulanmadı.',
        en: 'Technical table on the Deye product page: SUN-EVSE11K01-EU-AC three-phase (3L+N+PE, 230 / 400 V, 16 A) up to 11 kW; SUN-EVSE22K01-EU-AC single-phase (L+N+PE, 230 V) 7 kW or three-phase (3L+N+PE, 230 / 400 V, 32 A) 22 kW. One charging gun, 4.2 m cable; IP66; 6 mA DC leakage protection; Type II surge protection; operating temperature −40 … +55 °C; communication LoRa / Wi-Fi / BLE. According to the manufacturer the unit can be connected directly to an AC port of the inverter and is controlled by the inverter via LoRa; charging is plug and play or scheduled. Vehicle plug type, OCPP, IK rating and warranty are not stated on the page. Availability in Türkiye not verified.',
        az: 'Deye məhsul səhifəsindəki texniki cədvəl: SUN-EVSE11K01-EU-AC üç faza (3L+N+PE, 230 / 400 V, 16 A) ən çox 11 kW; SUN-EVSE22K01-EU-AC bir faza (L+N+PE, 230 V) 7 kW və ya üç faza (3L+N+PE, 230 / 400 V, 32 A) 22 kW. Bir şarj tapançası, kabel 4,2 m; IP66; 6 mA DC sızma cərəyanı qoruması; II tip ifrat gərginlik qoruması; iş temperaturu −40 … +55 °C; əlaqə LoRa / Wi-Fi / BLE. İstehsalçıya görə cihaz inverterin AC çıxışına birbaşa qoşula bilir və inverter tərəfindən LoRa ilə idarə olunur; şarj "qoş və şarj et" və ya planlaşdırılmış. Avtomobil tərəfindəki fiş növü, OCPP, IK sinfi və zəmanət səhifədə yazılmayıb. Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    gunes: {
      not: {
        tr: 'Üreticinin sayfasında "Solar Energy Only" (yalnızca güneş enerjisiyle şarj) ve zamanlı şarj modları var; ünite inverterin AC çıkışına bağlanıp inverter tarafından LoRa ile yönetiliyor ve Deye Cloud ile izleniyor. Hangi inverter modellerinin desteklendiği sayfada yazmıyor; kurulumda kontrol edilmeli.',
        en: 'The manufacturer\'s page lists "Solar Energy Only" and time-of-charge modes; the unit is connected to the inverter\'s AC port, controlled by the inverter via LoRa and monitored with Deye Cloud. Which inverter models are supported is not stated on the page; check during installation.',
        az: 'İstehsalçının səhifəsində "Solar Energy Only" (yalnız günəş enerjisi ilə şarj) və vaxta görə şarj rejimləri var; cihaz inverterin AC çıxışına qoşulur, inverter tərəfindən LoRa ilə idarə olunur və Deye Cloud ilə izlənir. Hansı inverter modellərinin dəstəkləndiyi səhifədə yazılmayıb; quraşdırmada yoxlanmalıdır.',
      },
      kaynakUrl: 'https://www.deyeinverter.com/product/ev-charger/ev-charger.html',
      gerekli: { tur: 'inverter', ad: 'Inverter (LoRa)' },
    },
    kaynak: { url: 'https://www.deyeinverter.com/product/ev-charger/ev-charger.html', tur: 'urunSayfasi', erisim: ERISIM10 },
  },
  // 30 Aralık 2026: Fox ESS A Series (odak planı adım 72, yeni marka; Çinli inverter / batarya üreticisi FoxESS).
  {
    slug: 'foxess-a-series',
    kategori: 'wallbox',
    marka: 'Fox ESS',
    model: 'A Series (A7300 / A011K / A022K)',
    gucKw: [7.3, 11, 22],
    faz: '1/3',
    baglanti: 'ikisi',
    kabloM: '6',
    ip: 'IP65 (gövde) / IP55 (soket)',
    ik: 'IK08',
    dc6ma: true,
    wifi: true,
    ethernet: true,
    lte: 'opsiyonel',
    bluetooth: true,
    ocpp: '1.6J / 2.0.1',
    rfid: true,
    yukYonetimi: 'opsiyonel',
    olculer: '190 × 320 × 130 mm (kablolu) / 190 × 320 × 144 mm (soketli) (G × Y × D)',
    agirlik: '≤ 6,3 kg (kablolu) / ≤ 3,2 kg (soketli)',
    notlar: [
      {
        tr: 'Fox ESS veri sayfası (V1.4, 5 Haziran 2026): A7300 tek faz (L/N/PE, 230 V, 32 A) 7,3 kW; A011K üç faz (400 V, 16 A) 11 kW; A022K üç faz (400 V, 32 A) 22 kW. Kablolu (P1, Tip 2 kablo 6 m), soketli (S1) ve kapaklı soketli (S-T2S) sürümler; gövde IP65, soket IP55, IK08; AC 30 mA + DC 6 mA kaçak akım algılama (dışarıda RCCB gerekir); Bluetooth, Wi-Fi, Ethernet, 4G isteğe bağlı (SIM dahil değil); OCPP 1.6 JSON ya da 2.0.1, açık MODBUS arayüzü; RFID; araçla haberleşme isteğe bağlı (ISO 15118 hazır); duvar ya da ayak montajı; çalışma sıcaklığı −30 … +50 °C. Fox ESS İngiltere sayfasına göre dinamik yük dengeleme ve güneş bağlantısı uyumlu ekipman ve uygun yapılandırma gerektirir. Türkiye\'de satışı doğrulanmadı.',
        en: 'Fox ESS datasheet (V1.4, 5 June 2026): A7300 single-phase (L/N/PE, 230 V, 32 A) 7.3 kW; A011K three-phase (400 V, 16 A) 11 kW; A022K three-phase (400 V, 32 A) 22 kW. Tethered (P1, 6 m Type 2 cable), socket (S1) and shuttered socket (S-T2S) versions; body IP65, socket IP55, IK08; AC 30 mA + DC 6 mA residual current detection (external RCCB required); Bluetooth, Wi-Fi, Ethernet, optional 4G (SIM not included); OCPP 1.6 JSON or 2.0.1, open MODBUS interface; RFID; optional vehicle communication (ISO 15118 ready); wall or post mount; operating temperature −30 … +50 °C. According to the Fox ESS UK page, dynamic load balancing and solar linkage require compatible equipment and appropriate configuration. Availability in Türkiye not verified.',
        az: 'Fox ESS məlumat vərəqi (V1.4, 5 iyun 2026): A7300 bir faza (L/N/PE, 230 V, 32 A) 7,3 kW; A011K üç faza (400 V, 16 A) 11 kW; A022K üç faza (400 V, 32 A) 22 kW. Kabelli (P1, 6 m Tip 2 kabel), rozetkalı (S1) və qapaqlı rozetkalı (S-T2S) versiyalar; gövdə IP65, rozetka IP55, IK08; AC 30 mA + DC 6 mA sızma cərəyanı aşkarlanması (xaricdə RCCB lazımdır); Bluetooth, Wi-Fi, Ethernet, istəyə görə 4G (SIM daxil deyil); OCPP 1.6 JSON və ya 2.0.1, açıq MODBUS interfeysi; RFID; avtomobillə əlaqə istəyə görə (ISO 15118 hazır); divar və ya dayaq montajı; iş temperaturu −30 … +50 °C. Fox ESS Böyük Britaniya səhifəsinə görə dinamik yük balanslaşdırması və günəş bağlantısı uyğun avadanlıq və düzgün konfiqurasiya tələb edir. Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    gunes: {
      not: {
        tr: 'Fox ESS İngiltere sayfasında "PV linkage": uyumlu bir sistemde fazla güneş enerjisiyle şarj; "Green Mode" yalnızca fazla güneşi kullanır ve yetmediğinde şarjı duraklatır, "Economic Mode" güneşi şebekeyle birleştirir. Veri sayfasında "Direct surplus solar power for EV charging". Üreticiye göre özellik sistem uyumluluğuna, ölçüme (sayaç) ve uygun kurulum / yapılandırmaya bağlı; gereken donanım model adıyla yazmıyor, kurulumda kontrol edilmeli.',
        en: 'The Fox ESS UK page lists "PV linkage": charging with surplus solar on a compatible setup; "Green Mode" uses surplus solar only and pauses when it is insufficient, "Economic Mode" combines solar with grid power. The datasheet says "Direct surplus solar power for EV charging". According to the manufacturer the feature depends on system compatibility, metering and appropriate installation / configuration; the required equipment is not named by model, so check during installation.',
        az: 'Fox ESS Böyük Britaniya səhifəsində "PV linkage": uyğun sistemdə artıq günəş enerjisi ilə şarj; "Green Mode" yalnız artıq günəşdən istifadə edir və çatmadıqda şarjı dayandırır, "Economic Mode" günəşi şəbəkə ilə birləşdirir. Məlumat vərəqində "Direct surplus solar power for EV charging". İstehsalçıya görə funksiya sistem uyğunluğundan, ölçmədən (sayğac) və düzgün quraşdırma / konfiqurasiyadan asılıdır; lazım olan avadanlıq model adı ilə yazılmayıb, quraşdırmada yoxlanmalıdır.',
      },
      kaynakUrl: 'https://fox-ess.uk/ev-chargers/',
      gerekli: { tur: 'belirsiz' },
    },
    kaynak: { url: 'https://www.fox-ess.com/Public/Uploads/uploadfile/files/20260612/ENAV2.0EVChargerAEBDatasheetV1.420260605.pdf', tur: 'veriSayfasi', erisim: ERISIM11 },
  },
  // 30 Aralık 2026 (3. oturum): Fox ESS A Lite (L MAX serisi; odak planı adım 72).
  {
    slug: 'foxess-a-lite',
    kategori: 'wallbox',
    marka: 'Fox ESS',
    model: 'A Lite (L MAX — L07P / L11P)',
    gucKw: [7.3, 11],
    faz: '1/3',
    baglanti: 'kablolu',
    kabloM: '5',
    ip: 'IP55',
    ik: 'IK08',
    dc6ma: true,
    wifi: true,
    ethernet: true,
    bluetooth: true,
    ocpp: '1.6J / 2.0.1',
    rfid: true,
    olculer: '196 × 197 × 105 mm (G × Y × D)',
    agirlik: '3,7 kg (L07P) / 4,0 kg (L11P)',
    notlar: [
      {
        tr: 'Fox ESS veri sayfası (L MAX serisi, V1.3, 21 Ocak 2026): L07P tek faz (1P+N+PE, 230 V, 32 A) 7,3 kW; L11P üç faz (3P+N+PE, 400 V, 16 A) 11 kW. Kablolu, Tip 2 fiş; kablo 5 m (standart), 6 m (isteğe bağlı). IP55, IK08; DC 6 mA kaçak akım algılama (dışarıda RCCB gerekir, A ya da B tipi yerel yönetmeliğe göre); Bluetooth, Wi-Fi (2,4 GHz), Ethernet; OCPP 1.6 JSON ya da 2.0.1, açık MODBUS arayüzü; başlatma Plug & Charge / RFID kart / uygulama; zamanlı şarj, dinamik yük dengeleme; duvar ya da ayak montajı; çalışma sıcaklığı −25 … +50 °C. Fox ESS İngiltere sayfasında "A Lite" adıyla. Türkiye\'de satışı doğrulanmadı.',
        en: 'Fox ESS datasheet (L MAX series, V1.3, 21 January 2026): L07P single-phase (1P+N+PE, 230 V, 32 A) 7.3 kW; L11P three-phase (3P+N+PE, 400 V, 16 A) 11 kW. Tethered, Type 2 plug; cable 5 m (standard), 6 m (optional). IP55, IK08; DC 6 mA residual current detection (external RCCB required, Type A or B according to local regulations); Bluetooth, Wi-Fi (2.4 GHz), Ethernet; OCPP 1.6 JSON or 2.0.1, open MODBUS interface; start via Plug & Charge / RFID card / app; scheduled charging, dynamic load balancing; wall or post mount; operating temperature −25 … +50 °C. Sold as "A Lite" on the Fox ESS UK page. Availability in Türkiye not verified.',
        az: 'Fox ESS məlumat vərəqi (L MAX seriyası, V1.3, 21 yanvar 2026): L07P bir faza (1P+N+PE, 230 V, 32 A) 7,3 kW; L11P üç faza (3P+N+PE, 400 V, 16 A) 11 kW. Kabelli, Tip 2 ştepsel; kabel 5 m (standart), 6 m (istəyə görə). IP55, IK08; DC 6 mA sızma cərəyanı aşkarlanması (xaricdə RCCB lazımdır, yerli qaydalara görə A və ya B tipi); Bluetooth, Wi-Fi (2,4 GHz), Ethernet; OCPP 1.6 JSON və ya 2.0.1, açıq MODBUS interfeysi; işə salma Plug & Charge / RFID kart / tətbiq; vaxta görə şarj, dinamik yük balanslaşdırması; divar və ya dayaq montajı; iş temperaturu −25 … +50 °C. Fox ESS Böyük Britaniya səhifəsində "A Lite" adı ilə. Türkiyədə satışı təsdiqlənməyib.',
      },
    ],
    gunes: {
      not: {
        tr: 'Veri sayfasında "Solar linkage — PV power can be used directly"; Fox ESS İngiltere sayfasının karşılaştırma tablosunda A Lite için "Solar linkage: Yes" (Green Mode yalnızca fazla güneşi kullanır, Economic Mode güneşi şebekeyle birleştirir). Üreticiye göre güneş bağlantısı ve dinamik yük dengeleme uyumlu ekipman ve uygun yapılandırma gerektirir; gereken donanım model adıyla yazmıyor, kurulumda kontrol edilmeli.',
        en: 'The datasheet lists "Solar linkage — PV power can be used directly"; the comparison table on the Fox ESS UK page shows "Solar linkage: Yes" for A Lite (Green Mode uses surplus solar only, Economic Mode combines solar with grid power). According to the manufacturer, solar linkage and dynamic load balancing require compatible equipment and appropriate configuration; the required equipment is not named by model, so check during installation.',
        az: 'Məlumat vərəqində "Solar linkage — PV power can be used directly"; Fox ESS Böyük Britaniya səhifəsinin müqayisə cədvəlində A Lite üçün "Solar linkage: Yes" (Green Mode yalnız artıq günəşdən istifadə edir, Economic Mode günəşi şəbəkə ilə birləşdirir). İstehsalçıya görə günəş bağlantısı və dinamik yük balanslaşdırması uyğun avadanlıq və düzgün konfiqurasiya tələb edir; lazım olan avadanlıq model adı ilə yazılmayıb, quraşdırmada yoxlanmalıdır.',
      },
      kaynakUrl: 'https://fox-ess.uk/ev-chargers/',
      gerekli: { tur: 'belirsiz' },
    },
    kaynak: { url: 'https://www.fox-ess.com/Public/Uploads/uploadfile/files/20260214/ENLMAXEVChargerDatasheetV1.320260121.pdf', tur: 'veriSayfasi', erisim: ERISIM11 },
  },
  // 1 Ocak 2027: SolaX Smart EV Charger G2 (odak planı adım 72, yeni marka; Çinli inverter / batarya üreticisi SolaX Power, Hangzhou).
  {
    slug: 'solax-smart-ev-charger-g2',
    kategori: 'wallbox',
    marka: 'SolaX',
    model: 'Smart EV Charger G2 (X1-HAC-4 / X1-HAC-7 / X3-HAC-11 / X3-HAC-22)',
    gucKw: [4.6, 7.2, 11, 22],
    faz: '1/3',
    baglanti: 'ikisi',
    ip: 'IP65 (kablolu) / IP54 (soketli)',
    ik: 'IK10 (gövde) / IK08 (ekran)',
    dc6ma: true,
    wifi: true,
    ethernet: true,
    lte: 'opsiyonel',
    rfid: true,
    olculer: '206 × 390 × 139 mm (G × Y × D)',
    agirlik: '3 kg (soketli) / 5 kg (kablolu, tek faz) / 6,5 kg (kablolu, üç faz)',
    notlar: [
      {
        tr: 'SolaX Türkiye ürün sayfasındaki parametre tablosu: X1-HAC-4 ve X1-HAC-7 tek faz (230 V) 1,4–4,6 kW ve 1,4–7,2 kW; X3-HAC-11 ve X3-HAC-22 üç faz (400 V) 1,4–11 kW ve 1,4–22 kW; şebeke tipi TN, TT, IT. Şarj çıkışı Tip 2 fiş (kablolu) ya da Tip 2 soket (IEC 62196); IP65 (kablolu) / IP54 (soketli), IK10 gövde / IK08 ekran; doğal soğutma; iç ve dış mekân; duvar ya da (isteğe bağlı) dikili tip montaj. Haberleşme Wi-Fi / Ethernet / 4G (isteğe bağlı) / 2 × RS485. Kaçak akım koruması 30 mA AC ve 6 mA DC; akıllı dinamik yük dengeleme; RFID yönetimi ve SolaXCloud uygulamasıyla uzaktan kontrol. Kablo uzunluğu, OCPP ve garanti sayfada yazmıyor. Sayfadaki A1-HAC (7,6 / 9,6 / 11,5 kW, SAE J1772 / NACS) Kuzey Amerika sürümü, burada yok.',
        en: 'Parameter table on the SolaX Türkiye product page: X1-HAC-4 and X1-HAC-7 single-phase (230 V) 1.4–4.6 kW and 1.4–7.2 kW; X3-HAC-11 and X3-HAC-22 three-phase (400 V) 1.4–11 kW and 1.4–22 kW; earthing systems TN, TT, IT. Charging outlet Type 2 plug (tethered) or Type 2 socket (IEC 62196); IP65 (plug type) / IP54 (socket type), IK10 housing / IK08 screen; natural cooling; indoor and outdoor; wall or (optional) pedestal mounting. Communication Wi-Fi / Ethernet / 4G (optional) / 2 × RS485. Residual current protection 30 mA AC and 6 mA DC; smart dynamic load balancing; RFID management and remote control via the SolaXCloud app. Cable length, OCPP and warranty are not stated on the page. The A1-HAC (7.6 / 9.6 / 11.5 kW, SAE J1772 / NACS) on the page is the North American version and is not listed here.',
        az: 'SolaX Türkiyə məhsul səhifəsindəki parametr cədvəli: X1-HAC-4 və X1-HAC-7 bir faza (230 V) 1,4–4,6 kW və 1,4–7,2 kW; X3-HAC-11 və X3-HAC-22 üç faza (400 V) 1,4–11 kW və 1,4–22 kW; şəbəkə tipi TN, TT, IT. Şarj çıxışı Tip 2 ştepsel (kabelli) və ya Tip 2 rozetka (IEC 62196); IP65 (kabelli) / IP54 (rozetkalı), IK10 korpus / IK08 ekran; təbii soyutma; daxili və xarici məkan; divar və ya (istəyə görə) dayaq montajı. Əlaqə Wi-Fi / Ethernet / 4G (istəyə görə) / 2 × RS485. Sızma cərəyanı qoruması 30 mA AC və 6 mA DC; ağıllı dinamik yük balanslaşdırması; RFID idarəetməsi və SolaXCloud tətbiqi ilə uzaqdan idarə. Kabel uzunluğu, OCPP və zəmanət səhifədə yazılmayıb. Səhifədəki A1-HAC (7,6 / 9,6 / 11,5 kW, SAE J1772 / NACS) Şimali Amerika versiyasıdır, burada yoxdur.',
      },
    ],
    gunes: {
      not: {
        tr: 'Üreticinin sayfasına göre G2 "%100 yeşil enerji şarjını" ve tek faz ile üç faz arasında otomatik geçişi destekliyor; sıfır ihracatlı (şebekeye enerji vermeyen) sistemlerde fazla güneş enerjisinin kullanımını artırıyor. Hangi inverter / sayaç gerektiği sayfada model adıyla yazmıyor; kurulumda kontrol edilmeli.',
        en: 'According to the manufacturer\'s page, the G2 supports "100% green energy charging" and automatic switching between single and three phases; it maximises the use of surplus solar energy in zero-export systems. Which inverter / meter is required is not named by model on the page; check during installation.',
        az: 'İstehsalçının səhifəsinə görə G2 "100% yaşıl enerji şarjını" və bir faza ilə üç faza arasında avtomatik keçidi dəstəkləyir; sıfır ixraclı (şəbəkəyə enerji verməyən) sistemlərdə artıq günəş enerjisindən istifadəni artırır. Hansı inverter / sayğacın lazım olduğu səhifədə model adı ilə yazılmayıb; quraşdırmada yoxlanmalıdır.',
      },
      kaynakUrl: 'https://tr.solaxpower.com/products/smart-ev-charger-g2.html',
      gerekli: { tur: 'belirsiz' },
      fazGecisi: true,
    },
    kaynak: { url: 'https://tr.solaxpower.com/products/smart-ev-charger-g2.html', tur: 'urunSayfasi', erisim: ERISIM12 },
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
  {
    slug: 'sungrow-sh-t',
    kategori: 'inverter',
    marka: 'Sungrow',
    model: 'SH5T / 6T / 8T / 10T / 12T',
    gucKw: [5, 6, 8, 10, 12],
    faz: '3',
    verimMin: 98,
    verimMaks: 98,
    mppt: 2,
    batarya: {
      tr: 'Sungrow SBH (yüksek gerilim LFP, 10–40 kWh) ve SBR (yüksek gerilim LFP, 6,4–25,6 kWh) serileri',
      en: 'Sungrow SBH (high-voltage LFP, 10–40 kWh) and SBR (high-voltage LFP, 6.4–25.6 kWh) series',
      az: 'Sungrow SBH (yüksək gərginlikli LFP, 10–40 kWh) və SBR (yüksək gərginlikli LFP, 6,4–25,6 kWh) seriyaları',
    },
    ip: 'IP65',
    notlar: [
      {
        tr: 'Sungrow ürün sayfası (uluslararası, "EU & AU & SEA"): üç fazlı ev tipi hibrit inverter serisi, nominal AC çıkış gücü 5–12 kW, nominal AC gerilimi 400 V, en yüksek PV giriş gerilimi 1000 V, en yüksek verim %98 (modele göre ayrılmıyor). 2 MPPT, 3 dizi, dizi başına 16 A giriş akımı, %200 DC/AC oranı. IP65 / C5 (su, korozyon ve toz), AFCI 2.0 (ark arızasında 200 ms\'de kapanma), şebeke kesintisinde 0 ms geçişle yedek güç. Sayfada ölçü, ağırlık ve garanti yazmıyor.',
        en: 'Sungrow product page (international, "EU & AU & SEA"): three-phase residential hybrid inverter series, rated AC output 5–12 kW, rated AC voltage 400 V, max PV input voltage 1000 V, max efficiency 98% (not broken down by model). 2 MPPTs, 3 strings, 16 A input current per string, 200% DC/AC ratio. IP65 / C5 (water, corrosion and dust), AFCI 2.0 (200 ms shutdown on arc faults), backup power with 0 ms switchover during grid outages. Dimensions, weight and warranty are not stated on the page.',
        az: 'Sungrow məhsul səhifəsi (beynəlxalq, "EU & AU & SEA"): üç fazalı ev tipli hibrid inverter seriyası, nominal AC çıxış gücü 5–12 kW, nominal AC gərginliyi 400 V, ən yüksək PV giriş gərginliyi 1000 V, ən yüksək səmərəlilik %98 (modelə görə ayrılmır). 2 MPPT, 3 sətir, sətir başına 16 A giriş cərəyanı, %200 DC/AC nisbəti. IP65 / C5 (su, korroziya və toz), AFCI 2.0 (qövs nasazlığında 200 ms-də söndürmə), şəbəkə kəsintisində 0 ms keçidlə ehtiyat enerji. Səhifədə ölçü, çəki və zəmanət yazılmayıb.',
      },
    ],
    kaynak: {
      url: 'https://www.sungrowpower.com/en/products/residential-energy-storage-system/sht-5-6-8-10-12',
      tur: 'urunSayfasi',
      erisim: ERISIM8,
    },
  },
];

/** Güneş enerjisiyle şarj bilgisi kaynakta olan şarj üniteleri */
export const gunesUyumluMu = (u: MagazaUrunu) => Boolean(u.gunes);

export const magazaUrunuBul = (slug: string | undefined) => MAGAZA_URUNLERI.find((u) => u.slug === slug);

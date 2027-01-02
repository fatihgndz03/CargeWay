/**
 * Araç ve ürün fotoğrafları (site sahibinin kararı, 14 Aralık 2026: temsili görsel / çizim yerine gerçek fotoğraf,
 * birden fazla, tıklayınca büyüyen galeri). Kullanım sorumluluğu site sahibindedir.
 *
 * Fotoğraf ekleme:
 * 1. Dosyaları `src/assets/fotograflar/araclar/<araç-slug>/` (ürün için `urunler/<ürün-slug>/`) klasörüne koyun:
 *    `01.webp`, `02.webp` … (büyük görünüm, en fazla 1600 px) ve aynı adla `01-k.webp` … (küçük, ~720 px).
 *    Sıra dosya adına göredir; ilk fotoğraf kartta görünür.
 * 2. Aşağıdaki FOTO_KAYNAKLARI'na klasörün kaynağını yazın (ad, sayfa adresi, erişim tarihi).
 *    Kaynağı yazılmamış klasör sitede GÖSTERİLMEZ (fotoğrafın nereden geldiği her zaman belli olmalı).
 * Fotoğrafı olmayan araçta temsili görsel, üründe markasız çizim kalır.
 */
import type { Foto } from '../components/galeri/FotoGoruntuleyici';

export interface FotoKaynagi {
  /** Görünen ad, ör. "Peugeot Türkiye basın sitesi" */
  ad: string;
  url: string;
  /** Erişim tarihi (YYYY-AA-GG) */
  erisim: string;
  /**
   * Fotoğraflar başka bir klasördeyse (aynı modelin sürümleri aynı fotoğrafları paylaşır), o klasörün anahtarı,
   * ör. `araclar/ford-explorer`. Yoksa anahtarın kendi klasörü kullanılır.
   */
  klasor?: string;
  /**
   * Aynı klasörde ikinci kaynaktan gelen fotoğraflar (ör. föyde iç mekân görseli küçükse resmi model sayfasından):
   * adı `onek` ile başlayan dosyalar (`i01.webp`) bu kaynakla gösterilir. Önek taşımayan dosyalar ana kaynağa aittir;
   * tanımsız önekli dosyalar gösterilmez.
   */
  ek?: { onek: string; ad: string; url: string; erisim: string };
  /**
   * Ürün kartında ilk fotoğraf kutuyu doldursun (`object-cover`). Beyaz zeminli kare ürün görsellerinde gerekmez
   * (`object-contain`); ortam içinde çekilmiş geniş (16:9) fotoğraflarda üstte / altta beyaz bant kalmasın diye
   * (odak planı adım 57, 21 Aralık 2026).
   */
  kartKapla?: boolean;
}

/** Anahtar: `araclar/<slug>` veya `urunler/<slug>` */
export const FOTO_KAYNAKLARI: Record<string, FotoKaynagi> = {
  // 14 Aralık 2026: fotoğraflar, sitede kaynak olarak gösterilen üreticinin resmi Türkiye broşürlerinden / kataloglarından
  // (PDF içindeki görseller) alındı; seçim ve küçültme dışında değişiklik yok.
  'araclar/togg-t10f': {
    ad: 'Togg T10F kataloğu (PDF)',
    url: 'https://trumore-cdn.togg.cloud/ToggT10FKatalog.pdf',
    erisim: '2026-12-14',
  },
  'araclar/togg-t10x-v2': {
    ad: 'Togg T10X kataloğu (PDF)',
    url: 'https://trumore-cdn.togg.cloud/ToggT10XKatalog.pdf',
    erisim: '2026-12-14',
  },
  'araclar/togg-t10x-4more': {
    ad: 'Togg T10X kataloğu (PDF)',
    url: 'https://trumore-cdn.togg.cloud/ToggT10XKatalog.pdf',
    erisim: '2026-12-14',
  },
  'araclar/hyundai-inster': {
    ad: 'Hyundai Türkiye — INSTER broşürü (PDF)',
    url: 'https://www.hyundai.com/content/dam/hyundai/tr/tr/data/marketing/brochure/product/inster/inster-brosur.pdf',
    erisim: '2026-12-14',
  },
  'araclar/hyundai-ioniq-5': {
    ad: 'Hyundai Türkiye — IONIQ 5 dijital broşür (PDF)',
    url: 'https://dmassets.hyundai.com/is/content/hyundaiautoever/ioniq5-digital-brosur',
    erisim: '2026-12-14',
  },
  'araclar/hyundai-ioniq-6': {
    ad: 'Hyundai Türkiye — IONIQ 6 dijital broşür (PDF)',
    url: 'https://dmassets.hyundai.com/is/content/hyundaiautoever/ioniq-6-digital-brosurpdf',
    erisim: '2026-12-14',
  },
  'araclar/peugeot-e-3008': {
    ad: 'Peugeot Türkiye — 3008 teknik broşür, Ekim 2025 (PDF)',
    url: 'https://www.peugeot.com.tr/content/dam/peugeot/turkey/b2c/brosurler/2025/Ekim_3008_Teknik_Brosur.pdf',
    erisim: '2026-12-14',
  },
  'araclar/peugeot-e-2008': {
    ad: 'Peugeot Türkiye — E-2008 teknik broşür (PDF)',
    url: 'https://www.peugeot.com.tr/content/dam/peugeot/turkey/b2c/brosurler/2025/ocak/0009_E_2008_Teknik_Brosur.pdf',
    erisim: '2026-12-14',
  },
  'araclar/renault-4-e-tech': {
    ad: "Renault UK — Renault 4 E-Tech electric model sayfası (Birleşik Krallık)",
    url: "https://www.renault.co.uk/electric-vehicles/r4-e-tech-electric.html",
    erisim: '2026-12-23',
  },
  'araclar/renault-5-e-tech': {
    ad: 'Renault Türkiye — Renault 5 E-Tech teknik broşür, 14.07.2026 (PDF)',
    url: 'https://cdn.group.renault.com/ren/tr/brochures/renault5-htb-ph1/RENAULT5-HTB-PH1-TEKNIK-BROSUR-14072026.pdf.asset.pdf/1f38f24c1f.pdf',
    erisim: '2026-12-14',
  },
  'araclar/kia-ev3': {
    ad: 'Kia Türkiye — EV3 föyü, Eylül (PDF)',
    url: 'https://www.kia.com/content/dam/kwcms/tr/tr/files/brosur/2026/KIA_26006_EV3Foy_07_EYLUL_DIGITAL.pdf',
    erisim: '2026-12-14',
  },
  'araclar/renault-scenic-e-tech': {
    ad: 'Renault Türkiye — Scenic E-Tech teknik broşür (PDF)',
    url: 'https://cdn.group.renault.com/ren/tr/brochures/scenic-hcb-ph1/SCENIC-HCB-PH1-TEKNIK-BROSUR-22042026.pdf.asset.pdf/edfe067b52.pdf',
    erisim: '2026-12-14',
  },
  // 16 Aralık 2026: Kia Türkiye model sayfalarındaki "E-Broşür" föy PDF'lerinden. Görseller PDF'te CMYK JPEG; tarayıcıda
  // RGB'ye çevrildi, yalnızca otomatik kontrast uygulandı. Kişi olan fotoğraf seçilmedi.
  'araclar/kia-ev2': {
    ad: 'Kia Türkiye — EV2 föyü (PDF)',
    url: 'https://www.kia.com/content/dam/kwcms/tr/tr/files/brosur/2026/KIA_26273_EV2_Foy_07.pdf',
    erisim: '2026-12-16',
  },
  'araclar/kia-niro-ev': {
    ad: 'Kia Türkiye — Niro EV föyü, Mayıs (PDF)',
    url: 'https://www.kia.com/content/dam/kwcms/tr/tr/files/brosur/2026/02-2026/KIA_26182_NiroEVFoy_MAYIS_06.pdf',
    erisim: '2026-12-16',
  },
  // 17 Aralık 2026: Kia Türkiye "Özellikler" sayfalarındaki föy PDF'lerinden. Görseller PDF'te Flate + CMYK JPEG; tarayıcıda
  // açılıp RGB'ye çevrildi, yalnızca otomatik kontrast uygulandı. Föydeki diğer görseller (iç mekân) 207 px'lik küçük
  // kareler olduğu için alınmadı; kişi olan fotoğraf seçilmedi.
  'araclar/kia-ev6': {
    ad: 'Kia Türkiye — EV6 föyü (PDF)',
    url: 'https://www.kia.com/content/dam/kwcms/tr/tr/files/brosur/2026/KIA_26007_EV6Foy_DIGITAL.pdf',
    erisim: '2026-12-17',
    // 17 Aralık 2026 (2. çalışma): iç mekân (i01, i02) resmi Türkiye model sayfasından (Kia'nın E-Broşür listesindeki EV6
    // dosyası aynı föy; daha büyük broşür yok). Site sahibinin 17 Aralık kararı: PDF yoksa model sayfası.
    ek: {
      onek: 'i',
      ad: 'Kia Türkiye — EV6 özellikler sayfası',
      url: 'https://www.kia.com/tr/modeller/ev6/ozellikler.html',
      erisim: '2026-12-17',
    },
  },
  'araclar/kia-ev9': {
    ad: 'Kia Türkiye — EV9 föyü, Aralık (PDF)',
    url: 'https://www.kia.com/content/dam/kwcms/tr/tr/files/brosur/2026/KIA_26008_EV9Foy_05_ARALIK.pdf',
    erisim: '2026-12-17',
    ek: {
      onek: 'i',
      ad: 'Kia Türkiye — EV9 özellikler sayfası',
      url: 'https://www.kia.com/tr/modeller/ev9/ozellikler.html',
      erisim: '2026-12-17',
    },
  },
  // 16 Aralık 2026 (2. çalışma): model sayfasındaki "broşürü indirin" PDF'i (Kasım 2025); görseller RGB JPEG.
  'araclar/renault-megane-e-tech': {
    ad: 'Renault Türkiye — Megane E-Tech elektrikli broşürü, Kasım 2025 (PDF)',
    url: 'https://cdn.group.renault.com/ren/tr/brochures/megane-bcb-ph1/MEGANE-E-TECH-BCB-PH1-BROSUR-14112025.pdf.asset.pdf/1763120644878.pdf',
    erisim: '2026-12-16',
  },
  // 16 Aralık 2026 (2. çalışma): model sayfasındaki "İndirilebilir dosyalar" → KONA Elektrik broşürü; görseller CMYK JPEG
  // (tarayıcıda renkleri ters çevrilerek alındı).
  'araclar/hyundai-kona-electric': {
    ad: 'Hyundai Türkiye — KONA Elektrik dijital broşür (PDF)',
    url: 'https://dmassets.hyundai.com/is/content/hyundaiautoever/kona-ev-digital-brosur',
    erisim: '2026-12-16',
  },
  // 17 Aralık 2026 (2. çalışma): Peugeot Türkiye "Model Broşürleri" sayfasındaki E-208 teknik broşürü (Haziran 2025);
  // görseller RGB JPEG, yalnızca otomatik kontrast uygulandı.
  'araclar/peugeot-e-208': {
    ad: 'Peugeot Türkiye — E-208 teknik broşür, Haziran 2025 (PDF)',
    url: 'https://www.peugeot.com.tr/content/dam/peugeot/turkey/b2c/brosurler/2025/haziran/0009_E-208_teknik_brosur.pdf',
    erisim: '2026-12-17',
  },
  // 17 Aralık 2026 (2. çalışma), site sahibinin 17 Aralık kararıyla resmi Türkiye MODEL SAYFASINDAN: Škoda Türkiye'de bu
  // modeller için broşür PDF'i bulunamadı. Görseller sayfadaki galeriden (cdn.skoda.com.tr), değiştirilmeden.
  'araclar/skoda-elroq': {
    ad: 'Škoda Türkiye — Elroq model sayfası',
    url: 'https://www.skoda.com.tr/modeller/elroq',
    erisim: '2026-12-17',
  },
  'araclar/skoda-enyaq': {
    ad: 'Škoda Türkiye — Enyaq model sayfası',
    url: 'https://www.skoda.com.tr/modeller/enyaq',
    erisim: '2026-12-17',
  },
  // 17 Aralık 2026 (2. çalışma): Citroën Türkiye dijital kataloğundaki ë-C3 PDF'inde yalnızca bir küçük (828 px) araç
  // görseli var; fotoğraflar resmi Türkiye model sayfasından (ilk görsel saydam zeminli, beyaz zemine konuldu).
  'araclar/citroen-e-c3': {
    ad: 'Citroën Türkiye — ë-C3 model sayfası',
    url: 'https://www.citroen.com.tr/araclar/c3.html',
    erisim: '2026-12-17',
  },
  // 18 Aralık 2026: resmi TR broşür PDF'i bulunamadı (Opel TR sitesinde Frontera broşürü yok; Volvo TR'de broşür
  // indirme yok; BMW TR "Broşürler" sayfasında iX1 yok) → resmi Türkiye model sayfalarındaki fotoğraflar.
  // Opel model sayfasında elektrikli sürüme ait yalnızca iki dış fotoğraf var (Edition / GS); iç mekân yok.
  // BMW iX1: kişi odaklı şarj fotoğrafları seçilmedi.
  'araclar/opel-frontera-elektrik': {
    ad: 'Opel Türkiye — Frontera model sayfası',
    url: 'https://www.opel.com.tr/araclar/frontera/genel-bakis.html',
    erisim: '2026-12-18',
  },
  'araclar/volvo-ex30': {
    ad: 'Volvo Cars Türkiye — EX30 model sayfası',
    url: 'https://www.volvocars.com/tr/cars/ex30-electric/',
    erisim: '2026-12-18',
  },
  'araclar/volvo-ex40': {
    ad: 'Volvo Cars Türkiye — EX40 model sayfası',
    url: 'https://www.volvocars.com/tr/cars/ex40-electric/',
    erisim: '2026-12-18',
  },
  'araclar/volvo-ec40': {
    ad: 'Volvo Cars Türkiye — EC40 model sayfası',
    url: 'https://www.volvocars.com/tr/cars/ec40-electric/',
    erisim: '2026-12-23',
  },
  'araclar/bmw-ix1': {
    ad: 'BMW Türkiye — iX1 model sayfası',
    url: 'https://www.bmw.com.tr/tr/all-models/i-series/ix1/bmw-ix1.html',
    erisim: '2026-12-18',
  },
  // 18 Aralık 2026 (2. çalışma). MINI TR ve Mercedes-Benz TR'de bu modellerin broşür PDF'i bulunamadı → resmi TR model
  // sayfası. Mercedes CLA'nın kare görselleri yatay kırpıldı; ızgara / logo yakın çekimi seçilmedi.
  'araclar/mini-countryman-e': {
    ad: 'MINI Türkiye — Tamamen Elektrikli MINI Countryman model sayfası',
    url: 'https://www.mini.com.tr/tr_TR/home/range/tamamen-elektrikli-mini-countryman.html',
    erisim: '2026-12-18',
  },
  'araclar/mercedes-cla-elektrikli': {
    ad: 'Mercedes-Benz Türkiye — Elektrikli CLA model sayfası',
    url: 'https://www.mercedes-benz.com.tr/passengercars/models/saloon/cla-electric/overview.html',
    erisim: '2026-12-18',
  },
  // Ford Puma Gen-E: Ford TR model sayfasındaki "Broşür" PDF'i (Mayıs 2025). VW ID. Buzz: Volkswagen Ticari Araç
  // Türkiye'nin ID. Buzz broşürü (PDF, Haziran 2025; CMYK görseller RGB'ye çevrildi, ilk fotoğraf kırpıldı).
  'araclar/ford-puma-gen-e': {
    ad: 'Ford Türkiye — Puma Gen-E broşürü (PDF)',
    url: 'https://cdnepws.azureedge.net/getmedia/bd8e08d2-b2fe-40c6-b459-cad9c8bc3e59/PumaGen-E_Brosur-2.pdf.aspx?ext=.pdf',
    erisim: '2026-12-18',
  },
  'araclar/volkswagen-id-buzz': {
    ad: 'Volkswagen Ticari Araç Türkiye — ID. Buzz broşürü (PDF)',
    url: 'https://fs-ticariarac.vw.com.tr/vwticari_files/brosur/IDBuzzBrosur.pdf',
    erisim: '2026-12-18',
  },
  // 19 Aralık 2026: BYD Türkiye'nin "Teknik Broşürler" sayfasındaki PDF'ler yalnızca teknik / donanım tablosu (fotoğraf
  // yok) → resmi Türkiye model sayfalarındaki görseller (bydauto.mncdn.com, sitenin kendi CDN'i). Kişi olan, ödül /
  // Euro NCAP rozeti taşıyan görseller seçilmedi; yalnızca küçültüldü.
  'araclar/byd-atto-2': {
    ad: 'BYD Türkiye — ATTO 2 model sayfası',
    url: 'https://www.bydauto.com.tr/atto2',
    erisim: '2026-12-19',
  },
  'araclar/byd-dolphin': {
    ad: 'BYD Türkiye — DOLPHIN model sayfası',
    url: 'https://www.bydauto.com.tr/dolphin',
    erisim: '2026-12-19',
  },
  'araclar/byd-seal': {
    ad: 'BYD Türkiye — SEAL model sayfası',
    url: 'https://www.bydauto.com.tr/seal',
    erisim: '2026-12-19',
  },
  'araclar/byd-sealion-7': {
    ad: 'BYD Türkiye — SEALION 7 model sayfası',
    url: 'https://www.bydauto.com.tr/sealion7',
    erisim: '2026-12-19',
  },
  // SEAL U EV: aynı yöntem (görseller `seal-u-ev/` klasöründe, elektrikli sürüme ait); ilk fotoğraf araca göre kırpıldı.
  'araclar/byd-seal-u': {
    ad: 'BYD Türkiye — SEAL U EV model sayfası',
    url: 'https://www.bydauto.com.tr/sealu-ev',
    erisim: '2026-12-19',
  },
  // ATTO 3: 20 Aralık 2026 — model sayfasının HTML'indeki tüm mncdn görselleri tarandı (ilk bakışta yalnızca 1–2 görsel
  // sanılmıştı; galeri görselleri genel adlarla `storage/` kökünde). Ödül rozetli hero ve şasi / parça çizimleri seçilmedi.
  'araclar/byd-atto-3': {
    ad: 'BYD Türkiye — ATTO 3 model sayfası',
    url: 'https://www.bydauto.com.tr/atto3',
    erisim: '2026-12-20',
  },
  // Model Y: Tesla Türkiye model sayfasında gösterilen görseller (`digitalassets.tesla.com`); Türkiye'ye ayrı broşür PDF'i
  // yok. Geniş (2,36:1) iki görsel 16:9'a kırpıldı.
  'araclar/tesla-model-y': {
    ad: 'Tesla Türkiye — Model Y sayfası',
    url: 'https://www.tesla.com/tr_TR/modely',
    erisim: '2026-12-20',
  },
  // Model 3: 21 Aralık 2026 — Tesla Türkiye Model 3 sayfasındaki temel (Arkadan Çekiş, "Standard") sürüm görselleri
  // (`digitalassets.tesla.com`, 1600 px); Türkiye'ye ayrı broşür PDF'i yok. Kişi odaklı kamp görseli seçilmedi.
  'araclar/tesla-model-3': {
    ad: 'Tesla Türkiye — Model 3 sayfası',
    url: 'https://www.tesla.com/tr_TR/model3',
    erisim: '2026-12-21',
  },
  // BMW iX: 21 Aralık 2026 (2. çalışma) — BMW Türkiye yeni iX model sayfasındaki görseller (`bmw.scene7.com`, 1600 px);
  // ilk görsel araca göre 16:9'a yakın kırpıldı. Kişili ve yakın çekim (far, jant, ızgara) görseller seçilmedi.
  'araclar/bmw-ix': {
    ad: 'BMW Türkiye — yeni iX model sayfası',
    url: 'https://www.bmw.com.tr/tr/all-models/i-series/ix/bmw-ix.html',
    erisim: '2026-12-21',
  },
  // 22 Aralık 2026 (site sahibinin kararı: sayfa global, fotoğraf her ülkeden): üreticilerin resmi global / ülke sitelerindeki görseller.
  'araclar/byd-dolphin-surf': {
    ad: "BYD Europe — DOLPHIN SURF model sayfası",
    url: "https://www.byd.com/eu/electric-cars/dolphin-surf",
    erisim: '2026-12-22',
  },
  'araclar/byd-tang': {
    ad: "BYD Europe — TANG model sayfası",
    url: "https://www.byd.com/eu/electric-cars/tang",
    erisim: '2026-12-22',
  },
  'araclar/byd-han': {
    ad: "BYD Europe — HAN model sayfası",
    url: "https://www.byd.com/eu/electric-cars/han",
    erisim: '2026-12-22',
  },
  'araclar/byd-atto-3-evo': {
    ad: "BYD Europe — ATTO 3 EVO model sayfası (Avrupa)",
    url: "https://www.byd.com/eu/electric-cars/atto-3-evo",
    erisim: '2026-12-26',
  },
  'araclar/byd-atto-3-evo-excellence': {
    ad: "BYD Europe — ATTO 3 EVO model sayfası (Avrupa)",
    url: "https://www.byd.com/eu/electric-cars/atto-3-evo",
    erisim: '2026-12-26',
    klasor: 'araclar/byd-atto-3-evo',
  },
  'araclar/xpeng-l03': {
    ad: "XPENG Deutschland — L03 model sayfası (Almanya)",
    url: "https://www.xpeng.com/de/model/L03",
    erisim: '2026-12-25',
  },
  'araclar/xpeng-l03-standard-range': {
    ad: "XPENG Deutschland — L03 model sayfası (Almanya)",
    url: "https://www.xpeng.com/de/model/L03",
    erisim: '2026-12-25',
    klasor: 'araclar/xpeng-l03',
  },
  'araclar/xpeng-l03-performance': {
    ad: "XPENG Deutschland — L03 model sayfası (Almanya)",
    url: "https://www.xpeng.com/de/model/L03",
    erisim: '2026-12-25',
    klasor: 'araclar/xpeng-l03',
  },
  'araclar/xpeng-g6': {
    ad: "XPENG Deutschland — G6 model sayfası (Almanya)",
    url: "https://www.xpeng.com/de/model/g6",
    erisim: '2026-12-25',
  },
  'araclar/xpeng-g9': {
    ad: "XPENG Deutschland — G9 model sayfası (Almanya)",
    url: "https://www.xpeng.com/de/model/g9",
    erisim: '2026-12-25',
  },
  'araclar/xpeng-p7-plus': {
    ad: "XPENG Deutschland — P7+ model sayfası (Almanya)",
    url: "https://www.xpeng.com/de/model/p7plus",
    erisim: '2026-12-23',
  },
  'araclar/xpeng-x9': {
    ad: "XPENG Deutschland — X9 model sayfası (Almanya)",
    url: "https://www.xpeng.com/de/model/x9",
    erisim: '2026-12-23',
  },
  'araclar/zeekr-7x': {
    ad: "Zeekr — 7X model sayfası",
    url: "https://www.zeekrlife.com/en-am/models/7x",
    erisim: '2026-12-22',
  },
  'araclar/zeekr-x': {
    ad: "Zeekr — X model sayfası",
    url: "https://www.zeekrlife.com/en-am/models/x",
    erisim: '2026-12-22',
  },
  'araclar/zeekr-001': {
    ad: "Zeekr — 001 model sayfası",
    url: "https://www.zeekrlife.com/en-am/models/001",
    erisim: '2026-12-22',
  },
  'araclar/zeekr-7gt': {
    ad: "Zeekr Avrupa — 7GT model sayfası (Hollanda, İngilizce)",
    url: "https://www.zeekr.eu/en-nl/models/7gt",
    erisim: '2026-12-30',
  },
  'araclar/zeekr-7gt-core': {
    ad: "Zeekr Avrupa — 7GT model sayfası (Hollanda, İngilizce)",
    url: "https://www.zeekr.eu/en-nl/models/7gt",
    erisim: '2026-12-30',
    klasor: 'araclar/zeekr-7gt',
  },
  'araclar/zeekr-7gt-privilege-awd': {
    ad: "Zeekr Avrupa — 7GT model sayfası (Hollanda, İngilizce)",
    url: "https://www.zeekr.eu/en-nl/models/7gt",
    erisim: '2026-12-30',
    klasor: 'araclar/zeekr-7gt',
  },
  'araclar/leapmotor-t03': {
    ad: "Leapmotor Global — T03 model sayfası",
    url: "https://www.leapmotor.net/models/t03",
    erisim: '2026-12-22',
  },
  'araclar/leapmotor-b10': {
    ad: "Leapmotor Global — B10 model sayfası",
    url: "https://www.leapmotor.net/models/b10",
    erisim: '2026-12-22',
  },
  'araclar/leapmotor-b03x': {
    ad: "Leapmotor International — B03X model sayfası (global)",
    url: "https://www.leapmotor.net/models/b03x",
    erisim: '2026-12-25',
  },
  'araclar/leapmotor-b03x-pro': {
    ad: "Leapmotor International — B03X model sayfası (global)",
    url: "https://www.leapmotor.net/models/b03x",
    erisim: '2026-12-25',
    klasor: 'araclar/leapmotor-b03x',
  },
  'araclar/leapmotor-b03': {
    ad: "Leapmotor International — B03 model sayfası (global)",
    url: "https://www.leapmotor.net/models/b03",
    erisim: '2026-12-30',
  },
  'araclar/leapmotor-b03-pro': {
    ad: "Leapmotor International — B03 model sayfası (global)",
    url: "https://www.leapmotor.net/models/b03",
    erisim: '2026-12-30',
    klasor: 'araclar/leapmotor-b03',
  },
  'araclar/leapmotor-b05': {
    ad: "Leapmotor International — B05 model sayfası (global)",
    url: "https://www.leapmotor.net/models/b05",
    erisim: '2026-12-23',
  },
  'araclar/polestar-2': {
    ad: "Polestar UK — Polestar 2 model sayfası (Birleşik Krallık)",
    url: "https://www.polestar.com/uk/polestar-2/",
    erisim: '2026-12-25',
  },
  'araclar/polestar-2-standard-range': {
    ad: "Polestar UK — Polestar 2 model sayfası (Birleşik Krallık)",
    url: "https://www.polestar.com/uk/polestar-2/",
    erisim: '2026-12-25',
    klasor: 'araclar/polestar-2',
  },
  'araclar/polestar-2-dual-motor': {
    ad: "Polestar UK — Polestar 2 model sayfası (Birleşik Krallık)",
    url: "https://www.polestar.com/uk/polestar-2/",
    erisim: '2026-12-25',
    klasor: 'araclar/polestar-2',
  },
  'araclar/polestar-3': {
    ad: "Polestar UK — Polestar 3 model sayfası (Birleşik Krallık)",
    url: "https://www.polestar.com/uk/polestar-3/",
    erisim: '2026-12-24',
  },
  'araclar/polestar-4': {
    ad: "Polestar UK — Polestar 4 coupé model sayfası (Birleşik Krallık)",
    url: "https://www.polestar.com/uk/polestar-4-models/polestar-4-coupe/",
    erisim: '2026-12-23',
  },
  'araclar/polestar-5': {
    ad: "Polestar UK — Polestar 5 model sayfası (Birleşik Krallık)",
    url: "https://www.polestar.com/uk/polestar-5/",
    erisim: '2026-12-27',
  },
  'araclar/mg-im6': {
    ad: "MG Birleşik Krallık — MG IM6 model sayfası",
    url: "https://www.mg.co.uk/model/im6",
    erisim: '2026-12-24',
  },
  'araclar/mg-cyberster': {
    ad: "MG Birleşik Krallık — MG Cyberster model sayfası",
    url: "https://www.mg.co.uk/model/cyberster",
    erisim: '2026-12-24',
  },
  'araclar/mg4-ev-urban': {
    ad: "MG Birleşik Krallık — MG4 EV Urban model sayfası",
    url: "https://www.mg.co.uk/model/mg4-ev-urban",
    erisim: '2026-12-24',
  },
  'araclar/smart-1': {
    ad: "smart UK — smart #1 model sayfası (Birleşik Krallık)",
    url: "https://uk.smart.com/en/models/hashtag-one/",
    erisim: '2026-12-24',
  },
  'araclar/smart-3': {
    ad: "smart UK — smart #3 model sayfası (Birleşik Krallık)",
    url: "https://uk.smart.com/en/models/hashtag-three/",
    erisim: '2026-12-24',
  },
  'araclar/smart-5': {
    ad: "smart UK — smart #5 model sayfası (Birleşik Krallık)",
    url: "https://uk.smart.com/en/models/hashtag-five/",
    erisim: '2026-12-24',
  },
  'araclar/leapmotor-c10': {
    ad: "Leapmotor Global — C10 model sayfası",
    url: "https://www.leapmotor.net/models/c10",
    erisim: '2026-12-22',
  },
  'araclar/leapmotor-c10-promax-awd': {
    ad: "Leapmotor International — C10 ProMax AWD model sayfası (global)",
    url: "https://www.leapmotor.net/models/c10-promax-awd",
    erisim: '2026-12-30',
  },
  'araclar/mg-mg4': {
    ad: "MG Birleşik Krallık — MG4 EV model sayfası",
    url: "https://www.mg.co.uk/model/mg4-ev",
    erisim: '2026-12-22',
  },
  'araclar/kia-ev4': {
    ad: "Kia Birleşik Krallık — EV4 model sayfası",
    url: "https://www.kia.com/uk/new-cars/ev4/",
    erisim: '2026-12-23',
  },
  'araclar/kia-ev5': {
    ad: "Kia Birleşik Krallık — EV5 model sayfası",
    url: "https://www.kia.com/uk/new-cars/ev5/",
    erisim: '2026-12-23',
  },
  'araclar/mg-mgs5': {
    ad: "MG Birleşik Krallık — MGS5 EV broşürü (PDF, Temmuz 2026)",
    url: "https://media.mgmotor.eu/MGS5_EV_Brochure_Jul_2026.pdf",
    erisim: '2026-12-23',
  },
  // Broşürdeki görseller JPEG 2000 (tarayıcıda açılamıyor); fotoğraflar MG UK model sayfasından.
  'araclar/mg-im5': {
    ad: "MG Birleşik Krallık — MG IM5 model sayfası",
    url: "https://www.mg.co.uk/model/im5",
    erisim: '2026-12-23',
  },
  'araclar/mg-mgs6': {
    ad: "MG Birleşik Krallık — MGS6 EV model sayfası",
    url: "https://www.mg.co.uk/model/mgs6-ev",
    erisim: '2026-12-22',
  },
  'araclar/geely-ex2': {
    ad: "Geely Birleşik Krallık — EX2 model sayfası",
    url: "https://www.geelyauto.co.uk/models/geely-ex2",
    erisim: '2026-12-26',
  },
  'araclar/geely-ex2-pro': {
    ad: "Geely Birleşik Krallık — EX2 model sayfası",
    url: "https://www.geelyauto.co.uk/models/geely-ex2",
    erisim: '2026-12-26',
    klasor: 'araclar/geely-ex2',
  },
  'araclar/geely-ex5': {
    ad: "Geely Birleşik Krallık — EX5 model sayfası",
    url: "https://www.geelyauto.co.uk/models/geely-ex5",
    erisim: '2026-12-22',
  },
  'araclar/nio-et5': {
    ad: "NIO — ET5 model sayfası",
    url: "https://www.nio.com/et5",
    erisim: '2026-12-22',
  },
  'araclar/nio-et5t': {
    ad: "NIO — yeni ET5T model sayfası (global İngilizce site)",
    url: "https://www.nio.com/et5t",
    erisim: '2026-12-28',
  },
  'araclar/nio-et7': {
    ad: "NIO — ET7 model sayfası (global İngilizce site)",
    url: "https://www.nio.com/et7",
    erisim: '2026-12-29',
  },
  'araclar/nio-firefly': {
    ad: "firefly (NIO) — model sayfası (global İngilizce site)",
    url: "https://www.firefly.world/firefly",
    erisim: '2026-12-29',
  },
  'araclar/nio-onvo-l60': {
    ad: "ONVO (NIO'nun markası) — L60 model sayfası (Çin resmi sitesi)",
    url: "https://www.onvo.cn/l60",
    erisim: '2027-01-01',
  },
  'araclar/nio-onvo-l80': {
    ad: "ONVO (NIO'nun markası) — L80 model sayfası (Çin resmi sitesi)",
    url: "https://www.onvo.cn/l80",
    erisim: '2027-01-02',
  },
  'araclar/nio-onvo-l90': {
    ad: "ONVO (NIO'nun markası) — L90 model sayfası (Çin resmi sitesi)",
    url: "https://www.onvo.cn/l90",
    erisim: '2027-01-02',
  },
  'araclar/gac-aion-v': {
    ad: "GAC Avrupa — AION V model sayfası (Avrupa resmi sitesi)",
    url: "https://www.gacgroup.com/en-eu/suv/aion-v",
    erisim: '2027-01-02',
  },
  'araclar/gac-aion-ut': {
    ad: "GAC Avrupa — AION UT model sayfası (Avrupa resmi sitesi)",
    url: "https://www.gacgroup.com/en-eu/suv/aion-ut",
    erisim: '2027-01-02',
  },
  'araclar/nio-es9': {
    ad: "NIO — ES9 model sayfası (global İngilizce site)",
    url: "https://www.nio.com/es9",
    erisim: '2026-12-27',
  },
  'araclar/nio-es8': {
    ad: "NIO — ES8 model sayfası (global İngilizce site)",
    url: "https://www.nio.com/es8",
    erisim: '2026-12-27',
  },
  'araclar/nio-es6': {
    ad: "NIO — ES6 model sayfası (global İngilizce site)",
    url: "https://www.nio.com/es6",
    erisim: '2026-12-28',
  },
  'araclar/nio-ec6': {
    ad: "NIO — EC6 model sayfası (global İngilizce site)",
    url: "https://www.nio.com/ec6",
    erisim: '2026-12-28',
  },
  'araclar/omoda-5-ev': {
    ad: "OMODA & JAECOO İspanya — OMODA 5 model sayfası (EV görselleri) ve EV teknik özellikler sayfası",
    url: "https://www.omodajaecoo.es/modelos/omoda-5",
    erisim: '2026-12-29',
  },
  'araclar/jaecoo-5-ev': {
    ad: "OMODA & JAECOO İspanya — JAECOO 5 EV teknik özellikler sayfası ve JAECOO 5 model sayfası",
    url: "https://www.omodajaecoo.es/modelos/jaecoo-5/ev-ficha-tecnica",
    erisim: '2026-12-29',
  },
  'araclar/lynk-co-02': {
    ad: "Lynk & Co Almanya — 02 model sayfası",
    url: "https://www.lynkco.com/de-de/cars/02",
    erisim: '2026-12-30',
  },
  'araclar/xiaomi-su7': {
    ad: "Xiaomi EV — yeni nesil SU7 sayfası (Çin)",
    url: "https://www.xiaomiev.com/su7",
    erisim: '2026-12-22',
  },
  'araclar/xiaomi-yu7': {
    ad: "Xiaomi EV — YU7 sayfası (Çin)",
    url: "https://www.xiaomiev.com/yu7",
    erisim: '2026-12-22',
  },
  'araclar/volvo-ex90': {
    ad: "Volvo Birleşik Krallık — EX90 model sayfası",
    url: "https://www.volvocars.com/uk/cars/ex90-electric/",
    erisim: '2026-12-22',
  },
  'araclar/peugeot-e-308': {
    ad: "Peugeot Birleşik Krallık — E-308 model sayfası",
    url: "https://www.peugeot.co.uk/models/new-peugeot-308/electric.html",
    erisim: '2026-12-22',
  },
  'araclar/honda-e-ny1': {
    ad: "Honda Hollanda — e:Ny1 model sayfası",
    url: "https://www.honda.nl/cars/new/e-ny1-electric-suv/overview.html",
    erisim: '2026-12-22',
  },
  'araclar/toyota-bz4x': {
    ad: "Toyota Birleşik Krallık — bZ4X model sayfası",
    url: "https://www.toyota.co.uk/new-cars/bz4x",
    erisim: '2026-12-22',
  },
  'araclar/ford-mustang-mach-e': {
    ad: "Ford Birleşik Krallık — Mustang Mach-E model sayfası",
    url: "https://www.ford.co.uk/cars/mustang-mach-e",
    erisim: '2026-12-22',
  },
  'araclar/audi-q8-e-tron': {
    ad: "Audi (global) — Q8 SUV e-tron fotoğraf albümü",
    url: "https://www.audi.com/en/images/album/audi-q8-suv-e-tron-until-2025-2132",
    erisim: '2026-12-22',
  },
  'araclar/volkswagen-id3': {
    ad: "Volkswagen Birleşik Krallık — ID.3 Neo model sayfası",
    url: "https://www.volkswagen.co.uk/en/electric-and-hybrid/electric-cars/id3-neo.html",
    erisim: '2026-12-22',
  },
  // 22 Aralık 2026 (canlı oturum): katalogda temsili görselle duran modeller. EQE / EQB sayfalarında tek ve küçük (696 px) görsel var;
  // ID.4 ana görseli çocuğu dışarıda bırakacak şekilde araca kırpıldı.
  'araclar/tesla-model-s': {
    ad: 'Tesla Türkiye — Model S sayfası',
    url: 'https://www.tesla.com/tr_TR/models',
    erisim: '2026-12-22',
  },
  'araclar/bmw-i4': {
    ad: 'BMW Türkiye — BMW i4 eDrive40 Gran Coupé model sayfası',
    url: 'https://www.bmw.com.tr/tr/all-models/i-series/i4/i4-gran-coupe-2024-g26bev.html',
    erisim: '2026-12-22',
  },
  'araclar/audi-q4-e-tron': {
    ad: 'Audi Türkiye — Q4 SUV e-tron model sayfası',
    url: 'https://www.audi.com.tr/tr/modeller/q4-e-tron/q4-suv-e-tron/',
    erisim: '2026-12-22',
  },
  'araclar/volkswagen-id4': {
    ad: 'Volkswagen Türkiye — ID.4 model sayfası',
    url: 'https://binekarac.vw.com.tr/tr/modeller-fiyatlar/arac-modelleri/id4.html',
    erisim: '2026-12-22',
  },
  'araclar/mercedes-eqe': {
    ad: 'Mercedes-Benz Türkiye — EQE Sedan sayfası',
    url: 'https://www.mercedes-benz.com.tr/passengercars/models/saloon/eqe.html',
    erisim: '2026-12-22',
  },
  'araclar/mercedes-eqb': {
    ad: 'Mercedes-Benz Türkiye — EQB sayfası',
    url: 'https://www.mercedes-benz.com.tr/passengercars/models/suv/eqb.html',
    erisim: '2026-12-22',
  },
  // BMW i5: 22 Aralık 2026 — BMW Türkiye i5 "Bir bakışta" sayfasındaki görseller (`bmw.scene7.com`, 1600 px); ilk görsel
  // (2,3:1) araca göre 16:9 kırpıldı. Izgara yakın çekimi ve başka araç gösteren bağlantı görselleri seçilmedi.
  'araclar/bmw-i5': {
    ad: 'BMW Türkiye — BMW i5 Sedan "Bir bakışta" sayfası',
    url: 'https://www.bmw.com.tr/tr/all-models/bmw-i/i5/bir-bakista.html',
    erisim: '2026-12-22',
  },
  // Volvo EX60 / ES90: 22 Aralık 2026 — Volvo Türkiye model sayfalarındaki görseller (`?w=1600&format=jpg`, 16:9);
  // ön çapraz, yan, arka çapraz ve iç mekân / gösterge paneli. Kişili yaşam tarzı görselleri seçilmedi.
  'araclar/volvo-ex60': {
    ad: 'Volvo Cars Türkiye — EX60 model sayfası',
    url: 'https://www.volvocars.com/tr/cars/ex60-electric/',
    erisim: '2026-12-22',
  },
  'araclar/volvo-es90': {
    ad: 'Volvo Cars Türkiye — ES90 model sayfası',
    url: 'https://www.volvocars.com/tr/cars/es90-electric/',
    erisim: '2026-12-22',
  },
  // Ürünler (odak planı adım 45, 20 Aralık 2026): mağazada teknik kaynak olarak gösterilen Vestel'in Türkiye sitesindeki
  // EVC04 PDF'inden iki ürün görseli (PDF'te CMYK + saydamlık maskesi; beyaz zemine çizildi, kare kenar boşluğu eklendi).
  // 23 Aralık 2026 (site sahibinin kararı: ürün fotoğrafları da üreticinin her ülkedeki resmi sitesinden, önce Türkiye):
  'urunler/wallbox-pulsar-max': { ad: 'Wallbox — Pulsar Max ürün sayfası (Birleşik Krallık)', url: 'https://wallbox.com/en_uk/pulsar-max-ev-charger-socket', erisim: '2026-12-23' },
  'urunler/tesla-wall-connector': { kartKapla: true, ad: 'Tesla Türkiye — Evde Şarj (Wall Connector) sayfası', url: 'https://www.tesla.com/tr_TR/home-charging', erisim: '2026-12-23' },
  'urunler/easee-charge-core': { kartKapla: true, ad: 'Easee — Charge Core ürün sayfası (uluslararası)', url: 'https://easee.com/en/products/ev-chargers/charge-core/', erisim: '2026-12-23' },
  'urunler/zaptec-go-2': { ad: 'Zaptec — Zaptec Go 2 ürün sayfası (uluslararası)', url: 'https://www.zaptec.com/charging-solutions/home-charging/zaptec-go-2', erisim: '2026-12-23' },
  'urunler/juice-charger-me-3': { ad: 'Juice Technology — JUICE CHARGER me 3 unlimited ürün sayfası (İsviçre)', url: 'https://juice.world/en/products/juice-charger-me-3', erisim: '2026-12-23' },
  'urunler/juice-booster-3-air': { ad: 'Juice Technology — JUICE BOOSTER 3 air ürün sayfası (İsviçre)', url: 'https://juice.world/en/products/jb3air-basic-set', erisim: '2026-12-23' },
  'urunler/juice-booster-2': { ad: 'Juice Technology — JUICE BOOSTER 2 ürün sayfası (İsviçre)', url: 'https://juice.world/en/products/jb2-basic-set', erisim: '2026-12-23' },
  'urunler/juice-adaptor-tip2': { ad: 'Juice Technology — Tip 2 adaptörü ürün sayfası (İsviçre)', url: 'https://juice.world/en/products/adapter-typ2', erisim: '2026-12-23' },
  'urunler/juice-adaptor-cee16': { ad: 'Juice Technology — CEE16 / 400 V adaptörü ürün sayfası (İsviçre)', url: 'https://juice.world/en/products/adapter-cee16-rot', erisim: '2026-12-23' },
  'urunler/juice-adaptor-schuko': { ad: 'Juice Technology — Schuko adaptörü ürün sayfası (İsviçre)', url: 'https://juice.world/en/products/adapter-schuko', erisim: '2026-12-23' },
  'urunler/juice-uzatma-kablosu-5m': { ad: 'Juice Technology — uzatma kablosu 5 m ürün sayfası (İsviçre)', url: 'https://juice.world/en/products/verlangerungskabel-5m', erisim: '2026-12-23' },
  'urunler/juice-charger-me-3-stand': { ad: 'Juice Technology — JUICE CHARGER me 3 montaj seçenekleri sayfası (İsviçre)', url: 'https://juice.world/en/products/juice-charger-me-3-standfuss', erisim: '2026-12-23' },
  'urunler/wallbox-sarj-kablosu': { ad: 'Wallbox — Aksesuarlar sayfası (Birleşik Krallık)', url: 'https://wallbox.com/en_uk/accessories-vehicle-electric', erisim: '2026-12-23' },
  'urunler/wallbox-pedestal': { ad: 'Wallbox — Aksesuarlar sayfası (Birleşik Krallık)', url: 'https://wallbox.com/en_uk/accessories-vehicle-electric', erisim: '2026-12-23' },
  'urunler/wallbox-kablo-askisi': { ad: 'Wallbox — Aksesuarlar sayfası (Birleşik Krallık)', url: 'https://wallbox.com/en_uk/accessories-vehicle-electric', erisim: '2026-12-23' },
  'urunler/easee-sarj-kablosu': { ad: 'Easee — Charging Cable ürün sayfası (uluslararası)', url: 'https://easee.com/en/products/accessories/charging-cable/', erisim: '2026-12-23' },
  'urunler/easee-base': { ad: 'Easee — Easee Base ürün sayfası (uluslararası)', url: 'https://easee.com/en/products/accessories/base/', erisim: '2026-12-23' },
  'urunler/easee-u-hook': { ad: 'Easee — U-Hook ürün sayfası (uluslararası)', url: 'https://easee.com/en/products/accessories/u-hook/', erisim: '2026-12-23' },
  'urunler/zaptec-sarj-kablosu': { ad: 'Zaptec — şarj kablosu ürün sayfaları (uluslararası)', url: 'https://www.zaptec.com/accessories/charging-cable-5m-type-2-32a-3-fase', erisim: '2026-12-23' },
  'urunler/zaptec-chill-kablo-askisi': { ad: 'Zaptec — Zaptec Chill ürün sayfası (uluslararası)', url: 'https://www.zaptec.com/accessories/zaptec-chill-cableholder', erisim: '2026-12-23' },
  'urunler/sma-echarger-22': { ad: 'SMA — SMA eCharger ürün sayfası (uluslararası)', url: 'https://www.sma.de/en/products/e-mobility-charging-solutions/sma-echarger', erisim: '2026-12-23' },
  'urunler/sma-sunny-tripower-smart-energy': { ad: 'SMA — Sunny Tripower Smart Energy ürün sayfası (uluslararası)', url: 'https://www.sma.de/en/products/hybrid-inverters/sunny-tripower-smart-energy', erisim: '2026-12-23' },
  'urunler/huawei-sun2000-ktl-m1': { kartKapla: true, ad: 'Huawei FusionSolar — SUN2000-3–10KTL-M1 ürün sayfası (uluslararası)', url: 'https://solar.huawei.com/en/products/sun2000-3-4-5-6-8-10ktl-m1/', erisim: '2026-12-23' },
  'urunler/fronius-wattpilot-flex-home': { ad: 'Fronius International — Wattpilot Flex Home 11 C6 yardım merkezi ürün sayfası, "Productimage Fronius Wattpilot Flex Home" görseli (uluslararası)', url: 'https://www.fronius.com/en/help-center/solar-energy/products/e-mobility/wallbox/wattpilot-flex/wattpilot-flex-home-11-c6', erisim: '2026-12-25' },
  'urunler/fronius-wattpilot-flex-pro': { ad: 'Fronius International — Wattpilot Flex Pro 11 C6E yardım merkezi ürün sayfası, "Productimage Fronius Wattpilot Flex Pro" görseli (uluslararası; kareye beyaz kenarla tamamlandı)', url: 'https://www.fronius.com/en/help-center/solar-energy/products/e-mobility/wallbox/wattpilot-flex/wattpilot-flex-pro-11-c6e', erisim: '2026-12-26' },
  'urunler/fronius-symo-gen24-plus': { ad: 'Fronius International — Symo GEN24 10.0 Plus ürün sayfası (uluslararası; Fronius Türkiye sayfası uluslararası siteye yönleniyor)', url: 'https://www.fronius.com/en/help-center/solar-energy/products/solar-inverters/gen24/symo-gen24-plus/fronius-symo-gen24-10-0-plus', erisim: '2026-12-23' },
  'urunler/go-e-kablo-tip2-5m': { ad: 'go-e — resmi mağaza ürün sayfası, Tip 2 kablo Black Edition 5 m (Avusturya, uluslararası)', url: 'https://shop.go-e.com/en/ev-charging-cable/type-2-charging-cable-black-5-m/', erisim: '2026-12-25' },
  'urunler/go-e-kablo-tip2-tip1-5m': { ad: 'go-e — resmi mağaza ürün sayfası, Tip 2 → Tip 1 kablo 5 m (Avusturya, uluslararası)', url: 'https://shop.go-e.com/en/ev-charging-cable/type-2-to-type%201-charging-cable-7-4-kw-5-m-black/', erisim: '2026-12-25' },
  'urunler/go-e-adaptor-seti-gemini-flex-22': { ad: 'go-e — resmi mağaza ürün sayfası, adaptör seti Gemini flex 22 kW (Avusturya, uluslararası)', url: 'https://shop.go-e.com/en/adapters/adapter-set-gemini-flex-22-kw/', erisim: '2026-12-26' },
  'urunler/go-e-ikiz-standfuss-kablo-askili': { ad: 'go-e — resmi mağaza ürün sayfası, çift ayaklı stand MB kablo askılı (Avusturya, uluslararası)', url: 'https://shop.go-e.com/en/accessories/go-e-twin-pedestal-mb-anthracite-with-cable-holder/', erisim: '2026-12-27' },
  'urunler/go-e-tower-fbs-gemini': { ad: 'go-e — resmi mağaza ürün sayfası, Tower FBS Gemini şarj sütunu (Avusturya, uluslararası)', url: 'https://shop.go-e.com/en/accessories/go-e-tower-fbs-gemini/', erisim: '2026-12-27' },
  'urunler/go-e-tower-fbs-wall-gemini': { ad: 'go-e — resmi mağaza ürün sayfası, Tower FBS Wall Gemini duvar koruma kutusu (Avusturya, uluslararası)', url: 'https://shop.go-e.com/en/accessories/go-e-tower-fbs-wall-gemini/', erisim: '2026-12-28' },
  'urunler/go-e-tower-fbs-base': { ad: 'go-e — resmi mağaza ürün sayfası, Tower FBS Base zemin sütunu (Avusturya, uluslararası)', url: 'https://shop.go-e.com/en/accessories/go-e-tower-fbs-base/', erisim: '2026-12-28' },
  'urunler/go-e-kablo-askisi-standfuss-mb': { ad: 'go-e — resmi mağaza ürün sayfası, ayaklı stand MB için kablo askısı (Avusturya, uluslararası)', url: 'https://shop.go-e.com/en/accessories/cable-holder-pedestal-mb-anthracite/', erisim: '2026-12-30' },
  'urunler/go-e-taban-plakasi-standfuss-mb': { ad: 'go-e — resmi mağaza ürün sayfası, ayaklı stand MB için taban plakası (Avusturya, uluslararası)', url: 'https://shop.go-e.com/en/accessories/base-plate-pedestal-mb/', erisim: '2027-01-02' },
  'urunler/go-e-cati-standfuss-mb': { ad: 'go-e — resmi mağaza ürün sayfası, ayaklı stand MB için çatı (Avusturya, uluslararası)', url: 'https://shop.go-e.com/en/accessories/roof-top-pedestal-mb-anthracite/', erisim: '2027-01-02' },
  'urunler/go-e-stand-pro': { ad: 'go-e — resmi mağaza ürün sayfası, Stand PRO & CORE (Avusturya, uluslararası)', url: 'https://shop.go-e.com/en/accessories/go-e-stand-pro/', erisim: '2026-12-26' },
  'urunler/go-e-standfuss-kablo-askili': { ad: 'go-e — resmi mağaza ürün sayfası, ayaklı stand MB kablo askılı (Avusturya, uluslararası)', url: 'https://shop.go-e.com/en/accessories/pedestal-with-cable-holder-mb-anthracite/', erisim: '2026-12-26' },
  'urunler/sungrow-sh-t': { ad: 'Sungrow — SH5T–SH12T hibrit inverter ürün sayfası (Çin / uluslararası)', url: 'https://www.sungrowpower.com/en/products/residential-energy-storage-system/sht-5-6-8-10-12', erisim: '2026-12-27' },
  'urunler/sungrow-ac22e-01': { ad: 'Sungrow — AC22E-01 ürün sayfası (Çin / uluslararası)', url: 'https://www.sungrowpower.com/en/products/ev-charger/ac22-01', erisim: '2026-12-24' },
  'urunler/growatt-thor-s-ew1': { ad: 'Growatt — THOR 07/11/22AS-S-EW1 ürün sayfası (Çin / uluslararası)', url: 'https://en.growatt.com/products/thor-07-11-22as-s-ew1', erisim: '2026-12-25' },
  'urunler/foxess-a-series': { ad: 'Fox ESS İngiltere — EV şarj üniteleri sayfası, A Series ürün görselleri', url: 'https://fox-ess.uk/ev-chargers/', erisim: '2026-12-30' },
  'urunler/solax-smart-ev-charger-g2': { ad: 'SolaX Türkiye — Akıllı EV Şarj Cihazı G2 ürün sayfası, ürün görselleri (kablolu, soketli, ayaklı stand)', url: 'https://tr.solaxpower.com/products/smart-ev-charger-g2.html', erisim: '2027-01-01' },
  'urunler/foxess-a-lite': {
    ad: 'Fox ESS İngiltere — EV şarj üniteleri sayfası, A Lite ürün görseli (iki ünitenin yan yana fotoğrafından kırpıldı)',
    url: 'https://fox-ess.uk/ev-chargers/',
    erisim: '2026-12-30',
    ek: {
      onek: 'v',
      ad: 'Fox ESS — L MAX (A Lite) veri sayfası, ürün görseli (Çin / uluslararası, PDF, V1.3)',
      url: 'https://www.fox-ess.com/Public/Uploads/uploadfile/files/20260214/ENLMAXEVChargerDatasheetV1.320260121.pdf',
      erisim: '2026-12-30',
    },
  },
  'urunler/deye-sun-evse-eu-ac': { ad: 'Deye — Smart EV Charger ürün sayfası, ürün görselleri (Çin / uluslararası İngilizce site)', url: 'https://www.deyeinverter.com/product/ev-charger/ev-charger.html', erisim: '2026-12-29' },
  'urunler/sigen-ev-ac-charger-2': { ad: 'Sigenergy — ürün kategorisi sayfası, Sigen EV AC Charger 2 ürün görseli (uluslararası)', url: 'https://www.sigenergy.com/en/products-category-smart-ev-chargers', erisim: '2026-12-29' },
  'urunler/growatt-thor-ew1': { ad: 'Growatt — THOR 07/11/22AS-P-EW1 veri sayfası (Çin / uluslararası, PDF, Ekim 2026)', url: 'https://en.growatt.com/upload/file/THOR_07-22AS-P-EW1_Datasheet_EN_202610.pdf', erisim: '2026-12-24' },
  'urunler/goodwe-et-plus': { ad: 'GoodWe — ET PLUS+ Series ürün sayfası (uluslararası)', url: 'https://en.goodwe.com/et-plus-series-three-phase-hybrid-solar-inverter', erisim: '2026-12-24' },
  'urunler/goodwe-hca-g3': { ad: 'GoodWe — HCA G3 Series ürün sayfası (uluslararası)', url: 'https://en.goodwe.com/hca-g3', erisim: '2026-12-23' },
  'urunler/go-e-charger-gemini-flex-2': { ad: 'go-e — go-e Charger Gemini flex 2.0 ürün sayfası (Avusturya, uluslararası)', url: 'https://go-e.com/en/products/go-e-charger-gemini-flex-2-0', erisim: '2026-12-23' },
  'urunler/vestel-evc04': {
    ad: 'Vestel — EVC04 ürün dokümanı (PDF, statik.vestel.com.tr)',
    url: 'https://statik.vestel.com.tr/webfiles/20292743_k.pdf',
    erisim: '2026-12-20',
  },
  // 21 Aralık 2026 (adım 45): ABB Türkiye'nin Terra AC sayfasındaki Türkçe broşür PDF'inden (Kasım 2020) iki görsel:
  // ürün (kablolu sürüm; beyaz zemine kare kenar boşluğu eklendi) ve kapak görseli. PDF'teki görseller küçük (303 / 789 px).
  // Kişi odaklı görsel seçilmedi.
  'urunler/abb-terra-ac': {
    ad: 'ABB Türkiye — Terra AC duvar tipi şarj ünitesi broşürü, Kasım 2020 (PDF)',
    url: 'https://new.abb.com/docs/librariesprovider107/turkey/2020_11_elsp_terra_ac_wallbox_fy20_brosur_tr.pdf',
    erisim: '2026-12-21',
  },
  // 21 Aralık 2026 (adım 45): Huawei'nin Türkiye (FusionSolar Türkiye) SCharger ürün sayfasındaki görseller; ekranında kişi
  // görünen ana ürün görseli seçilmedi.
  'urunler/huawei-scharger': {
    kartKapla: true,
    ad: 'Huawei FusionSolar Türkiye — Akıllı Şarj Cihazı (SCharger-7KS-S0 / 22KT-S0) ürün sayfası',
    url: 'https://solar.huawei.com/tr/products/SCharger-7KS-S0-22KT-S0/',
    erisim: '2026-12-21',
  },
  // 21 Aralık 2026 (2. çalışma, adım 45): Schneider Electric Türkiye ürün sayfasındaki ürün görseli (download.se.com,
  // PB113589, 1500 px, beyaz zemin). 7 m kablonun (EVP1CNL32322) Türkiye sayfası yok ("Tüm Ürünler"e yönleniyor) → çizim kalır.
  // 24 Aralık 2026: EVlink Pro AC'nin Türkiye sayfası yok; Schneider Almanya ürün sayfasının ana görseli (download.se.com, 1500 px).
  'urunler/schneider-evlink-pro-ac-22': {
    ad: 'Schneider Electric Almanya — EVB3S22N41 EVlink Pro AC ürün sayfası',
    url: 'https://www.se.com/de/de/product/EVB3S22N41/pro-ac-wallbox-22kw-t2s-steckdose-6ma-ip55-ik10-nfc-rfid-reader/',
    erisim: '2026-12-24',
  },
  // 24 Aralık 2026 (2. çalışma): 7 m kablonun Schneider Almanya ürün sayfasındaki ana görsel de PB113589 (5 m kabloyla aynı
  // ürün fotoğrafı, download.se.com 1500 px) → aynı dosyalar kopyalandı.
  'urunler/schneider-evlink-kablo-7m': {
    ad: 'Schneider Electric Almanya — EVP1CNL32322 EVlink şarj kablosu 7 m ürün sayfası',
    url: 'https://www.se.com/de/de/product/EVP1CNL32322/evlink-ladekabel-t2t2-22kw3ph-32a-7m/',
    erisim: '2026-12-24',
  },
  'urunler/schneider-evlink-kablo-5m': {
    ad: 'Schneider Electric Türkiye — EVP1CNS32322 EVlink şarj kablosu 5 m ürün sayfası',
    url: 'https://www.se.com/tr/tr/product/EVP1CNS32322/',
    erisim: '2026-12-21',
  },
  // 15 Aralık 2026: Ford Türkiye model sayfalarındaki "Broşür" PDF'lerinden (görseller PDF'te JPEG 2000; yalnızca biçim
  // dönüştürüldü). Sürüm sayfaları (125 / 140 / 250 kW) aynı model fotoğraflarını paylaşır.
  ...fordSurumleri('ford-explorer', ['125', '140', '250'], {
    ad: 'Ford Türkiye — Explorer broşürü, Temmuz 2026 (PDF)',
    url: 'https://cdnepws.azureedge.net/getmedia/288d0025-f08d-483e-8e06-0cec68813575/Explorer-Brs-Temmuz-2026.pdf.aspx',
    erisim: '2026-12-15',
  }),
  ...fordSurumleri('ford-capri', ['125', '140', '250'], {
    ad: 'Ford Türkiye — Capri broşürü, Ağustos 2026 (PDF)',
    url: 'https://cdnepws.azureedge.net/getmedia/e065dbd7-f6ea-4c58-80ac-8e1434214545/Capri-Brs-Agustos-2026.pdf.aspx',
    erisim: '2026-12-15',
  }),
};

/** `araclar/<klasör>-<sürüm>` anahtarlarının hepsini aynı klasöre ve kaynağa bağlar. */
function fordSurumleri(klasor: string, surumler: string[], kaynak: FotoKaynagi): Record<string, FotoKaynagi> {
  return Object.fromEntries(surumler.map((s) => [`araclar/${klasor}-${s}`, { ...kaynak, klasor: `araclar/${klasor}` }]));
}

const DOSYALAR = import.meta.glob('../assets/fotograflar/*/*/*.{webp,jpg,jpeg,png}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

type Tur = 'araclar' | 'urunler';

/** Klasör → sıralı fotoğraflar (büyük + küçük eşleşmiş) */
const KLASORLER = (() => {
  const harita = new Map<string, { ad: string; buyuk?: string; kucuk?: string }[]>();
  for (const [yol, url] of Object.entries(DOSYALAR)) {
    const m = yol.match(/fotograflar\/(araclar|urunler)\/([^/]+)\/([^/]+?)(-k)?\.\w+$/);
    if (!m) continue;
    const [, tur, slug, ad, kucuk] = m;
    const anahtar = `${tur}/${slug}`;
    const liste = harita.get(anahtar) ?? [];
    let kayit = liste.find((x) => x.ad === ad);
    if (!kayit) {
      kayit = { ad };
      liste.push(kayit);
    }
    if (kucuk) kayit.kucuk = url;
    else kayit.buyuk = url;
    harita.set(anahtar, liste);
  }
  for (const liste of harita.values()) liste.sort((a, b) => a.ad.localeCompare(b.ad, 'en', { numeric: true }));
  return harita;
})();

/** Bu aracın / ürünün kaynağı yazılı en az bir fotoğrafı var mı? (`/araclar` "Yalnızca fotoğraflı" süzgeci) */
export function fotografiVar(tur: Tur, slug: string): boolean {
  const kaynak = FOTO_KAYNAKLARI[`${tur}/${slug}`];
  return !!kaynak && (KLASORLER.get(kaynak.klasor ?? `${tur}/${slug}`)?.length ?? 0) > 0;
}

/**
 * Bir aracın / ürünün fotoğrafları; kaynağı yazılmamışsa boş liste.
 * `baslik`: alt metin ve alt yazı (ör. "Renault Megane E-Tech"); birden fazla fotoğrafta sırası eklenir.
 */
/** Ürün kartında ilk fotoğraf kutuyu doldurmalı mı (bkz. `FotoKaynagi.kartKapla`). */
export function kartKapla(tur: Tur, slug: string): boolean {
  return FOTO_KAYNAKLARI[`${tur}/${slug}`]?.kartKapla === true;
}

export function fotograflar(tur: Tur, slug: string, baslik: string): Foto[] {
  const anahtar = `${tur}/${slug}`;
  const kaynak = FOTO_KAYNAKLARI[anahtar];
  const liste = KLASORLER.get(kaynak?.klasor ?? anahtar);
  if (!kaynak || !liste) return [];
  const kaynagi = (ad: string) =>
    /^\d/.test(ad) ? kaynak : kaynak.ek && ad.startsWith(kaynak.ek.onek) ? kaynak.ek : undefined;
  return liste
    .filter((x) => (x.buyuk || x.kucuk) && kaynagi(x.ad))
    .map((x, i, tum) => {
      const k = kaynagi(x.ad)!;
      return {
        src: (x.buyuk ?? x.kucuk)!,
        kucuk: x.kucuk ?? x.buyuk,
        alt: tum.length > 1 ? `${baslik} (${i + 1}/${tum.length})` : baslik,
        aciklama: baslik,
        kaynak: { ad: k.ad, url: k.url },
      };
    });
}

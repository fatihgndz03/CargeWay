/**
 * F adım 8 (30 Kasım 2026): araç detay sayfaları için kaynaklı teknik bilgi.
 * Yalnızca üreticinin (ya da Türkiye distribütörünün) sayfası / broşürü / kullanım kılavuzunda yazanlar;
 * kaynakların nasıl okunduğu docs/arac-3d-plan.md → Deneme günlüğünde.
 * Bu dosya yalnızca tembel yüklenen detay sayfasında kullanılır (ana paket büyümesin).
 */
import type { VeriDili } from '../i18n';
import { MARKALAR } from './araclar';

/** Üç dilde kısa metin (kaynak notları için). */
export type Ceviri = Record<VeriDili, string>;

/** Çekiş türü — 3D sahnedeki yerleşim varyantlarıyla aynı adlar (src/arac3d/bilesenler.ts → Cekis). */
export type AracCekis = 'arka' | 'on' | 'dortCeker';
/** Şarj soketi yeri (araca göre, sürücü solda) — 3D sahnedeki SoketYeri ile aynı adlar. */
export type AracSoketYeri = 'arkaSol' | 'arkaSag' | 'onSol' | 'onSag';
/** Kaynakla desteklenebilen alanlar. */
export type AracAlani = 'motorSayisi' | 'cekis' | 'bataryaKwh' | 'acKw' | 'dcKw' | 'soket' | 'soketYeri' | 'menzilKm' | 'kasa';
/** Kasa tipi — yalnızca üreticinin kaynağı açıkça söylüyorsa (ör. model sayfasında "SUV"); görünüşten çıkarım yazılmaz. */
export type AracKasa = 'suv' | 'sedan' | 'hatchback' | 'station' | 'coupe' | 'mpv' | 'pickup' | 'van';
export const ARAC_KASALARI: AracKasa[] = ['suv', 'sedan', 'hatchback', 'station', 'coupe', 'mpv', 'pickup', 'van'];
/** Menzil ölçüm standardı (kaynakta yazan); standartlar birbiriyle karşılaştırılamaz, değer hep standardıyla gösterilir. */
export type MenzilOlcumu = 'WLTP' | 'CLTC' | 'EPA' | 'NEDC';

export interface AracKaynagi {
  /** Kaynağın adı (üretici sayfası / broşür / kullanım kılavuzu). */
  ad: string;
  /** Üreticinin (ya da Türkiye distribütörünün) kendi adresi. */
  url: string;
  /** Belgenin üzerinde yazan düzenleme tarihi (YYYY-AA-GG; belgede yalnızca ay varsa YYYY-AA); belgede tarih yoksa boş. */
  tarih?: string;
  /** Bizim kaynağı okuduğumuz tarih (YYYY-AA-GG). */
  erisim: string;
  /** Bu kaynaktan alınan alanlar. */
  alanlar: AracAlani[];
}

/**
 * Araca özel teknik bilgi. KURAL (docs/arac-3d-plan.md): her değer yalnızca üretici kaynağından,
 * kaynak + tarih ile; kaynakta yoksa alan BOŞ bırakılır — tahmin, ortalama ya da başka siteden değer yazılmaz.
 */
export interface AracDetayi {
  /** src/data/araclar.ts → MARKALAR slug'ı */
  marka: string;
  /** src/data/araclar.ts → MODELLER içindeki model adı */
  model: string;
  /** Adres: /araclar/:slug */
  slug: string;
  /**
   * Sayfada gösterilen model adı, katalog adı kaynakta olmayan bir iddia içeriyorsa (ör. "RWD", "Twin").
   * Yoksa `model` kullanılır.
   */
  gorunenModel?: string;
  motorSayisi?: number;
  cekis?: AracCekis;
  /** Batarya kapasitesi (kWh). */
  bataryaKwh?: number;
  /** Kaynakta brüt/net belirtilmişse. */
  bataryaTuru?: 'net' | 'brut';
  /** En yüksek AC şarj gücü (kW). Donanım paketine göre değişiyorsa her paket için bir değer. */
  acKw?: number[];
  /** En yüksek DC şarj gücü (kW). */
  dcKw?: number;
  /** Soket türü, kaynaktaki adıyla (ör. "Tip 2 / CCS2"). */
  soket?: string;
  soketYeri?: AracSoketYeri;
  /**
   * Menzil (km) ve ölçüm standardı (site sahibinin kararı, 28 Aralık 2026: menzil ve kasa tipi doldurulsun). Yalnızca
   * üreticinin resmi kaynağından; aynı sürümün değeri (sürüme göre değişiyorsa sayfadaki sürüm); standart yazmıyorsa boş.
   */
  menzilKm?: number;
  menzilOlcumu?: MenzilOlcumu;
  kasa?: AracKasa;
  kaynaklar: AracKaynagi[];
  /** Kaynağa dair açıklamalar (hangi pakete ait, kaynakta ne yok vb.). */
  notlar?: Ceviri[];
  /**
   * YALNIZCA üreticinin resmi YouTube kanalındaki video (kimliği, ör. "dQw4w9WgXcQ" biçiminde 11 karakter).
   * Sayfada tıklanınca youtube-nocookie.com'dan yüklenir. Kanalın resmî olduğu doğrulanmadan eklenmez.
   */
  video?: { id: string; baslik: string; kanal: string };
  /**
   * Aynı modelin farklı sürüm sayfaları (ör. Ford Explorer 125 / 140 / 250 kW) aynı anahtarı taşır; araç sayfasında
   * "Diğer sürümler" bağlantıları buradan çıkar (odak planı adım 33, 16 Aralık 2026).
   */
  surumGrubu?: string;
}

/**
 * Araç detay sayfasının uzun metinleri (kısa etiketler messages.ts → aracDetay).
 * Ana paket büyümesin diye burada: bu dosya yalnızca detay / deneme sayfasıyla yüklenir.
 */
export const DETAY_METINLERI: Record<VeriDili, Record<'bilgiAciklama' | 'uc3dAciklama' | 'yerlesimKaynakli' | 'yerlesimGenel' | 'wallboxAc' | 'wallboxAcYok' | 'videoAciklama' | 'akisSurus' | 'akisAc' | 'akisDc' | 'akisKaynak', string>> = {
  tr: {
    bilgiAciklama:
      'Yalnızca üreticinin kendi kaynağında yazan değerler. Kaynakta olmayan alanı boş bırakıyoruz.',
    uc3dAciklama:
      'Aşağıdaki araç markasız, temsili bir modeldir; bu aracın görünümünü ya da parçalarını birebir göstermez. Elektrikli araçlardaki sistemler benzer prensiple çalışır.',
    yerlesimKaynakli:
      'Yerleşim kaynaktaki bilgiye göre seçildi: {ozellik}. Parçaların konumu ve boyutu temsilidir.',
    yerlesimGenel:
      'Kaynakta çekiş türü ve soket yeri birlikte yer almadığı için eksik olan kısım genel bir yerleşimle gösteriliyor.',
    wallboxAc:
      "Üretici kaynağına göre bu araç AC ile en fazla {kw} şarj olur. Wallbox'ın gücü bunun üstündeyse araç yine bu sınırda şarj olur. Uygun gücü evinizin elektrik altyapısı da (tek faz / üç faz, sigorta) belirler.",
    wallboxAcYok:
      "Bu aracın AC şarj gücü üretici kaynağında yok. Uygun wallbox gücü, aracın AC şarj sınırına ve evinizin elektrik altyapısına (tek faz / üç faz, sigorta) bağlıdır; kurulum firması bunları birlikte değerlendirir.",
    videoAciklama:
      "Video, yalnızca oynat düğmesine bastığınızda YouTube'un gizlilik geliştirilmiş modundan (youtube-nocookie.com) yüklenir.",
    akisSurus: '{ad} için üretici kaynağında: {deger}.',
    akisAc: '{ad}, üretici kaynağına göre AC ile en fazla {kw} şarj olur. Daha güçlü bir wallbox bu sınırı aşmaz.',
    akisDc: '{ad}, üretici kaynağına göre DC ile en fazla {kw} şarj olur. Bu en yüksek değerdir; batarya doldukça ve istasyona göre güç düşer.',
    akisKaynak: 'Kaynak: {kaynak}',
  },
  en: {
    bilgiAciklama:
      "Only values stated in the manufacturer's own source. Fields the source does not cover are left blank.",
    uc3dAciklama:
      "The car below is an unbranded, representative model; it does not depict this vehicle's design or parts exactly. Systems in electric cars work on similar principles.",
    yerlesimKaynakli:
      'Layout chosen from the source: {ozellik}. Part positions and sizes are representative.',
    yerlesimGenel:
      'The source does not give both the drive layout and the charge port location, so the missing part is shown with a generic layout.',
    wallboxAc:
      "According to the manufacturer's source, this car charges at up to {kw} on AC. A more powerful wallbox will still charge it at this limit. Your home's electrical supply (single / three phase, fuses) also determines the right power.",
    wallboxAcYok:
      "This car's AC charging power is not in the manufacturer's source. The right wallbox power depends on the car's AC limit and your home's electrical supply (single / three phase, fuses); the installer assesses both together.",
    videoAciklama:
      "The video loads from YouTube's privacy-enhanced mode (youtube-nocookie.com) only when you press play.",
    akisSurus: "The manufacturer's source for the {ad} states: {deger}.",
    akisAc: "According to the manufacturer's source, the {ad} charges at up to {kw} on AC. A more powerful wallbox won't exceed this limit.",
    akisDc: "According to the manufacturer's source, the {ad} charges at up to {kw} on DC. This is the peak value; power drops as the battery fills and depends on the station.",
    akisKaynak: 'Source: {kaynak}',
  },
  az: {
    bilgiAciklama:
      'Yalnız istehsalçının öz mənbəyində yazılan dəyərlər. Mənbədə olmayan sahəni boş saxlayırıq.',
    uc3dAciklama:
      'Aşağıdakı avtomobil markasız, təmsili modeldir; bu avtomobilin görünüşünü və ya hissələrini olduğu kimi göstərmir. Elektrik avtomobillərindəki sistemlər oxşar prinsiplə işləyir.',
    yerlesimKaynakli:
      'Yerləşmə mənbədəki məlumata görə seçildi: {ozellik}. Hissələrin yeri və ölçüsü təmsilidir.',
    yerlesimGenel:
      'Mənbədə çəkiş növü və soketin yeri birlikdə olmadığı üçün çatışmayan hissə ümumi yerləşmə ilə göstərilir.',
    wallboxAc:
      'İstehsalçının mənbəyinə görə bu avtomobil AC ilə ən çox {kw} şarj olur. Wallbox-un gücü bundan yüksəkdirsə, avtomobil yenə bu həddə şarj olur. Uyğun gücü evinizin elektrik təchizatı da (bir faza / üç faza, qoruyucu) müəyyən edir.',
    wallboxAcYok:
      'Bu avtomobilin AC şarj gücü istehsalçının mənbəyində yoxdur. Uyğun wallbox gücü avtomobilin AC həddindən və evinizin elektrik təchizatından (bir faza / üç faza, qoruyucu) asılıdır; quraşdırma şirkəti bunları birlikdə qiymətləndirir.',
    videoAciklama:
      "Video yalnız oynat düyməsinə basdığınız zaman YouTube-un məxfiliyi gücləndirilmiş rejimindən (youtube-nocookie.com) yüklənir.",
    akisSurus: '{ad} üçün istehsalçının mənbəyində: {deger}.',
    akisAc: 'İstehsalçının mənbəyinə görə {ad} AC ilə ən çox {kw} şarj olur. Daha güclü wallbox bu həddi aşmır.',
    akisDc: 'İstehsalçının mənbəyinə görə {ad} DC ilə ən çox {kw} şarj olur. Bu ən yüksək dəyərdir; batareya doldukca və stansiyadan asılı olaraq güc azalır.',
    akisKaynak: 'Mənbə: {kaynak}',
  },
};

/**
 * 15 Aralık 2026: Ford Explorer ve Capri (elektrikli). Kaynak: Ford Türkiye model sayfasındaki "Teknik Föy" / "Teknik
 * Broşür" PDF'i (Ağustos 2026), "Teknik Özellikler" tablosu sayfa görüntüsü olarak okundu. Föyde motor gücüne göre
 * sütunlar var (125 / 140 / 250 kW); batarya ve DC gücü sütuna göre değiştiği için her güç ayrı sayfa.
 * Föyde AC gücü (yalnızca %0–100 süresi), çekiş, motor sayısı ve soket türü yok → boş.
 */
type FordModel = 'Explorer' | 'Capri';
const FORD_FOY: Record<FordModel, { url: string; sayfa: string; sutunlar: Record<string, string> }> = {
  Explorer: {
    url: 'https://cdnepws.azureedge.net/getmedia/4ac5a6df-b3fe-4f9b-9a94-9a6f4664cada/explorer-teknikfoy-agustos-2026.pdf.aspx',
    sayfa: 'https://www.ford.com.tr/ford-store-araclar/elektrikli-explorer',
    sutunlar: { '125': '"EXPLORER PREMIUM 125 kW"', '140': '"EXPLORER SELECT 140 kW" ve "EXPLORER PREMIUM 140 kW"', '250': '"EXPLORER PREMIUM 250 kW"' },
  },
  Capri: {
    url: 'https://cdnepws.azureedge.net/getmedia/ad3eef45-1546-4e27-876a-a8fcec18394a/capri-teknikfoy-agustos-2026_1.pdf.aspx',
    sayfa: 'https://www.ford.com.tr/ford-store-araclar/elektrikli-capri',
    sutunlar: { '125': '"CAPRI PREMIUM 125 kW"', '140': '"CAPRI PREMIUM 140 kW"', '250': '"CAPRI PREMIUM 250 kW"' },
  },
};

function fordSurumu(model: FordModel, guc: '125' | '140' | '250', bataryaKwh: number, dcKw: number, acSure: string): AracDetayi {
  const foy = FORD_FOY[model];
  const sutun = foy.sutunlar[guc];
  const sutunEn = sutun.replace(' ve ', ' and ');
  const sutunAz = sutun.replace(' ve ', ' və ');
  const acSureEn = acSure.replace('saat', 'h').replace('dakika', 'min');
  const acSureAz = acSure.replace('dakika', 'dəqiqə');
  return {
    marka: 'ford',
    model: `${model} ${guc} kW`,
    slug: `ford-${model.toLowerCase()}-${guc}`,
    surumGrubu: `ford-${model.toLowerCase()}`,
    bataryaKwh,
    bataryaTuru: 'net',
    dcKw,
    kaynaklar: [
      {
        ad: `Ford Türkiye — ${model} teknik föy, Ağustos 2026 (PDF)`,
        url: foy.url,
        tarih: '2026-08',
        erisim: '2026-12-15',
        alanlar: ['bataryaKwh', 'dcKw'],
      },
      { ad: `Ford Türkiye — elektrikli ${model} model sayfası`, url: foy.sayfa, erisim: '2026-12-15', alanlar: [] },
    ],
    notlar: [
      {
        tr: `Değerler teknik föyün "Teknik Özellikler" tablosundaki ${sutun} sütunundan: "Net Batarya Kapasitesi, kWh ${bataryaKwh}", "Maksimum DC şarj kapasitesi, kW ${dcKw}". Föyde aracın AC şarj gücü yazmıyor (yalnızca "%0'dan %100'e dolum süresi ${acSure}"); bu yüzden AC gücü, ev şarj süresi ve AC'ye göre ünite önerisi boş. Çekiş, motor sayısı ve soket türü de föyde yok. Föy, model sayfasındaki bağlantıdan açıldı.`,
        en: `Values are from the ${sutunEn} column of the sheet's "Technical specifications" table: "Net battery capacity, kWh ${bataryaKwh}", "Maximum DC charging capacity, kW ${dcKw}". The sheet does not state the car's AC charging power (only "0–100% charging time ${acSureEn}"), so AC power, home charging time and AC-based charger suggestions are blank. Drive layout, motor count and connector type are not in the sheet either. The sheet was opened from the link on the model page.`,
        az: `Dəyərlər texniki vərəqin "Texniki xüsusiyyətlər" cədvəlindəki ${sutunAz} sütunundandır: "Xalis batareya tutumu, kWh ${bataryaKwh}", "Maksimum DC şarj tutumu, kW ${dcKw}". Vərəqdə avtomobilin AC şarj gücü yazılmayıb (yalnız "%0-dan %100-ə dolma müddəti ${acSureAz}"); buna görə AC gücü, evdə şarj müddəti və AC-yə görə cihaz təklifi boşdur. Çəkiş, mühərrik sayı və soket növü də vərəqdə yoxdur. Vərəq model səhifəsindəki keçiddən açıldı.`,
      },
    ],
  };
}

export const ARAC_DETAYLARI: AracDetayi[] = [
  {
    marka: "togg",
    model: "T10X V2 RWD",
    slug: "togg-t10x-v2",
    surumGrubu: "togg-t10x",
    cekis: "arka",
    bataryaKwh: 89.6,
    bataryaTuru: "brut",
    acKw: [11],
    dcKw: 180,
    menzilKm: 523,
    menzilOlcumu: "WLTP",
    kaynaklar: [
      {
        ad: "Togg — T10X katalog (Teknik Veriler)",
        url: "https://trumore-cdn.togg.cloud/ToggT10XKatalog.pdf",
        tarih: "2026-06-15",
        erisim: "2026-12-08",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Togg Medya Merkezi — T10X (V2 teknik bilgileri)",
        url: "https://mediacenter.togg.com.tr/t10x",
        erisim: "2026-11-30",
        alanlar: ["dcKw"],
      },
      {
        ad: "Togg — T10X ürün sayfası",
        url: "https://www.togg.com.tr/en/t10x",
        erisim: "2026-11-30",
        alanlar: ["dcKw"],
      },
      {
        ad: "Togg — T10X katalog (Teknik Veriler, menzil)",
        url: "https://trumore-cdn.togg.cloud/ToggT10XKatalog.pdf",
        tarih: "2026-06-15",
        erisim: "2026-12-30",
        alanlar: ["menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Değerler katalogdaki \"V2 RWD Uzun Menzil\" sütununa ait; çekiş aynı satırda \"Arkadan itiş\". Katalogun diğer sütunları: \"V1 RWD Standart Menzil\" (52,4 kWh), \"V1 RWD Uzun Menzil\" ve \"V2 4More Obsidiyen\" (ayrı sayfada). Batarya değeri katalog dipnotuna göre brüt. AC değeri \"Dahili AC Şarj (OBC) Gücü\" satırı; katalogun şarj bölümündeki \"22 kW\" ve ürün sayfasındaki \"22kW AC\" ifadesi Trugo şarj ağının kapasitesiyle birlikte geçtiği için aracın AC sınırı olarak kullanılmadı. DC değeri %20–80 şarj süresi satırının koşulu (\"DC (180 kW)\") ve \"Maksimum seviyelerdir\" notlu \"180 kW\". Motor sayısı, soket türü ve yeri katalogda yok. Menzil: katalogun \"Karma Menzil (km’ye varan) (WLTP)\" satırında \"V2 RWD Uzun Menzil\" sütunu 523 km (30 Aralık 2026 okuması).",
        en: "Values are from the catalogue's \"V2 RWD Long Range\" column; the same column gives the drive as \"rear-wheel drive\". The other columns are \"V1 RWD Standard Range\" (52.4 kWh), \"V1 RWD Long Range\" and \"V2 4More Obsidiyen\" (separate page). The battery figure is gross, per the catalogue footnote. The AC figure is the \"on-board AC charger (OBC) power\" row; the \"22 kW\" in the catalogue's charging section and \"22kW AC\" on the product page appear alongside the Trugo charging network, so they are not used as the car's AC limit. The DC figure is the condition of the 20–80% charging-time row (\"DC (180 kW)\") and the \"180 kW\" marked \"maximum levels\". Motor count, connector type and port location are not in the catalogue. Range: 523 km in the \"V2 RWD Long Range\" column of the catalogue's \"combined range (up to, km) (WLTP)\" row (read 30 December 2026).",
        az: "Dəyərlər kataloqdakı \"V2 RWD Uzun Menzil\" sütununa aiddir; çəkiş eyni sütunda \"Arxa çəkiş\" kimi verilib. Kataloqun digər sütunları: \"V1 RWD Standart Menzil\" (52,4 kWh), \"V1 RWD Uzun Menzil\" və \"V2 4More Obsidiyen\" (ayrı səhifədə). Batareya dəyəri kataloqun qeydinə görə brütdür. AC dəyəri \"Daxili AC şarj (OBC) gücü\" sətiridir; kataloqun şarj bölməsindəki \"22 kW\" və məhsul səhifəsindəki \"22kW AC\" ifadəsi Trugo şarj şəbəkəsinin tutumu ilə birlikdə keçdiyi üçün avtomobilin AC həddi kimi istifadə olunmayıb. DC dəyəri %20–80 şarj müddəti sətirinin şərti (\"DC (180 kW)\") və \"Maksimum səviyyələrdir\" qeydli \"180 kW\"-dır. Mühərrik sayı, soket növü və yeri kataloqda yoxdur. Məsafə: kataloqun \"Qarışıq məsafə (km-ə qədər) (WLTP)\" sətirində \"V2 RWD Uzun Menzil\" sütunu 523 km (30 dekabr 2026 oxunuşu).",
      },
    ],
  },
  {
    marka: "togg",
    model: "T10X AWD",
    gorunenModel: "T10X V2 4More",
    slug: "togg-t10x-4more",
    surumGrubu: "togg-t10x",
    cekis: "dortCeker",
    bataryaKwh: 89.6,
    bataryaTuru: "brut",
    acKw: [11],
    dcKw: 180,
    menzilKm: 468,
    menzilOlcumu: "WLTP",
    kaynaklar: [
      {
        ad: "Togg — T10X katalog (Teknik Veriler)",
        url: "https://trumore-cdn.togg.cloud/ToggT10XKatalog.pdf",
        tarih: "2026-06-15",
        erisim: "2026-12-08",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Togg — T10X katalog (Teknik Veriler, menzil)",
        url: "https://trumore-cdn.togg.cloud/ToggT10XKatalog.pdf",
        tarih: "2026-06-15",
        erisim: "2026-12-30",
        alanlar: ["menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Değerler katalogdaki \"V2 4More Obsidiyen\" sütununa ait; \"Çekiş sistemi\" satırında \"4 tekerden çekiş\" yazıyor. Batarya değeri katalog dipnotuna göre brüt. AC değeri \"Dahili AC Şarj (OBC) Gücü\" satırı; DC değeri %20–80 şarj süresi satırının koşulu (\"DC (180 kW)\") ve \"Maksimum seviyelerdir\" notlu \"180 kW\". Katalogda motor sayısını veren bir satır yok; 3D görünümdeki iki motor dört tekerden çekişin temsili yerleşimidir. Soket türü ve yeri katalogda yok. Eski kataloğumuzdaki \"T10X AWD\" adı kaynakta geçmediği için başlıkta katalogdaki sürüm adı kullanılıyor. Menzil: katalogun \"Karma Menzil (km’ye varan) (WLTP)\" satırında \"V2 4More Obsidiyen\" sütunu 468 km (30 Aralık 2026 okuması).",
        en: "Values are from the catalogue's \"V2 4More Obsidiyen\" column; the \"drive system\" row says \"all-wheel drive\". The battery figure is gross, per the catalogue footnote. The AC figure is the \"on-board AC charger (OBC) power\" row; the DC figure is the condition of the 20–80% charging-time row (\"DC (180 kW)\") and the \"180 kW\" marked \"maximum levels\". No row in the catalogue gives the motor count; the two motors in the 3D view are a representative all-wheel-drive layout. Connector type and port location are not in the catalogue. Our earlier catalogue name \"T10X AWD\" does not appear in the source, so the title uses the catalogue's version name. Range: 468 km in the \"V2 4More Obsidiyen\" column of the catalogue's \"combined range (up to, km) (WLTP)\" row (read 30 December 2026).",
        az: "Dəyərlər kataloqdakı \"V2 4More Obsidiyen\" sütununa aiddir; \"Çəkiş sistemi\" sətirində \"dörd təkər çəkişi\" yazılıb. Batareya dəyəri kataloqun qeydinə görə brütdür. AC dəyəri \"Daxili AC şarj (OBC) gücü\" sətiridir; DC dəyəri %20–80 şarj müddəti sətirinin şərti (\"DC (180 kW)\") və \"Maksimum səviyyələrdir\" qeydli \"180 kW\"-dır. Kataloqda mühərrik sayını verən sətir yoxdur; 3D görünüşdəki iki mühərrik dörd təkər çəkişinin təmsili yerləşməsidir. Soket növü və yeri kataloqda yoxdur. Köhnə kataloqumuzdakı \"T10X AWD\" adı mənbədə keçmədiyi üçün başlıqda kataloqdakı versiya adı istifadə olunur. Məsafə: kataloqun \"Qarışıq məsafə (km-ə qədər) (WLTP)\" sətirində \"V2 4More Obsidiyen\" sütunu 468 km (30 dekabr 2026 oxunuşu).",
      },
    ],
  },
  {
    marka: "togg",
    model: "T10F",
    slug: "togg-t10f",
    bataryaKwh: 89.6,
    bataryaTuru: "brut",
    acKw: [11],
    dcKw: 180,
    kaynaklar: [
      {
        ad: "Togg — T10F katalog (Teknik Veriler)",
        url: "https://trumore-cdn.togg.cloud/ToggT10FKatalog.pdf",
        tarih: "2026-10-21",
        erisim: "2026-12-08",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Togg — T10F ürün sayfası",
        url: "https://www.togg.com.tr/t10f",
        erisim: "2026-12-08",
        alanlar: ["dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Katalogda dört sürüm var: \"V1 RWD Standart Menzil\", \"V1 RWD Uzun Menzil\", \"V2 RWD Uzun Menzil\" ve \"V2 4More\". Batarya değeri uzun menzilli üç sürüme ait (katalog dipnotuna göre brüt); Standart Menzil sürümünde 52,4 kWh (brüt). \"Dahili AC Şarj (OBC) Gücü\" dört sürümde de 11 kW. DC değeri katalogda \"180 kW DC\" olarak ve \"Maksimum seviyelerdir\" notuyla geçiyor; %20–80 şarj süresi satırının koşulu da 180 kW. Çekiş sürüme göre değiştiği (üç sürümde arkadan itiş, V2 4More'da dört tekerden çekiş) için boş; motor sayısı tabloda, soket türü ve yeri katalogda yok.",
        en: "The catalogue lists four versions: \"V1 RWD Standard Range\", \"V1 RWD Long Range\", \"V2 RWD Long Range\" and \"V2 4More\". The battery figure is for the three long-range versions (gross, per the catalogue footnote); the Standard Range version has 52.4 kWh (gross). The \"on-board AC charger (OBC) power\" is 11 kW on all four. The DC figure appears in the catalogue as \"180 kW DC\" with the note \"maximum levels\"; the 20–80% charging-time row also uses 180 kW. The drive layout varies by version (rear-wheel drive on three, all-wheel drive on the V2 4More), so it is blank; the motor count is not in the table, and the connector type and port location are not in the catalogue.",
        az: "Kataloqda dörd versiya var: \"V1 RWD Standart Menzil\", \"V1 RWD Uzun Menzil\", \"V2 RWD Uzun Menzil\" və \"V2 4More\". Batareya dəyəri uzun menzilli üç versiyaya aiddir (kataloqun qeydinə görə brüt); Standart Menzil versiyasında 52,4 kWh (brüt). \"Daxili AC şarj (OBC) gücü\" dörd versiyada da 11 kW-dır. DC dəyəri kataloqda \"180 kW DC\" kimi və \"Maksimum səviyyələrdir\" qeydi ilə keçir; %20–80 şarj müddəti sətirinin şərti də 180 kW-dır. Çəkiş versiyaya görə dəyişdiyi üçün (üç versiyada arxa çəkiş, V2 4More-da dörd təkər çəkişi) boşdur; mühərrik sayı cədvəldə, soket növü və yeri kataloqda yoxdur.",
      },
    ],
  },
  {
    marka: "tesla",
    model: "Model Y Long Range",
    // Kaynak (kılavuz) tüm Model Y'ler için; katalogdaki "Long Range" kaynakta geçmiyor (adım 16 kuralı)
    gorunenModel: "Model Y",
    slug: "tesla-model-y",
    menzilKm: 534,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    cekis: "arka",
    dcKw: 175,
    soketYeri: "arkaSol",
    kaynaklar: [
      {
        ad: "Tesla Türkiye — Model Y sayfası (“Elektrikli Orta Boyutlu SUV”; Model Y Özellikleri, Arkadan Çekiş: Menzil (WLTP) 534 km)",
        url: "https://www.tesla.com/tr_TR/modely",
        erisim: "2026-12-29",
        alanlar: ["menzilKm", "kasa"],
      },
      {
        ad: "Tesla Türkiye — Model Y sayfası, “Model Y Özellikleri” (Arkadan Çekiş)",
        url: "https://www.tesla.com/tr_TR/modely",
        erisim: "2026-12-21",
        alanlar: ["cekis", "dcKw"],
      },
      {
        ad: "Tesla — Model Y kullanıcı kılavuzu (Türkçe), Şarj Talimatları",
        url: "https://www.tesla.com/ownersmanual/modely/tr_tr/GUID-BEE08D47-0CE0-4BDD-83F2-9854FB3D578F.html",
        erisim: "2026-11-30",
        alanlar: ["soketYeri"],
      },
    ],
    notlar: [
      {
        tr: 'Değerler Tesla Türkiye\'nin Model Y sayfasındaki temel sürüm ("Model Y", Arkadan Çekiş) için: sürüş "Arkadan Çekiş", "Maksimum Supercharging: Maksimum 175 kW". Aynı sayfada Model Y Premium (Arkadan Çekiş ya da "Çift Motorlu Dört Çeker") ve Model Y Performance ("Çift Motorlu Dört Çeker") için en fazla 250 kW yazıyor. Batarya kapasitesi ve AC şarj gücü sayfada yok; bu yüzden boş. Kılavuz, şarj kapağının aracın solunda, arka far grubunda olduğunu yazıyor.',
        en: 'Values are for the base version on Tesla Turkey\'s Model Y page ("Model Y", Rear-Wheel Drive): drive "Rear-Wheel Drive", "Maximum Supercharging: up to 175 kW". The same page lists up to 250 kW for Model Y Premium (Rear-Wheel Drive or "Dual Motor All-Wheel Drive") and Model Y Performance ("Dual Motor All-Wheel Drive"). Battery capacity and AC charging power are not on the page, so they are blank. The manual says the charge port is on the left side of the car, in the rear light cluster.',
        az: 'Dəyərlər Tesla Türkiyənin Model Y səhifəsindəki əsas versiya ("Model Y", arxa çəkiş) üçündür: çəkiş "Arxa çəkiş", "Maksimum Supercharging: maksimum 175 kW". Eyni səhifədə Model Y Premium (arxa çəkiş və ya "iki mühərrikli dörd təkər çəkişi") və Model Y Performance ("iki mühərrikli dörd təkər çəkişi") üçün maksimum 250 kW yazılıb. Batareya tutumu və AC şarj gücü səhifədə yoxdur, ona görə boşdur. Təlimat şarj qapağının avtomobilin solunda, arxa fənər blokunda olduğunu yazır.',
      },
    ],
  },
  {
    marka: "tesla",
    model: "Model 3 Highland",
    // "Highland" kaynakta geçmiyor; Tesla Türkiye sayfası temel sürümü "Model 3" (Arkadan Çekiş) diye adlandırıyor
    gorunenModel: "Model 3",
    slug: "tesla-model-3",
    menzilKm: 572,
    menzilOlcumu: "WLTP",
    kasa: "sedan",
    cekis: "arka",
    dcKw: 175,
    kaynaklar: [
      {
        ad: "Tesla Türkiye — Model 3 sayfası (“Spor Sedan”; Model 3 Özellikleri, Arkadan Çekiş: Menzil (WLTP) 572 km)",
        url: "https://www.tesla.com/tr_TR/model3",
        erisim: "2026-12-29",
        alanlar: ["menzilKm", "kasa"],
      },
      {
        ad: "Tesla Türkiye — Model 3 sayfası, “Model 3 Özellikleri” (Arkadan Çekiş)",
        url: "https://www.tesla.com/tr_TR/model3",
        erisim: "2026-12-21",
        alanlar: ["cekis", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: 'Değerler Tesla Türkiye\'nin Model 3 sayfasındaki temel sürüm ("Model 3", Arkadan Çekiş) için: sürüş "Arkadan Çekiş", "Maksimum Supercharging: 175 kW". Aynı sayfada Model 3 Premium (Arkadan Çekiş ya da "Çift Motorlu Dört Çeker") ve Model 3 Performance ("Çift Motorlu Dört Çeker") için en fazla 250 kW yazıyor. Batarya kapasitesi, AC şarj gücü ve soket sayfada yok; Model 3\'ün Türkçe kullanıcı kılavuzu bulunamadı (tr_tr adresi yok). Bu alanlar boş.',
        en: 'Values are for the base version on Tesla Turkey\'s Model 3 page ("Model 3", Rear-Wheel Drive): drive "Rear-Wheel Drive", "Maximum Supercharging: 175 kW". The same page lists up to 250 kW for Model 3 Premium (Rear-Wheel Drive or "Dual Motor All-Wheel Drive") and Model 3 Performance ("Dual Motor All-Wheel Drive"). Battery capacity, AC charging power and connector are not on the page, and no Turkish owner\'s manual for Model 3 was found (no tr_tr address). These fields are blank.',
        az: 'Dəyərlər Tesla Türkiyənin Model 3 səhifəsindəki əsas versiya ("Model 3", arxa çəkiş) üçündür: çəkiş "Arxa çəkiş", "Maksimum Supercharging: 175 kW". Eyni səhifədə Model 3 Premium (arxa çəkiş və ya "iki mühərrikli dörd təkər çəkişi") və Model 3 Performance ("iki mühərrikli dörd təkər çəkişi") üçün maksimum 250 kW yazılıb. Batareya tutumu, AC şarj gücü və soket səhifədə yoxdur; Model 3-ün türkcə istifadəçi təlimatı tapılmadı (tr_tr ünvanı yoxdur). Bu sahələr boşdur.',
      },
    ],
  },
  {
    marka: "hyundai",
    model: "Kona Electric",
    slug: "hyundai-kona-electric",
    kasa: "suv",
    menzilKm: 380,
    menzilOlcumu: "WLTP",
    cekis: "on",
    bataryaKwh: 48.6,
    acKw: [10.5],
    kaynaklar: [
      {
        ad: "Hyundai Türkiye — KONA Elektrik sayfası (“tamamen elektrikli SUV”)",
        url: "https://www.hyundai.com/tr/tr/modeller/kona-elektrik.html",
        erisim: "2026-12-30",
        alanlar: ["kasa"],
      },
      {
        ad: "Hyundai Türkiye — KONA Elektrik performans sayfası (48,6 kWh Standart Menzilli: WLTP'ye göre en yüksek birleşik menzil 380 km)",
        url: "https://www.hyundai.com/tr/tr/modeller/kona-elektrik/performans.html",
        erisim: "2026-12-29",
        alanlar: ["menzilKm"],
      },
      {
        ad: "Hyundai Türkiye — KONA Elektrik performans sayfası",
        url: "https://www.hyundai.com/tr/tr/modeller/kona-elektrik/performans.html",
        erisim: "2026-11-30",
        alanlar: ["cekis", "bataryaKwh", "acKw"],
      },
    ],
    notlar: [
      {
        tr: "Değerler sayfadaki \"Standart Menzilli\" sürüme ait. AC değeri araç içi şarj cihazının (OBC) gücü. Sayfa DC şarj için bir yerde 100 kW, başka bir yerde 101 kW istasyon değeri veriyor ve en yüksek DC gücünü ayrıca yazmıyor; bu yüzden DC alanı boş.",
        en: "Values are for the \"Standard Range\" version on the page. The AC figure is the on-board charger (OBC) power. For DC the page mentions a 100 kW station in one place and 101 kW in another and does not state the maximum DC power, so the DC field is blank.",
        az: "Dəyərlər səhifədəki \"Standart Menzilli\" versiyaya aiddir. AC dəyəri avtomobildaxili şarj cihazının (OBC) gücüdür. Səhifə DC üçün bir yerdə 100 kW, başqa yerdə 101 kW stansiya dəyəri verir və ən yüksək DC gücünü ayrıca yazmır; ona görə DC sahəsi boşdur.",
      },
    ],
  },
  {
    marka: "hyundai",
    model: "Ioniq 6",
    gorunenModel: "IONIQ 6",
    slug: "hyundai-ioniq-6",
    menzilKm: 680,
    menzilOlcumu: "WLTP",
    kasa: "sedan",
    cekis: "arka",
    bataryaKwh: 84,
    acKw: [11],
    kaynaklar: [
      {
        ad: "Hyundai Türkiye — IONIQ 6 sayfası (“elektrikli sedan”; 84,0 kWh batarya, 2WD: WLTP birleşik en yüksek menzil 680 km)",
        url: "https://www.hyundai.com/tr/tr/modeller/ioniq-6.html",
        erisim: "2026-12-30",
        alanlar: ["menzilKm", "kasa"],
      },
      {
        ad: "Hyundai Türkiye — IONIQ 6 broşürü (teknik özellikler tablosu)",
        url: "https://dmassets.hyundai.com/is/content/hyundaiautoever/ioniq-6-digital-brosurpdf",
        tarih: "2026-07",
        erisim: "2026-12-03",
        alanlar: ["bataryaKwh", "acKw"],
      },
      {
        ad: "Hyundai Türkiye — IONIQ 6 menzil ve şarj sayfası",
        url: "https://www.hyundai.com/tr/tr/modeller/ioniq-6/menzil-ve-sarj.html",
        erisim: "2026-12-03",
        alanlar: ["cekis"],
      },
    ],
    notlar: [
      {
        tr: "Değerler broşürdeki \"84 kWh Batarya\" sütununa ait; broşürde bir de 63 kWh sütunu var (AC şarj ikisinde de 11 kW). AC değeri \"Dâhili AC Şarj (OBC) Gücü\" satırı. Broşürde çekiş yalnızca \"4x2\" yazıyor; arkadan itiş, menzil ve şarj sayfasında 84 kWh'lik sürüm için yazılı. Broşürdeki \"DC 350 kW\" ve \"DC 50 kW\" şarj süresi satırlarında geçen değerler istasyonun gücü; aracın en yüksek DC şarj gücü yazılmadığı için DC alanı boş. Motor sayısı, brüt/net ayrımı, soket türü ve yeri iki kaynakta da yok.",
        en: "Values are for the brochure's \"84 kWh Batarya\" column; the brochure also has a 63 kWh column (AC charging is 11 kW in both). The AC figure is the \"Built-in AC charging (OBC) power\" row. The brochure gives the drive only as \"4x2\"; rear-wheel drive is stated for the 84 kWh version on the range and charging page. The \"DC 350 kW\" and \"DC 50 kW\" charging-time rows give the station's power; the car's maximum DC charging power is not stated, so the DC field is blank. Motor count, gross/net split, connector type and port location are in neither source.",
        az: "Dəyərlər broşürdəki \"84 kWh Batarya\" sütununa aiddir; broşürdə 63 kWh sütunu da var (AC şarj hər ikisində 11 kW). AC dəyəri \"Daxili AC şarj (OBC) gücü\" sətiridir. Broşürdə çəkiş yalnız \"4x2\" kimi yazılıb; arxa çəkiş menzil və şarj səhifəsində 84 kWh-lıq versiya üçün yazılıb. Broşürdəki \"DC 350 kW\" və \"DC 50 kW\" şarj müddəti sətirlərindəki dəyərlər stansiyanın gücüdür; avtomobilin ən yüksək DC şarj gücü yazılmadığı üçün DC sahəsi boşdur. Mühərrik sayı, brüt/net ayrımı, soket növü və yeri heç bir mənbədə yoxdur.",
      },
    ],
  },
  {
    marka: "hyundai",
    model: "Ioniq 5 Long Range",
    gorunenModel: "IONIQ 5",
    slug: "hyundai-ioniq-5",
    cekis: "arka",
    bataryaKwh: 84,
    acKw: [11],
    kaynaklar: [
      {
        ad: "Hyundai Türkiye — IONIQ 5 broşürü (teknik özellikler tablosu)",
        url: "https://dmassets.hyundai.com/is/content/hyundaiautoever/ioniq5-digital-brosur",
        tarih: "2025-06",
        erisim: "2026-12-04",
        alanlar: ["cekis", "bataryaKwh", "acKw"],
      },
    ],
    notlar: [
      {
        tr: "Değerler broşürdeki \"84 kWh Batarya\" sütununa ait (katalogdaki \"Long Range\"); broşürde bir de 63 kWh sütunu var (AC şarj ikisinde de 11 kW). AC değeri \"Dahili AC Şarj (OBC) Gücü\" satırı. Çekiş broşürde \"4x2 (Arkadan İtişli)\" olarak yazılı; broşürde dört çeker sürüm yer almıyor. Broşürdeki \"DC 50 kW\" ve \"DC 350 kW\" şarj süresi satırlarında geçen değerler istasyonun gücü; aracın en yüksek DC şarj gücü yazılmadığı için DC alanı boş. Motor sayısı, brüt/net ayrımı, soket türü ve yeri broşürde yok.",
        en: "Values are for the brochure's \"84 kWh Batarya\" column (the catalogue's \"Long Range\"); the brochure also has a 63 kWh column (AC charging is 11 kW in both). The AC figure is the \"Built-in AC charging (OBC) power\" row. The drive is given as \"4x2 (rear-wheel drive)\"; no all-wheel-drive version appears in the brochure. The \"DC 50 kW\" and \"DC 350 kW\" charging-time rows give the station's power; the car's maximum DC charging power is not stated, so the DC field is blank. Motor count, gross/net split, connector type and port location are not in the brochure.",
        az: "Dəyərlər broşürdəki \"84 kWh Batarya\" sütununa aiddir (kataloqdakı \"Long Range\"); broşürdə 63 kWh sütunu da var (AC şarj hər ikisində 11 kW). AC dəyəri \"Daxili AC şarj (OBC) gücü\" sətiridir. Çəkiş broşürdə \"4x2 (arxa çəkiş)\" kimi yazılıb; broşürdə tam ötürücülü versiya yoxdur. Broşürdəki \"DC 50 kW\" və \"DC 350 kW\" şarj müddəti sətirlərindəki dəyərlər stansiyanın gücüdür; avtomobilin ən yüksək DC şarj gücü yazılmadığı üçün DC sahəsi boşdur. Mühərrik sayı, brüt/net ayrımı, soket növü və yeri broşürdə yoxdur.",
      },
    ],
  },
  {
    marka: "byd",
    model: "Atto 3",
    slug: "byd-atto-3",
    cekis: "on",
    bataryaKwh: 60.48,
    acKw: [11],
    dcKw: 110,
    soket: "Tip 2 / CCS2",
    menzilKm: 420,
    menzilOlcumu: "WLTP",
    kaynaklar: [
      {
        ad: "BYD Türkiye — ATTO 3 teknik özellikler ve donanım tablosu",
        url: "https://www.bydauto.com.tr/storage/pdf/byd-atto-3-teknik-ozellikler-ve-donanim-tablosu-210525.pdf",
        tarih: "2025-05-21",
        erisim: "2026-11-30",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "BYD Türkiye — ATTO 3 model sayfası",
        url: "https://www.bydauto.com.tr/atto3",
        erisim: "2026-12-29",
        alanlar: ["menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Tabloda AC için \"Mod 3 tip 2 şarj kablosu\", DC için \"CCS2 DC çıkışlı şarj ünitesi\" geçiyor. Motor sayısı tabloda ayrıca yazmıyor (yalnızca motor tipi).",
        en: "The table lists a \"Mode 3 Type 2 charging cable\" for AC and a \"CCS2 DC output charger\" for DC. The motor count is not stated separately (only the motor type).",
        az: "Cədvəldə AC üçün \"Mod 3 tip 2 şarj kabeli\", DC üçün \"CCS2 DC çıxışlı şarj qurğusu\" göstərilir. Mühərrik sayı cədvəldə ayrıca yazılmayıb (yalnız mühərrik tipi).",
      },
    ],
  },
  {
    marka: "renault",
    model: "Megane E-Tech",
    slug: "renault-megane-e-tech",
    cekis: "on",
    bataryaKwh: 60,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 130,
    kaynaklar: [
      {
        ad: "Renault Türkiye — Megane E-Tech elektrikli broşürü (PDF, Kasım 2025)",
        url: "https://cdn.group.renault.com/ren/tr/brochures/megane-bcb-ph1/MEGANE-E-TECH-BCB-PH1-BROSUR-14112025.pdf.asset.pdf/1763120644878.pdf",
        tarih: "2025-11-14",
        erisim: "2026-12-16",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Renault Türkiye — Megane E-Tech elektrikli teknik özellikler",
        url: "https://www.renault.com.tr/elektrikli-araclar/megane-e-tech-elektrikli/teknik-bilgiler.html",
        erisim: "2026-12-16",
        alanlar: ["cekis"],
      },
    ],
    notlar: [
      {
        tr: 'Broşür (dosya adı 14112025, künyede "Kasım 2025"): "net batarya kapasitesi (kWh) 60", "130 kW DC şarj gücü (hızlı şarj) ve 11 kW AC şarj gücü". Çekiş, teknik özellikler sayfasındaki "Çekiş Tipi: önden çekiş" satırından. Önceki teknik broşürde (adresi artık kaldırılmış) AC donanıma göre 7,4 / 22 kW yazıyordu; güncel broşürde yalnızca 11 kW var. Motor sayısı ve soket türü yazmıyor.',
        en: 'Brochure (file name 14112025, imprint "November 2025"): "net battery capacity (kWh) 60", "130 kW DC charging power (fast charging) and 11 kW AC charging power". Drive layout from the "Drive type: front-wheel drive" row of the specifications page. The earlier technical brochure (its address has since been removed) gave 7.4 / 22 kW AC depending on the trim; the current brochure only gives 11 kW. Motor count and connector type are not stated.',
        az: 'Broşür (fayl adı 14112025, künyədə "Noyabr 2025"): "xalis batareya tutumu (kWh) 60", "130 kW DC şarj gücü (sürətli şarj) və 11 kW AC şarj gücü". Çəkiş texniki xüsusiyyətlər səhifəsindəki "Çəkiş tipi: ön çəkiş" sətrindəndir. Əvvəlki texniki broşürdə (ünvanı artıq silinib) AC komplektasiyaya görə 7,4 / 22 kW yazılırdı; aktual broşürdə yalnız 11 kW var. Mühərrik sayı və soket növü yazılmayıb.',
      },
    ],
  },

  {
    marka: "byd",
    model: "Seal",
    slug: "byd-seal",
    cekis: "arka",
    bataryaKwh: 61.4,
    acKw: [11],
    dcKw: 110,
    soket: "CCS2",
    menzilKm: 460,
    menzilOlcumu: "WLTP",
    kaynaklar: [
      {
        ad: "BYD Türkiye — SEAL teknik özellikler ve donanım tablosu",
        url: "https://www.bydauto.com.tr/storage/pdf/teknik/byd-seal-teknik-ozellikler-ve-donanim-tablosu-23-01-26.pdf",
        tarih: "2026-01-21",
        erisim: "2026-12-01",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "BYD Türkiye — SEAL (160 kW Design sütunu) model sayfası",
        url: "https://www.bydauto.com.tr/seal",
        erisim: "2026-12-29",
        alanlar: ["menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Değerler tablodaki \"Design\" donanımına (arkadan itiş, tek arka motor) ait. Aynı tablodaki \"AWD Excellence\" dört tekerlekten çekişli (ön ve arka motor), 82,5 kWsa bataryalı ve en yüksek DC şarjı 150 kW; AC iki donanımda da 11 kW. Tabloda soketin yeri yazmıyor.",
        en: "Values are for the \"Design\" trim in the table (rear-wheel drive, single rear motor). The \"AWD Excellence\" trim in the same table is all-wheel drive (front and rear motor), has an 82.5 kWh battery and charges at up to 150 kW DC; AC is 11 kW for both. The table does not give the charge port location.",
        az: "Dəyərlər cədvəldəki \"Design\" komplektasiyasına (arxa çəkiş, tək arxa mühərrik) aiddir. Eyni cədvəldəki \"AWD Excellence\" dörd təkər çəkişli (ön və arxa mühərrik), 82,5 kWs batareyalı və ən yüksək DC şarjı 150 kW-dır; AC hər ikisində 11 kW. Cədvəldə soketin yeri yazılmayıb.",
      },
    ],
  },
  {
    marka: "byd",
    model: "Dolphin",
    slug: "byd-dolphin",
    cekis: "on",
    bataryaKwh: 60.4,
    acKw: [11],
    dcKw: 110,
    soket: "CCS2",
    menzilKm: 427,
    menzilOlcumu: "WLTP",
    kaynaklar: [
      {
        ad: "BYD Türkiye — DOLPHIN teknik özellikler ve donanım tablosu",
        url: "https://www.bydauto.com.tr/storage/pdf/teknik/byd-dolphin-teknik-ozellikler-ve-donanim-tablosu-01-02-26.pdf",
        tarih: "2026-01-27",
        erisim: "2026-12-01",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "BYD Türkiye — DOLPHIN model sayfası",
        url: "https://www.bydauto.com.tr/dolphin",
        erisim: "2026-12-29",
        alanlar: ["menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Tabloda tek donanım (\"Comfort\") var. Motor sayısı ayrıca yazmıyor (yalnızca motor tipi); soketin yeri belirtilmemiş.",
        en: "The table lists a single trim (\"Comfort\"). The motor count is not stated separately (only the motor type); the charge port location is not given.",
        az: "Cədvəldə tək komplektasiya (\"Comfort\") var. Mühərrik sayı ayrıca yazılmayıb (yalnız mühərrik tipi); soketin yeri göstərilməyib.",
      },
    ],
  },
  {
    marka: "volvo",
    model: "EX30 Twin",
    gorunenModel: "EX30",
    slug: "volvo-ex30",
    kasa: "suv",
    cekis: "dortCeker",
    bataryaKwh: 69,
    acKw: [22],
    dcKw: 175,
    kaynaklar: [
      {
        ad: "Volvo Car Türkiye — EX30 teknik özellikler sayfası",
        url: "https://www.volvocars.com/tr/cars/ex30-electric/specifications/",
        erisim: "2026-12-01",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Volvo Car Türkiye — EX30 teknik özellikler sayfası (sayfa yolunda kategori: SUV)",
        url: "https://www.volvocars.com/tr/cars/ex30-electric/specifications/",
        erisim: "2026-12-28",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Değerler sayfadaki \"P8 AWD\" sürümüne ait (çift motorlu sürüm; sayfa motor sayısını ayrıca yazmıyor). Batarya değeri sayfada \"nominal\" olarak geçiyor. AC değeri şarj özellikleri listesindeki \"22 kW yerleşik şarj cihazı (OBC)\"; sayfa bunun standart mı opsiyonel mi olduğunu belirtmiyor. DC değeri şarj süresinin koşulu olarak yazılı (\"%10–80, DC 175 kW\"). Soket türü ve yeri sayfada yok.",
        en: "Values are for the \"P8 AWD\" version on the page (the twin-motor version; the page does not state the motor count separately). The battery figure is given as \"nominal\". The AC figure is the \"22 kW on-board charger (OBC)\" in the charging feature list; the page does not say whether it is standard or optional. The DC figure is the condition for the charging time (\"10–80%, DC 175 kW\"). Connector type and port location are not on the page.",
        az: "Dəyərlər səhifədəki \"P8 AWD\" versiyasına aiddir (iki mühərrikli versiya; səhifə mühərrik sayını ayrıca yazmır). Batareya dəyəri səhifədə \"nominal\" kimi verilir. AC dəyəri şarj xüsusiyyətləri siyahısındakı \"22 kW daxili şarj cihazı (OBC)\"-dir; səhifə bunun standart, yoxsa əlavə olduğunu göstərmir. DC dəyəri şarj müddətinin şərti kimi yazılıb (\"%10–80, DC 175 kW\"). Soket növü və yeri səhifədə yoxdur.",
      },
    ],
  },
  {
    marka: "kia",
    model: "EV6 GT-Line",
    gorunenModel: "EV6",
    slug: "kia-ev6",
    menzilKm: 428,
    menzilOlcumu: "WLTP",
    cekis: "arka",
    bataryaKwh: 63,
    acKw: [11],
    dcKw: 195,
    kaynaklar: [
      {
        ad: "Kia Türkiye — EV6 teknik özellikler, Performans / Tüketim (Elegance RWD: Menzil (km) (WLTP) 428)",
        url: "https://www.kia.com/tr/modeller/ev6/teknik-ozellikler.html",
        erisim: "2026-12-29",
        alanlar: ["menzilKm"],
      },
      {
        ad: "Kia Türkiye — Yeni EV6 teknik özellikler sayfası",
        url: "https://www.kia.com/tr/modeller/yeni-ev6/teknik-ozellikler.html",
        erisim: "2026-12-02",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Sayfada tek sürüm var: \"Elegance RWD\" (arkadan itiş sürüm adından). AC değeri şarj süresi satırının koşulu (\"AC 11 kW (3 faz) %10-%100\"); DC değeri \"Maksimum şarj gücü (kW)\" satırı. Sayfada motor sayısı, brüt/net batarya ayrımı, soket türü ve yeri ile tarih yok. Katalogdaki \"GT-Line\" donanımı bu sayfada yer almadığı için başlıkta yalnızca \"EV6\" yazıyor.",
        en: "The page lists a single version: \"Elegance RWD\" (rear-wheel drive per the version name). The AC figure is the condition in the charging-time row (\"AC 11 kW (3 phase) 10–100%\"); the DC figure is the \"Maximum charging power (kW)\" row. The page gives no motor count, gross/net battery split, connector type or location, and no date. The catalogue's \"GT-Line\" trim is not on this page, so the title shows only \"EV6\".",
        az: "Səhifədə tək versiya var: \"Elegance RWD\" (arxa çəkiş versiya adından). AC dəyəri şarj müddəti sətirinin şərtidir (\"AC 11 kW (3 faza) %10-%100\"); DC dəyəri \"Maksimum şarj gücü (kW)\" sətiridir. Səhifədə mühərrik sayı, brüt/net batareya ayrımı, soket növü və yeri, tarix yoxdur. Kataloqdakı \"GT-Line\" komplektasiyası bu səhifədə olmadığı üçün başlıqda yalnız \"EV6\" yazılır.",
      },
    ],
  },
  {
    marka: "kia",
    model: "EV9 Earth",
    gorunenModel: "EV9",
    slug: "kia-ev9",
    menzilKm: 563,
    menzilOlcumu: "WLTP",
    bataryaKwh: 99.8,
    acKw: [11],
    dcKw: 210,
    kaynaklar: [
      {
        ad: "Kia Türkiye — EV9 teknik özellikler, Performans / Tüketim (Prestige RWD: Kombine menzil (km) (WLTP) 563; GT-Line AWD 505)",
        url: "https://www.kia.com/tr/modeller/ev9/teknik-ozellikler.html",
        erisim: "2026-12-29",
        alanlar: ["menzilKm"],
      },
      {
        ad: "Kia Türkiye — EV9 teknik özellikler sayfası",
        url: "https://www.kia.com/tr/modeller/ev9/teknik-ozellikler.html",
        erisim: "2026-12-07",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Sayfada üç sürüm var: \"Prestige RWD\", \"GT-Line AWD 6 Koltuk\" ve \"GT-Line AWD 7 Koltuk\". Batarya / şarj tablosunda değerler yalnızca \"Prestige RWD\" sütununda yazıyor, GT-Line AWD hücreleri boş; bu yüzden değerler Prestige RWD için verildi. Çekiş sürüme göre değiştiği (RWD / AWD) ve motor sayısı yazmadığı için bu alanlar boş. AC değeri şarj süresi satırının koşulu (\"AC 11 kW (3 faz) %10-%100\"); DC değeri \"Maksimum şarj gücü (kW)\" satırı. Sayfada brüt/net batarya ayrımı, soket türü ve yeri ile tarih yok. Katalogdaki \"Earth\" donanımı bu sayfada yer almadığı için başlıkta yalnızca \"EV9\" yazıyor.",
        en: "The page lists three versions: \"Prestige RWD\", \"GT-Line AWD 6 seats\" and \"GT-Line AWD 7 seats\". In the battery / charging table the values appear only in the \"Prestige RWD\" column and the GT-Line AWD cells are empty, so the values are given for the Prestige RWD. The drive layout varies by version (RWD / AWD) and the motor count is not stated, so those fields are blank. The AC figure is the condition in the charging-time row (\"AC 11 kW (3 phase) 10–100%\"); the DC figure is the \"Maximum charging power (kW)\" row. The page gives no gross/net battery split, connector type or location, and no date. The catalogue's \"Earth\" trim is not on this page, so the title shows only \"EV9\".",
        az: "Səhifədə üç versiya var: \"Prestige RWD\", \"GT-Line AWD 6 oturacaq\" və \"GT-Line AWD 7 oturacaq\". Batareya / şarj cədvəlində dəyərlər yalnız \"Prestige RWD\" sütununda yazılıb, GT-Line AWD xanaları boşdur; buna görə dəyərlər Prestige RWD üçün verilib. Çəkiş versiyaya görə dəyişdiyi (RWD / AWD) və mühərrik sayı yazılmadığı üçün bu sahələr boşdur. AC dəyəri şarj müddəti sətirinin şərtidir (\"AC 11 kW (3 faza) %10-%100\"); DC dəyəri \"Maksimum şarj gücü (kW)\" sətiridir. Səhifədə brüt/net batareya ayrımı, soket növü və yeri, tarix yoxdur. Kataloqdakı \"Earth\" komplektasiyası bu səhifədə olmadığı üçün başlıqda yalnız \"EV9\" yazılır.",
      },
    ],
  },
  {
    marka: "renault",
    model: "Scenic E-Tech",
    slug: "renault-scenic-e-tech",
    bataryaKwh: 87,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 150,
    kasa: "suv",
    kaynaklar: [
      {
        ad: "Renault Türkiye — Scenic E-Tech teknik broşür (EV87 220 hp)",
        url: "https://cdn.group.renault.com/ren/tr/brochures/scenic-hcb-ph1/SCENIC-HCB-PH1-TEKNIK-BROSUR-22042026.pdf.asset.pdf/edfe067b52.pdf",
        tarih: "2026-04",
        erisim: "2026-12-02",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Renault Türkiye — Scenic E-Tech elektrikli model sayfası (\"tamamen elektrikli SUV\")",
        url: "https://www.renault.com.tr/elektrikli-araclar/scenic-e-tech-elektrikli.html",
        erisim: "2027-01-02",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Broşürde tek donanım var (esprit Alpine, EV87 220 hp). AC ve DC değerleri \"maksimum şarj gücü\" başlığı altında; broşüre göre ılıman hava (20°C) temel alınmıştır. Broşürde çekiş türü, motor sayısı, soket türü ve yeri yazmıyor; tarih yalnızca ay olarak verilmiş (Nisan 2026).",
        en: "The brochure lists a single trim (esprit Alpine, EV87 220 hp). AC and DC figures are under \"maximum charging power\"; per the brochure they assume mild weather (20°C). The brochure does not give the drive layout, motor count, connector type or port location; it is dated by month only (April 2026).",
        az: "Broşürdə tək komplektasiya var (esprit Alpine, EV87 220 hp). AC və DC dəyərləri \"maksimum şarj gücü\" başlığı altındadır; broşürə görə mülayim hava (20°C) əsas götürülüb. Broşürdə çəkiş növü, mühərrik sayı, soket növü və yeri yazılmayıb; tarix yalnız ay kimi verilib (Aprel 2026).",
      },
    ],
  },
  {
    marka: "peugeot",
    model: "e-2008",
    gorunenModel: "E-2008",
    slug: "peugeot-e-2008",
    bataryaKwh: 54,
    acKw: [7.4, 11],
    menzilKm: 406,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "Peugeot Türkiye — E-2008 teknik broşür (Model Broşürü ve Teknik Föy)",
        url: "https://www.peugeot.com.tr/content/dam/peugeot/turkey/b2c/brosurler/2025/ocak/0009_E_2008_Teknik_Brosur.pdf",
        tarih: "2025-01",
        erisim: "2026-12-07",
        alanlar: ["bataryaKwh", "acKw"],
      },
      {
        ad: "Peugeot Türkiye — 2008 SUV model sayfası (E-2008 bölümü)",
        url: "https://www.peugeot.com.tr/peugeot-modelleri/2008.html",
        erisim: "2026-12-07",
        alanlar: ["bataryaKwh"],
      },
      {
        ad: "Peugeot Türkiye — 2008 SUV model sayfası (E-2008: 115 kW / 156 hp, 54 kWsa, \"Menzil (WLTP): 406 km\")",
        url: "https://www.peugeot.com.tr/peugeot-modelleri/2008.html",
        erisim: "2027-01-02",
        alanlar: ["menzilKm", "kasa"],
      },
    ],
    notlar: [
      {
        tr: "Değerler broşürdeki \"156 hp (115 kW)\" sütununa ait; model sayfası da bugün 115 kW (156 hp) ve 54 kWsa veriyor. Broşürde bir de 136 hp / 50 kWsa sütunu var. AC değerleri şarj süresi satırlarında geçen \"Araca Entegre Şarj Cihazı (OBC) 7,4kW/11kW\" ibaresinden: iki farklı araç içi şarj cihazı; broşür hangisinin hangi donanımda olduğunu yazmıyor. \"DC şarj süresi (100kW)\" satırındaki değer istasyonun gücü; aracın en yüksek DC şarj gücü yazmadığı için DC alanı boş. Çekiş, motor sayısı, brüt/net ayrımı, soket türü ve yeri iki kaynakta da yok.",
        en: "Values are for the brochure's \"156 hp (115 kW)\" column; the model page also lists 115 kW (156 hp) and 54 kWh today. The brochure has a 136 hp / 50 kWh column as well. The AC figures come from the \"on-board charger (OBC) 7.4kW/11kW\" wording in the charging-time rows: two different on-board chargers; the brochure does not say which trim has which. The figure in the \"DC charging time (100kW)\" row is the station's power; the car's maximum DC charging power is not stated, so the DC field is blank. Drive layout, motor count, gross/net split, connector type and port location are in neither source.",
        az: "Dəyərlər broşürdəki \"156 hp (115 kW)\" sütununa aiddir; model səhifəsi də bu gün 115 kW (156 hp) və 54 kWh göstərir. Broşürdə 136 hp / 50 kWh sütunu da var. AC dəyərləri şarj müddəti sətirlərindəki \"Avtomobilə inteqrasiya olunmuş şarj cihazı (OBC) 7,4kW/11kW\" ifadəsindəndir: iki fərqli daxili şarj cihazı; broşür hansının hansı komplektasiyada olduğunu yazmır. \"DC şarj müddəti (100kW)\" sətirindəki dəyər stansiyanın gücüdür; avtomobilin ən yüksək DC şarj gücü yazılmadığı üçün DC sahəsi boşdur. Çəkiş, mühərrik sayı, brüt/net ayrımı, soket növü və yeri heç bir mənbədə yoxdur.",
      },
    ],
  },
  // 10 Aralık 2026: yeni modeller (kullanıcı isteği: araç modelleri ağırlıklı). Yalnızca resmi Türkiye kaynakları.
  {
    marka: "byd",
    model: "Atto 2",
    slug: "byd-atto-2",
    cekis: "on",
    bataryaKwh: 45.1,
    acKw: [11],
    dcKw: 65,
    soket: "CCS2",
    menzilKm: 312,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "BYD Türkiye — ATTO 2 teknik özellikler ve donanım tablosu",
        url: "https://bydauto.mncdn.com/storage/pdf/teknik-brosur/byd-atto-2-teknik-ozellikler-ve-donanim-tablosu-02-12-26.pdf",
        erisim: "2026-12-10",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
        tarih: "2026-12-01",
      },
      {
        ad: "BYD Türkiye — ATTO 2 model sayfası",
        url: "https://www.bydauto.com.tr/atto2",
        erisim: "2026-12-29",
        alanlar: ["menzilKm", "kasa"],
      },
    ],
    notlar: [
      {
        tr: "Tabloda teknik değerler donanıma (Comfort, Boost, Boost Comfort) göre ayrılmamış. Batarya için brüt / net ayrımı ve motor sayısı yazmıyor.",
        en: "The table does not split technical values by trim (Comfort, Boost, Boost Comfort). It does not say whether the battery figure is gross or net, nor the motor count.",
        az: "Cədvəldə texniki dəyərlər komplektasiyaya (Comfort, Boost, Boost Comfort) görə ayrılmayıb. Batareya üçün brüt / net ayrımı və mühərrik sayı yazılmayıb.",
      },
    ],
  },
  {
    marka: "byd",
    model: "Seal U",
    slug: "byd-seal-u",
    cekis: "on",
    bataryaKwh: 87,
    acKw: [11],
    dcKw: 140,
    soket: "CCS2",
    menzilKm: 500,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "BYD Türkiye — SEAL U EV teknik özellikler ve donanım tablosu",
        url: "https://bydauto.mncdn.com/storage/pdf/teknik-brosur/byd-seal-u-ev-teknik-ozellikler-ve-donanim-tablosu-02-12-26.pdf",
        erisim: "2026-12-10",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
        tarih: "2026-12-01",
      },
      {
        ad: "BYD Türkiye — SEAL U EV model sayfası",
        url: "https://www.bydauto.com.tr/sealu-ev",
        erisim: "2026-12-29",
        alanlar: ["menzilKm", "kasa"],
      },
    ],
    notlar: [
      {
        tr: "Tamamen elektrikli SEAL U (Design donanımı). Batarya için brüt / net ayrımı ve motor sayısı tabloda yazmıyor.",
        en: "The fully electric SEAL U (Design trim). The table does not say whether the battery figure is gross or net, nor the motor count.",
        az: "Tam elektrikli SEAL U (Design komplektasiyası). Batareya üçün brüt / net ayrımı və mühərrik sayı cədvəldə yazılmayıb.",
      },
    ],
  },
  {
    marka: "byd",
    model: "Sealion 7",
    slug: "byd-sealion-7",
    cekis: "arka",
    bataryaKwh: 71.8,
    acKw: [11],
    dcKw: 180,
    soket: "CCS2",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "BYD Türkiye — SEALION 7 teknik özellikler ve donanım tablosu",
        url: "https://bydauto.mncdn.com/storage/pdf/teknik-brosur/byd-sealion-7-teknik-ozellikler-ve-donanim-tablosu-02-12-26.pdf",
        erisim: "2026-12-10",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
        tarih: "2026-12-01",
      },
      {
        ad: "BYD Türkiye — SEALION 7 model sayfası",
        url: "https://www.bydauto.com.tr/sealion7",
        erisim: "2026-12-29",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: 'Değerler tablodaki "160 kW / 71,8 kWsa" donanımına (arkadan itiş) ait. Aynı tablodaki "390 kW / 91,3 kWsa AWD" dört tekerlekten çekişli, en yüksek DC şarjı 230 kW; AC ikisinde de 11 kW. Dikkat: BYD\'nin model sayfası 160 kW donanım için DC 150 kW yazıyor; burada daha yeni ve tarihli olan teknik tablodaki 180 kW gösteriliyor.',
        en: 'Values are for the "160 kW / 71.8 kWh" trim in the table (rear-wheel drive). The "390 kW / 91.3 kWh AWD" trim in the same table is all-wheel drive with up to 230 kW DC; AC is 11 kW for both. Note: BYD\'s model page lists 150 kW DC for the 160 kW trim; the 180 kW shown here is from the newer, dated technical table.',
        az: 'Dəyərlər cədvəldəki "160 kW / 71,8 kWs" komplektasiyasına (arxa çəkiş) aiddir. Eyni cədvəldəki "390 kW / 91,3 kWs AWD" dörd təkər çəkişlidir, ən yüksək DC şarjı 230 kW; AC hər ikisində 11 kW. Diqqət: BYD-nin model səhifəsi 160 kW komplektasiya üçün DC 150 kW yazır; burada daha yeni və tarixli texniki cədvəldəki 180 kW göstərilir.',
      },
    ],
  },
  {
    marka: "kia",
    model: "EV3",
    slug: "kia-ev3",
    bataryaKwh: 58.3,
    acKw: [11],
    dcKw: 101,
    kasa: "suv",
    kaynaklar: [
      {
        ad: "Kia Türkiye — EV3 teknik özellikler",
        url: "https://www.kia.com/tr/modeller/ev3/teknik-ozellikler.html",
        erisim: "2026-12-10",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: 'Kia Birleşik Krallık — EV3 model sayfası ("compact SUV")',
        url: "https://www.kia.com/uk/new-cars/ev3/",
        erisim: "2027-01-02",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: 'Değerler standart menzilli sürüme (58,3 kWh) ait; Long Range sürümünde batarya 81,4 kWh, en yüksek DC şarj 128 kW. Sayfada ayrı bir "azami AC" satırı yok; 11 kW, "AC 11 kW (3 faz) %10-%100 şarj süresi" satırından. Çekiş, motor sayısı ve soket türü yazmıyor.',
        en: 'Values are for the standard-range version (58.3 kWh); the Long Range has an 81.4 kWh battery and up to 128 kW DC. The page has no separate "maximum AC" row; 11 kW comes from the "AC 11 kW (3 phase) 10–100% charging time" row. Drive layout, motor count and connector type are not stated.',
        az: 'Dəyərlər standart məsafəli versiyaya (58,3 kWh) aiddir; Long Range versiyasında batareya 81,4 kWh, ən yüksək DC şarj 128 kW-dır. Səhifədə ayrıca "maksimum AC" sətri yoxdur; 11 kW "AC 11 kW (3 faza) %10-%100 şarj müddəti" sətrindəndir. Çəkiş, mühərrik sayı və soket növü yazılmayıb.',
      },
    ],
  },
  {
    marka: "kia",
    model: "EV4 Long Range",
    slug: "kia-ev4",
    cekis: "on",
    bataryaKwh: 81.4,
    acKw: [11],
    kaynaklar: [
      {
        ad: "Kia Birleşik Krallık — EV4 teknik özellikler",
        url: "https://www.kia.com/uk/new-cars/ev4/specification/",
        erisim: "2026-12-23",
        alanlar: ["cekis", "bataryaKwh", "acKw"],
      },
    ],
    notlar: [
      {
        tr: 'Birleşik Krallık\'taki önden çekişli 81,4 kWh (Long Range) sürümü. 58,3 kWh bataryalı önden çekişli sürüm ve 81,4 kWh dört çeker GT da var. Tabloda ayrı bir "azami AC" satırı yok; 11 kW, "AC 230V 16A (10-100%) - 11kW" şarj süresi satırından. DC satırlarındaki 50 / 128 kW şarj istasyonunun gücü olduğu için aracın en yüksek DC gücü olarak yazılmadı. Soket türü yazmıyor.',
        en: 'UK front-wheel-drive 81.4 kWh (Long Range) version. A 58.3 kWh front-wheel-drive version and an 81.4 kWh all-wheel-drive GT are also offered. The table has no separate "maximum AC" row; 11 kW comes from the "AC 230V 16A (10-100%) - 11kW" charging-time row. The 50 / 128 kW in the DC rows are charger powers, so they are not listed as the car\'s maximum DC power. Connector type is not stated.',
        az: 'Böyük Britaniyadakı ön təkər çəkişli 81,4 kWh (Long Range) versiyası. 58,3 kWh batareyalı ön təkər çəkişli versiya və 81,4 kWh dörd təkər çəkişli GT də var. Cədvəldə ayrıca "maksimum AC" sətri yoxdur; 11 kW "AC 230V 16A (10-100%) - 11kW" şarj müddəti sətrindəndir. DC sətirlərindəki 50 / 128 kW şarj stansiyasının gücü olduğu üçün avtomobilin ən yüksək DC gücü kimi yazılmayıb. Soket növü yazılmayıb.',
      },
    ],
  },
  {
    marka: "kia",
    model: "EV5",
    slug: "kia-ev5",
    cekis: "on",
    bataryaKwh: 81.4,
    acKw: [11],
    kasa: "suv",
    kaynaklar: [
      {
        ad: "Kia Birleşik Krallık — EV5 teknik özellikler",
        url: "https://www.kia.com/uk/new-cars/ev5/specification/",
        erisim: "2026-12-23",
        alanlar: ["cekis", "bataryaKwh", "acKw"],
      },
      {
        ad: 'Kia Birleşik Krallık — EV5 model sayfası ("all-electric family SUV")',
        url: "https://www.kia.com/uk/new-cars/ev5/",
        erisim: "2027-01-02",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: 'Birleşik Krallık\'taki önden çekişli sürüm (FWD 214bhp, 81,4 kWh). Dört çeker AWD ve AWD GT sürümlerinde de batarya 81,4 kWh. Tabloda ayrı bir "azami AC" satırı yok; 11 kW, "AC Charge Time 11kW 3 - Phase Charger (10-100%)" satırından. DC satırlarındaki 50 / 150 kW şarj istasyonunun gücü olduğu için aracın en yüksek DC gücü olarak yazılmadı. Soket türü yazmıyor.',
        en: 'UK front-wheel-drive version (FWD 214bhp, 81.4 kWh). The AWD and AWD GT versions also have an 81.4 kWh battery. The table has no separate "maximum AC" row; 11 kW comes from the "AC Charge Time 11kW 3 - Phase Charger (10-100%)" row. The 50 / 150 kW in the DC rows are charger powers, so they are not listed as the car\'s maximum DC power. Connector type is not stated.',
        az: 'Böyük Britaniyadakı ön təkər çəkişli versiya (FWD 214bhp, 81,4 kWh). Dörd təkər çəkişli AWD və AWD GT versiyalarında da batareya 81,4 kWh-dır. Cədvəldə ayrıca "maksimum AC" sətri yoxdur; 11 kW "AC Charge Time 11kW 3 - Phase Charger (10-100%)" sətrindəndir. DC sətirlərindəki 50 / 150 kW şarj stansiyasının gücü olduğu üçün avtomobilin ən yüksək DC gücü kimi yazılmayıb. Soket növü yazılmayıb.',
      },
    ],
  },
  {
    marka: "hyundai",
    model: "Inster",
    slug: "hyundai-inster",
    acKw: [10.5],
    kaynaklar: [
      {
        ad: "Hyundai Türkiye — INSTER broşürü",
        url: "https://www.hyundai.com/content/dam/hyundai/tr/tr/data/marketing/brochure/product/inster/inster-brosur.pdf",
        erisim: "2026-12-10",
        alanlar: ["acKw"],
        tarih: "2025-12",
      },
    ],
    notlar: [
      {
        tr: 'AC değeri broşürdeki "Dâhili AC Şarj (OBC) Gücü (kW) 10,5" satırından. Broşürde 42 ve 49 kWh batarya geçiyor ama hangisinin hangi donanımda olduğu açık değil; bu yüzden batarya alanı boş. Aracın en yüksek DC şarj gücü yazmıyor (yalnızca 50 / 350 kW istasyonlarda şarj süreleri var).',
        en: 'The AC value is from the brochure row "On-board AC charger (OBC) power (kW) 10.5". The brochure mentions 42 and 49 kWh batteries but does not clearly map them to trims, so the battery field is blank. The car\'s maximum DC charging power is not stated (only charging times at 50 / 350 kW stations).',
        az: 'AC dəyəri broşürdəki "Daxili AC şarj (OBC) gücü (kW) 10,5" sətrindəndir. Broşürdə 42 və 49 kWh batareya var, amma hansının hansı komplektasiyada olduğu aydın deyil; ona görə batareya sahəsi boşdur. Avtomobilin ən yüksək DC şarj gücü yazılmayıb (yalnız 50 / 350 kW stansiyalarda şarj müddətləri var).',
      },
    ],
  },
  {
    marka: "skoda",
    model: "Elroq",
    slug: "skoda-elroq",
    gorunenModel: "Elroq e-Prestige 60",
    bataryaKwh: 61,
    acKw: [11],
    dcKw: 105,
    kaynaklar: [
      {
        ad: "Škoda Türkiye — Elroq model sayfası",
        url: "https://www.skoda.com.tr/modeller/elroq",
        erisim: "2026-12-10",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: 'Sayfadaki tek sürüm "e-Prestige 60". AC 11 kW, "AC 11 kW Şarj Süresi (0%-100%)" satırından; DC 105 kW, "DC Şarj Süresi (%10-%80) 26 dakika / 105 kW" satırından. Brüt / net ayrımı, çekiş, motor sayısı ve soket türü yazmıyor.',
        en: 'The page lists a single version, "e-Prestige 60". AC 11 kW is from the "AC 11 kW charging time (0–100%)" row; DC 105 kW from "DC charging time (10–80%) 26 minutes / 105 kW". Gross/net, drive layout, motor count and connector type are not stated.',
        az: 'Səhifədəki yeganə versiya "e-Prestige 60"dır. AC 11 kW "AC 11 kW şarj müddəti (0%-100%)" sətrindən; DC 105 kW "DC şarj müddəti (%10-%80) 26 dəqiqə / 105 kW" sətrindəndir. Brüt / net, çəkiş, mühərrik sayı və soket növü yazılmayıb.',
      },
    ],
  },
  {
    marka: "skoda",
    model: "Enyaq",
    slug: "skoda-enyaq",
    gorunenModel: "Enyaq e-Prestige 60",
    bataryaKwh: 61,
    acKw: [11],
    dcKw: 105,
    kaynaklar: [
      {
        ad: "Škoda Türkiye — Enyaq model sayfası",
        url: "https://www.skoda.com.tr/modeller/enyaq",
        erisim: "2026-12-10",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: 'Sayfadaki tek sürüm "e-Prestige 60". AC 11 kW, "AC 11 kW Şarj Süresi (0%-100%)" satırından; DC 105 kW, "DC Şarj Süresi (%10-%80) 26 dakika / 105 kW" satırından. Brüt / net ayrımı, çekiş, motor sayısı ve soket türü yazmıyor.',
        en: 'The page lists a single version, "e-Prestige 60". AC 11 kW is from the "AC 11 kW charging time (0–100%)" row; DC 105 kW from "DC charging time (10–80%) 26 minutes / 105 kW". Gross/net, drive layout, motor count and connector type are not stated.',
        az: 'Səhifədəki yeganə versiya "e-Prestige 60"dır. AC 11 kW "AC 11 kW şarj müddəti (0%-100%)" sətrindən; DC 105 kW "DC şarj müddəti (%10-%80) 26 dəqiqə / 105 kW" sətrindəndir. Brüt / net, çəkiş, mühərrik sayı və soket növü yazılmayıb.',
      },
    ],
  },
  {
    marka: "opel",
    model: "Frontera Elektrik",
    slug: "opel-frontera-elektrik",
    bataryaKwh: 44,
    bataryaTuru: "net",
    acKw: [11],
    kaynaklar: [
      {
        ad: "Opel Türkiye — Yeni Opel Frontera Türkiye'de (haber)",
        url: "https://www.opel.com.tr/opel-hakkinda/opelden-haberler/her-guenuen-macerasna-hazr-yeni-opel-frontera-tuerkiye-de-.html",
        erisim: "2026-12-10",
        alanlar: ["bataryaKwh", "acKw"],
        tarih: "2025-05-17",
      },
    ],
    notlar: [
      {
        tr: 'Kaynakta "44 kWs kullanılabilir batarya kapasitesi" ve "11 kW yerleşik şarj cihazı" yazıyor. "100 kW\'lık doğru akım şarj istasyonu" istasyonun gücü olduğu için DC alanı boş. Opel fiyat listesinde 54 kWh "Uzun Menzil" sürümü de var; onun şarj gücü kaynakta yok.',
        en: 'The source states a "44 kWh usable battery capacity" and an "11 kW on-board charger". The "100 kW DC charging station" is the station\'s power, so the DC field is blank. Opel\'s price list also has a 54 kWh "Long Range" version; its charging power is not in the source.',
        az: 'Mənbədə "44 kWs istifadə oluna bilən batareya tutumu" və "11 kW daxili şarj cihazı" yazılıb. "100 kW-lıq sabit cərəyan şarj stansiyası" stansiyanın gücü olduğu üçün DC sahəsi boşdur. Opel qiymət siyahısında 54 kWh "Uzun məsafə" versiyası da var; onun şarj gücü mənbədə yoxdur.',
      },
    ],
  },
  {
    marka: "citroen",
    model: "ë-C3",
    slug: "citroen-e-c3",
    bataryaKwh: 44,
    acKw: [7.4, 11],
    kaynaklar: [
      {
        ad: "Citroën Türkiye — C3 / ë-C3 model sayfası",
        url: "https://www.citroen.com.tr/araclar/c3.html",
        erisim: "2026-12-10",
        alanlar: ["bataryaKwh", "acKw"],
      },
    ],
    notlar: [
      {
        tr: 'Sayfada AC için "AC-7,4 kW" ve "AC-11kW" ile şarj süreleri var; hangisinin standart, hangisinin opsiyon / donanım olduğu yazmıyor. "100 kW DC şarj ile" ifadesi istasyon gücüyle verilen süre olduğu için DC alanı boş. Brüt / net, çekiş ve soket türü yazmıyor.',
        en: 'The page gives charging times at "AC-7.4 kW" and "AC-11kW"; it does not say which is standard and which is an option / trim. "With 100 kW DC charging" is a time given at a station power, so the DC field is blank. Gross/net, drive layout and connector type are not stated.',
        az: 'Səhifədə AC üçün "AC-7,4 kW" və "AC-11kW" ilə şarj müddətləri var; hansının standart, hansının opsiya / komplektasiya olduğu yazılmayıb. "100 kW DC şarj ilə" ifadəsi stansiya gücü ilə verilən müddət olduğu üçün DC sahəsi boşdur. Brüt / net, çəkiş və soket növü yazılmayıb.',
      },
    ],
  },
  {
    marka: "peugeot",
    model: "E-208",
    slug: "peugeot-e-208",
    gorunenModel: "E-208 GT",
    bataryaKwh: 50,
    acKw: [7.4],
    kaynaklar: [
      {
        ad: "Peugeot Türkiye — 208 model sayfası",
        url: "https://www.peugeot.com.tr/peugeot-modelleri/208.html",
        erisim: "2026-12-10",
        alanlar: ["bataryaKwh"],
      },
      {
        ad: "Peugeot Türkiye basın — Elektrikli Peugeot 208 Türkiye'de yollara çıktı",
        url: "https://basin.peugeot.com.tr/elektrikli-peugeot-208-turkiyede-yollara-cikti",
        erisim: "2026-12-10",
        alanlar: ["acKw"],
        tarih: "2024-03-14",
      },
    ],
    notlar: [
      {
        tr: 'Basın bültenine göre elektrikli sürüm yalnızca GT donanımında ve "standart olarak 7,4 kW tek fazlı şarj cihazı" var. Model sayfasındaki "Hızlı Şarj (≥100 kW)" istasyon gücü olduğu için DC alanı boş. Çekiş ve soket türü yazmıyor.',
        en: 'According to the press release, the electric version comes only in GT trim with a "7.4 kW single-phase charger as standard". "Fast charging (≥100 kW)" on the model page is a station power, so the DC field is blank. Drive layout and connector type are not stated.',
        az: 'Mətbuat bülleteninə görə elektrikli versiya yalnız GT komplektasiyasındadır və "standart olaraq 7,4 kW bir fazalı şarj cihazı" var. Model səhifəsindəki "Sürətli şarj (≥100 kW)" stansiya gücü olduğu üçün DC sahəsi boşdur. Çəkiş və soket növü yazılmayıb.',
      },
    ],
  },
  {
    marka: "renault",
    model: "5 E-Tech",
    slug: "renault-5-e-tech",
    gorunenModel: "5 E-Tech (52 kWh)",
    cekis: "on",
    bataryaKwh: 52,
    acKw: [11],
    dcKw: 100,
    kaynaklar: [
      {
        ad: "Renault Türkiye — R5 E-Tech elektrikli teknik bilgiler",
        url: "https://www.renault.com.tr/elektrikli-araclar/r5-e-tech-elektrikli/teknik-bilgiler.html",
        erisim: "2026-12-10",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: 'Değerler Techno donanımı, "EV52 150 hp" sürüme ait ("100 kW DC / 11 kW AC şarj gücü"). Sayfada "çok yakında" olarak 40 kWh / AC 11 kW / DC 80 kW sürüm de var. Brüt / net, motor sayısı ve soket türü yazmıyor.',
        en: 'Values are for the Techno trim, "EV52 150 hp" version ("100 kW DC / 11 kW AC charging power"). The page also lists a "coming soon" 40 kWh / AC 11 kW / DC 80 kW version. Gross/net, motor count and connector type are not stated.',
        az: 'Dəyərlər Techno komplektasiyası, "EV52 150 hp" versiyasına aiddir ("100 kW DC / 11 kW AC şarj gücü"). Səhifədə "tezliklə" kimi 40 kWh / AC 11 kW / DC 80 kW versiya da var. Brüt / net, mühərrik sayı və soket növü yazılmayıb.',
      },
    ],
  },
  {
    marka: "renault",
    model: "4 E-Tech",
    slug: "renault-4-e-tech",
    cekis: "on",
    bataryaKwh: 52,
    acKw: [11],
    dcKw: 100,
    kaynaklar: [
      {
        ad: "Renault UK — Renault 4 E-Tech electric teknik özellikler (Birleşik Krallık)",
        url: "https://www.renault.co.uk/electric-vehicles/r4-e-tech-electric/specifications.html",
        erisim: "2026-12-23",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık sürümü, evolution+ donanımı, 150 hp motor: önden çekiş (\"fwd\"), batarya 52 kWh, AC 11 kW ve DC 100 kW şarj (\"ac 11kw + dc 100kw rapid charger\"). Brüt / net, motor sayısı ve soket türü yazmıyor. Renault Türkiye sitesinde Renault 4 sayfası yok.",
        en: "UK version, evolution+ trim, 150 hp motor: front-wheel drive (\"fwd\"), 52 kWh battery, AC 11 kW and DC 100 kW charging (\"ac 11kw + dc 100kw rapid charger\"). Gross / net, the number of motors and the socket type are not stated. Renault Türkiye has no Renault 4 page.",
        az: "Böyük Britaniya versiyası, evolution+ komplektasiyası, 150 hp mühərrik: ön təkər çəkişli (\"fwd\"), batareya 52 kWh, AC 11 kW və DC 100 kW şarj (\"ac 11kw + dc 100kw rapid charger\"). Brüt / net, mühərrik sayı və rozetka növü yazılmayıb. Renault Türkiyə saytında Renault 4 səhifəsi yoxdur.",
      },
    ],
  },
  {
    marka: "mercedes",
    model: "CLA 200+",
    slug: "mercedes-cla-elektrikli",
    gorunenModel: "CLA 200+ (elektrikli)",
    cekis: "arka",
    bataryaKwh: 85,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 320,
    kaynaklar: [
      {
        ad: "Mercedes-Benz Türkiye — CLA elektrikli, tüm teknik veriler",
        url: "https://www.mercedes-benz.com.tr/passengercars/models/saloon/cla-electric/overview.html",
        erisim: "2026-12-10",
        alanlar: ["bataryaKwh", "acKw", "dcKw", "cekis"],
      },
      {
        ad: "Mercedes-Benz Türkiye basın — Yeni CLA, Türkiye'ye özel versiyonuyla satışta",
        url: "https://medya.mercedes-benz.com.tr/yeni-cla-turkiyeye-ozel-versiyonuyla-satista/",
        erisim: "2026-12-10",
        alanlar: ["cekis"],
        tarih: "2026-05-08",
      },
    ],
    notlar: [
      {
        tr: 'Model sayfasında CLA 200+ için "Akü kullanılabilir enerji" 85 kWh, "Azami şarj gücü AC" 11 kW, "DC" 320 kW. Basın bülteni "AC şarj süresi, üç fazlı (22 kW)" satırı da veriyor; 22 kW\'ın opsiyon olup olmadığı yazmadığı için burada model sayfasındaki 11 kW gösteriliyor. Bültene göre arkadan itiş; e-motor satırında "iki hızlı" senkron makine yazıyor (motor sayısı ayrıca belirtilmediği için boş).',
        en: 'The model page lists, for the CLA 200+, "usable battery energy" 85 kWh, "maximum AC charging power" 11 kW and DC 320 kW. The press release also has an "AC charging time, three-phase (22 kW)" row; it does not say whether 22 kW is an option, so the model page\'s 11 kW is shown here. Per the release: rear-wheel drive; the e-motor row lists a "two-speed" synchronous machine (the motor count is not stated separately, so it is blank).',
        az: 'Model səhifəsində CLA 200+ üçün "istifadə oluna bilən akkumulyator enerjisi" 85 kWh, "maksimum AC şarj gücü" 11 kW, DC 320 kW. Mətbuat bülleteni "AC şarj müddəti, üç fazalı (22 kW)" sətri də verir; 22 kW-ın opsiya olub-olmadığı yazılmadığı üçün burada model səhifəsindəki 11 kW göstərilir. Bülletenə görə arxa çəkiş; e-mühərrik sətrində "iki sürətli" sinxron maşın yazılıb (mühərrik sayı ayrıca göstərilmədiyi üçün boşdur).',
      },
    ],
  },
  {
    marka: "bmw",
    model: "iX1 eDrive20",
    slug: "bmw-ix1",
    kasa: "suv",
    cekis: "on",
    bataryaKwh: 64.8,
    acKw: [11, 22],
    dcKw: 130,
    kaynaklar: [
      {
        ad: "BMW Türkiye — iX1 teknik veriler (sayfa başlığı “BMW iX1 SUV (U11)”; menzil donanıma göre 460–516 km WLTP aralığı olarak verildiği için yazılmadı)",
        url: "https://www.bmw.com.tr/tr/all-models/i-series/ix1/bmw-ix1-technical-data.html",
        erisim: "2026-12-29",
        alanlar: ["kasa"],
      },
      {
        ad: "BMW Türkiye — iX1 teknik veriler",
        url: "https://www.bmw.com.tr/tr/all-models/i-series/ix1/bmw-ix1-technical-data.html",
        erisim: "2026-12-10",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: 'Değerler iX1 eDrive20 (önden çekiş) için. Sayfada AC "11 / 22" kW yazıyor; 22 kW\'ın hangi donanım ya da opsiyonla geldiği yazmıyor. iX1 xDrive30 (dört çeker) aynı batarya ve şarj değerlerine sahip. Brüt / net, motor sayısı ve soket türü yazmıyor.',
        en: 'Values are for the iX1 eDrive20 (front-wheel drive). The page lists AC as "11 / 22" kW without saying which trim or option gives 22 kW. The iX1 xDrive30 (all-wheel drive) has the same battery and charging values. Gross/net, motor count and connector type are not stated.',
        az: 'Dəyərlər iX1 eDrive20 (ön çəkiş) üçündür. Səhifədə AC "11 / 22" kW yazılıb; 22 kW-ın hansı komplektasiya və ya opsiya ilə gəldiyi yazılmayıb. iX1 xDrive30 (dörd təkər çəkişli) eyni batareya və şarj dəyərlərinə malikdir. Brüt / net, mühərrik sayı və soket növü yazılmayıb.',
      },
    ],
  },
  {
    marka: "bmw",
    // Katalogdaki "iX xDrive50" yerine: BMW Türkiye'nin yeni iX (I20) teknik veri sayfasında seçilebilen tek sürüm xDrive60
    model: "iX xDrive60",
    slug: "bmw-ix",
    cekis: "dortCeker",
    bataryaKwh: 109.1,
    acKw: [11, 22],
    dcKw: 195,
    kaynaklar: [
      {
        ad: "BMW Türkiye — yeni iX teknik veriler (Model seçin: BMW iX xDrive60)",
        url: "https://www.bmw.com.tr/tr/all-models/i-series/ix/bmw-ix-technical-data.html",
        erisim: "2026-12-21",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: 'Değerler BMW Türkiye teknik veri sayfasında "BMW iX xDrive60" seçiliyken: güç aktarım tipi "Dört çeker sistem", batarya kapasitesi 109,1 kWh, en yüksek DC 195 kW, en yüksek AC "11 / 22" kW (22 kW\'ın hangi donanım ya da opsiyonla geldiği yazmıyor). Sayfa ilk açıldığında, model seçimi yüklenmeden önce aynı tabloda 108 kWh ve farklı bir WLTP menzili görünüyordu; seçili sürümün değeri yazıldı. Motor sayısı, brüt / net ve soket türü yazmıyor. Önceki iX xDrive50 sürümü sayfada seçilemiyor.',
        en: 'Values with "BMW iX xDrive60" selected on BMW Turkey\'s technical data page: drivetrain "all-wheel drive", battery capacity 109.1 kWh, maximum DC 195 kW, maximum AC "11 / 22" kW (the page does not say which trim or option gives 22 kW). When the page first loaded, before the model selector appeared, the same table showed 108 kWh and a different WLTP range; the value for the selected version is used. Motor count, gross/net and connector type are not stated. The earlier iX xDrive50 cannot be selected on the page.',
        az: 'Dəyərlər BMW Türkiyənin texniki məlumat səhifəsində "BMW iX xDrive60" seçilmiş halda: ötürmə növü "dörd təkər çəkişi", batareya tutumu 109,1 kWh, maksimum DC 195 kW, maksimum AC "11 / 22" kW (22 kW-ın hansı komplektasiya və ya opsiya ilə gəldiyi yazılmayıb). Səhifə ilk açılanda, model seçimi yüklənməzdən əvvəl eyni cədvəldə 108 kWh və fərqli WLTP məsafəsi görünürdü; seçilmiş versiyanın dəyəri yazıldı. Mühərrik sayı, brüt / net və soket növü yazılmayıb. Əvvəlki iX xDrive50 versiyası səhifədə seçilə bilmir.',
      },
    ],
  },
  {
    marka: "bmw",
    model: "i5 eDrive40",
    slug: "bmw-i5",
    cekis: "arka",
    bataryaKwh: 81.2,
    acKw: [11],
    dcKw: 205,
    kaynaklar: [
      {
        ad: "BMW Türkiye — BMW i5 Sedan teknik veriler (Model seçin: BMW i5 eDrive40)",
        url: "https://www.bmw.com.tr/tr/all-models/bmw-i/i5/bmw-i5-teknik-veriler.html",
        erisim: "2026-12-22",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: 'Değerler BMW Türkiye teknik veri sayfasında "BMW i5 eDrive40" seçiliyken: güç aktarım tipi "Arkadan itiş", batarya kapasitesi 81,2 kWsa, en yüksek DC şarj gücü 205 kW, en yüksek AC şarj gücü 11 kW. Aynı sayfada xDrive40 Sedan ve M60 de seçilebiliyor. Not: 21 Aralık\'ta BMW\'nin i5 genel bakış sayfasının sık sorulan sorular bölümünde eDrive40 için "200 kW" DC yazıyordu; teknik tablodaki 205 kW yazıldı. Motor sayısı, brüt / net ve soket türü yazmıyor.',
        en: 'Values with "BMW i5 eDrive40" selected on BMW Turkey\'s technical data page: drivetrain "rear-wheel drive", battery capacity 81.2 kWh, maximum DC charging power 205 kW, maximum AC charging power 11 kW. The xDrive40 Sedan and M60 can also be selected on the same page. Note: on 21 December, the FAQ section of BMW\'s i5 overview page said "200 kW" DC for the eDrive40; the 205 kW in the technical table is used. Motor count, gross/net and connector type are not stated.',
        az: 'Dəyərlər BMW Türkiyənin texniki məlumat səhifəsində "BMW i5 eDrive40" seçilmiş halda: ötürmə növü "arxa çəkiş", batareya tutumu 81,2 kWh, maksimum DC şarj gücü 205 kW, maksimum AC şarj gücü 11 kW. Eyni səhifədə xDrive40 Sedan və M60 da seçilə bilir. Qeyd: 21 dekabrda BMW-nin i5 ümumi baxış səhifəsinin tez-tez verilən suallar bölməsində eDrive40 üçün DC "200 kW" yazılmışdı; texniki cədvəldəki 205 kW yazıldı. Mühərrik sayı, brüt / net və soket növü yazılmayıb.',
      },
    ],
  },
  {
    marka: "tesla",
    model: "Model S Plaid",
    slug: "tesla-model-s",
    cekis: "dortCeker",
    motorSayisi: 3,
    dcKw: 250,
    kaynaklar: [
      {
        ad: "Tesla Türkiye — Model S sayfası, “Model S Özellikleri” (Model S Plaid)",
        url: "https://www.tesla.com/tr_TR/models",
        erisim: "2026-12-22",
        alanlar: ["cekis", "motorSayisi", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Değerler Tesla Türkiye'nin Model S sayfasındaki Model S Plaid için: \"üç motorlu dört çeker\", \"Maksimum Süperşarj 250 kW\". Aynı sayfada çift motorlu dört çeker Model S sürümü de var. Batarya kapasitesi, AC şarj gücü ve soket sayfada yok, boş bırakıldı.",
        en: "Values are for the Model S Plaid on Tesla Turkey's Model S page: \"tri-motor all-wheel drive\", \"Maximum Supercharging 250 kW\". The same page also lists a dual-motor all-wheel drive Model S. Battery capacity, AC charging power and connector are not on the page and are left blank.",
        az: "Dəyərlər Tesla Türkiyənin Model S səhifəsindəki Model S Plaid üçündür: \"üç mühərrikli dörd təkər çəkişi\", \"Maksimum Supercharging 250 kW\". Eyni səhifədə iki mühərrikli dörd təkər çəkişli Model S versiyası da var. Batareya tutumu, AC şarj gücü və soket səhifədə yoxdur, boş saxlanıldı.",
      },
    ],
  },
  {
    marka: "bmw",
    model: "i4 eDrive40",
    slug: "bmw-i4",
    kasa: "coupe",
    kaynaklar: [
      {
        ad: "BMW Türkiye — BMW i4 eDrive40 Gran Coupé model sayfası",
        url: "https://www.bmw.com.tr/tr/all-models/i-series/i4/i4-gran-coupe-2024-g26bev.html",
        erisim: "2026-12-22",
        alanlar: [],
      },
      {
        ad: "BMW Türkiye — BMW i4 Gran Coupé model sayfası (model adı \"Gran Coupé\")",
        url: "https://www.bmw.com.tr/tr/all-models/i-series/i4/i4-gran-coupe-2024-g26bev.html",
        erisim: "2027-01-02",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Teknik değer yazılmadı, çünkü BMW Türkiye'nin iki sayfası birbirini tutmuyor: model sayfası i4 eDrive40 için 160 kW motor gücü yazıyor, eDrive40 adresli teknik veri sayfası ise 295 kW dört çeker bir sürümün tablosunu gösteriyor. Sayfa düzelince değerler eklenecek.",
        en: "No technical values are given because two BMW Turkey pages contradict each other: the model page states 160 kW motor power for the i4 eDrive40, while the technical data page at the eDrive40 address shows the table of a 295 kW all-wheel drive version. Values will be added once the page is corrected.",
        az: "Texniki dəyər yazılmadı, çünki BMW Türkiyənin iki səhifəsi bir-birinə uyğun gəlmir: model səhifəsi i4 eDrive40 üçün 160 kW mühərrik gücü yazır, eDrive40 ünvanlı texniki məlumat səhifəsi isə 295 kW dörd təkər çəkişli versiyanın cədvəlini göstərir. Səhifə düzələndə dəyərlər əlavə olunacaq.",
      },
    ],
  },
  {
    marka: "mercedes",
    model: "EQE 350+",
    gorunenModel: "EQE Sedan",
    slug: "mercedes-eqe",
    kaynaklar: [
      {
        ad: "Mercedes-Benz Türkiye — EQE Sedan sayfası",
        url: "https://www.mercedes-benz.com.tr/passengercars/models/saloon/eqe.html",
        erisim: "2026-12-22",
        alanlar: [],
      },
    ],
    notlar: [
      {
        tr: "Mercedes-Benz Türkiye'nin EQE Sedan sayfası hâlâ açık ama teknik değer içermiyor ve model, güncel model listesinde görünmüyor (22 Aralık 2026). Bu yüzden teknik alanlar boş.",
        en: "Mercedes-Benz Turkey's EQE Sedan page is still online but contains no technical values, and the model does not appear in the current model list (22 December 2026). The technical fields are therefore blank.",
        az: "Mercedes-Benz Türkiyənin EQE Sedan səhifəsi hələ açıqdır, amma texniki dəyər yoxdur və model hazırkı model siyahısında görünmür (22 dekabr 2026). Buna görə texniki sahələr boşdur.",
      },
    ],
  },
  {
    marka: "mercedes",
    model: "EQB 350 4MATIC",
    gorunenModel: "EQB",
    slug: "mercedes-eqb",
    kaynaklar: [
      {
        ad: "Mercedes-Benz Türkiye — EQB sayfası",
        url: "https://www.mercedes-benz.com.tr/passengercars/models/suv/eqb.html",
        erisim: "2026-12-22",
        alanlar: [],
      },
    ],
    notlar: [
      {
        tr: "Mercedes-Benz Türkiye'nin EQB sayfası hâlâ açık ama teknik değer içermiyor ve model, güncel model listesinde görünmüyor (22 Aralık 2026). Bu yüzden teknik alanlar boş.",
        en: "Mercedes-Benz Turkey's EQB page is still online but contains no technical values, and the model does not appear in the current model list (22 December 2026). The technical fields are therefore blank.",
        az: "Mercedes-Benz Türkiyənin EQB səhifəsi hələ açıqdır, amma texniki dəyər yoxdur və model hazırkı model siyahısında görünmür (22 dekabr 2026). Buna görə texniki sahələr boşdur.",
      },
    ],
  },
  {
    marka: "volkswagen",
    model: "ID.4 Pure",
    slug: "volkswagen-id4",
    bataryaKwh: 52,
    bataryaTuru: "net",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "Volkswagen Türkiye — ID.4 model sayfası, “Elektrikli Motor ve Batarya”",
        url: "https://binekarac.vw.com.tr/tr/modeller-fiyatlar/arac-modelleri/id4.html",
        erisim: "2026-12-22",
        alanlar: ["bataryaKwh"],
      },
      {
        ad: "Volkswagen Birleşik Krallık — ID.4 model sayfası (\"The All Electric Family SUV\"; ID.4 Pure Essential / Pure Match 52 kWh 170PS)",
        url: "https://www.volkswagen.co.uk/en/electric-and-hybrid/electric-cars/id4.html",
        erisim: "2027-01-02",
        alanlar: ["bataryaKwh", "kasa"],
      },
    ],
    notlar: [
      {
        tr: "Volkswagen Türkiye sayfasındaki tek donanım seviyesi \"Pure\": \"net 52 kWh batarya kapasitesi\", 125 kW motor. DC için yalnızca yaklaşık süre var (%10–80, 25 dakika); AC ve DC şarj gücü, çekiş ve soket okunan bölümlerde yazmıyor, boş bırakıldı.",
        en: "The only trim on Volkswagen Turkey's page is \"Pure\": \"net 52 kWh battery capacity\", 125 kW motor. For DC only an approximate time is given (10–80%, 25 minutes); AC and DC charging power, drivetrain and connector are not stated in the sections read and are left blank.",
        az: "Volkswagen Türkiyə səhifəsindəki yeganə komplektasiya \"Pure\"dur: \"net 52 kWh batareya tutumu\", 125 kW mühərrik. DC üçün yalnız təxmini müddət var (%10–80, 25 dəqiqə); AC və DC şarj gücü, çəkiş və soket oxunan bölmələrdə yazılmayıb, boş saxlanıldı.",
      },
      {
        tr: "2 Ocak 2027: Volkswagen Türkiye'nin ID.4 sayfası artık model listesine yönleniyor ve listede ID.4 yok (model Türkiye'de satıştan kalkmış olabilir). Volkswagen Birleşik Krallık sayfası aynı giriş sürümünü (ID.4 Pure, 52 kWh, 170 PS) ve SUV kasa tipini veriyor; Birleşik Krallık'ta ayrıca 77 / 79 kWh Pro ve GTX sürümleri var.",
        en: "2 January 2027: Volkswagen Turkey's ID.4 page now redirects to the model list and the list no longer includes the ID.4 (the model may have been withdrawn from sale in Türkiye). Volkswagen UK's page gives the same entry version (ID.4 Pure, 52 kWh, 170 PS) and the SUV body type; the UK also offers 77 / 79 kWh Pro and GTX versions.",
        az: "2 yanvar 2027: Volkswagen Türkiyənin ID.4 səhifəsi artıq model siyahısına yönləndirir və siyahıda ID.4 yoxdur (model Türkiyədə satışdan çıxarılmış ola bilər). Volkswagen Böyük Britaniya səhifəsi eyni giriş versiyasını (ID.4 Pure, 52 kWh, 170 PS) və SUV kuzov tipini verir; Böyük Britaniyada həmçinin 77 / 79 kWh Pro və GTX versiyaları var.",
      },
    ],
  },
  {
    marka: "audi",
    model: "Q4 SUV e-tron",
    slug: "audi-q4-e-tron",
    dcKw: 185,
    kaynaklar: [
      {
        ad: "Audi Türkiye — Q4 SUV e-tron, “Menzil & Şarj”",
        url: "https://www.audi.com.tr/tr/modeller/q4-e-tron/q4-suv-e-tron/reach-charging/",
        erisim: "2026-12-22",
        alanlar: ["dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Audi Türkiye sayfası \"185 kW'a kadar maksimum DC şarj gücü\" yazıyor, ama bunun hangi sürüme ait olduğunu belirtmiyor. Sayfadaki \"11 kW'a kadar\" ifadesi e-tron kompakt şarj ekipmanı için, bu yüzden aracın AC gücü boş. Batarya kapasitesi, çekiş ve soket yazmıyor.",
        en: "Audi Turkey's page states \"maximum DC charging power of up to 185 kW\" but does not say which version it applies to. The \"up to 11 kW\" on the page refers to the e-tron compact charging equipment, so the car's AC power is blank. Battery capacity, drivetrain and connector are not stated.",
        az: "Audi Türkiyə səhifəsi \"185 kW-a qədər maksimum DC şarj gücü\" yazır, amma bunun hansı versiyaya aid olduğunu göstərmir. Səhifədəki \"11 kW-a qədər\" ifadəsi e-tron kompakt şarj avadanlığı üçündür, ona görə avtomobilin AC gücü boşdur. Batareya tutumu, çəkiş və soket yazılmayıb.",
      },
    ],
  },
  {
    marka: "byd",
    model: "Dolphin Surf",
    slug: "byd-dolphin-surf",
    cekis: "on",
    bataryaKwh: 43.2,
    acKw: [11],
    dcKw: 85,
    soket: "CCS2",
    kaynaklar: [
      {
        ad: "BYD Europe — DOLPHIN SURF teknik özellikler belgesi (Avrupa, PDF \"Dolphin_surf-0625-BPS-EN-V2NEW\")",
        url: "https://www.byd.com/material/byd-site/eu/pdfs/dolphin-surf/Dolphin_surf-0625-BPS-EN-V2NEW.pdf",
        tarih: "2025-06",
        erisim: "2026-12-26",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "BYD Europe — DOLPHIN SURF tanıtım duyurusu ve teknik tablosu",
        url: "https://www.byd.com/eu/news-list/BYD_brings_fun_future_ready_DOLPHIN_SURF_to_European_customers",
        erisim: "2026-12-22",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Avrupa sürümü. Değerler Boost ve Comfort için: BYD Blade (LFP) 43,2 kWh batarya, en fazla 85 kW DC. Giriş sürümü Active 30 kWh ve 65 kW DC. Önden çekiş, şarj soketi CCS2, üç fazlı 11 kW AC tüm sürümlerde. BYD Europe teknik özellikler belgesi (dosya adında 06/2025, PDF Ağustos 2025) bu değerleri doğruluyor (26 Aralık 2026).",
        en: "European version. Values are for Boost and Comfort: BYD Blade (LFP) 43.2 kWh battery, up to 85 kW DC. The entry Active version has 30 kWh and 65 kW DC. Front-wheel drive, CCS2 charging port, three-phase 11 kW AC on all versions. The BYD Europe specification document (06/2025 in the file name, PDF August 2025) confirms these values (26 December 2026).",
        az: "Avropa versiyası. Dəyərlər Boost və Comfort üçündür: BYD Blade (LFP) 43,2 kWh batareya, maksimum 85 kW DC. Başlanğıc Active versiyası 30 kWh və 65 kW DC. Ön təkər çəkişli, şarj rozetkası CCS2, üç fazalı 11 kW AC bütün versiyalarda. BYD Europe texniki xüsusiyyətlər sənədi (fayl adında 06/2025, PDF avqust 2025) bu dəyərləri təsdiqləyir (26 dekabr 2026).",
      },
    ],
  },
  {
    marka: "byd",
    model: "Tang",
    slug: "byd-tang",
    cekis: "dortCeker",
    bataryaKwh: 108.8,
    acKw: [11],
    dcKw: 170,
    soket: "CCS2",
    menzilKm: 530,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "BYD Europe — TANG teknik özellikler belgesi (Avrupa, PDF \"TANG-0524-BPS-EN-V6-web\")",
        url: "https://www.byd.com/material/byd-site/eu/pdfs/tang/TANG-0524-BPS-EN-V6-web.pdf",
        tarih: "2024-05",
        erisim: "2026-12-26",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "BYD Europe — TANG model sayfası",
        url: "https://www.byd.com/eu/electric-cars/tang",
        erisim: "2026-12-22",
        alanlar: ["cekis", "bataryaKwh", "dcKw"],
      },
      {
        ad: "BYD Türkiye — TANG model sayfası",
        url: "https://www.bydauto.com.tr/tang",
        erisim: "2026-12-29",
        alanlar: ["menzilKm", "kasa"],
      },
    ],
    notlar: [
      {
        tr: "Avrupa sürümü (Flagship), 7 koltuklu. BYD Europe teknik özellikler belgesi (dosya adında 05/2024, PDF Haziran 2024): BYD Blade (LFP) 108,8 kWh, 640 V nominal; şarj soketi CCS2, AC en çok 11 kW (11 kW üç faz ile %0–100 11 saat), DC en çok 170 kW (%10–80 46 dk). Çekiş \"Intelligent 4WD\", 380 kW; tork \"ön 350 / arka 350 N·m\" olarak verilmiş, motor sayısı ayrıca yazmıyor. Batarya ve DC değerleri model sayfasıyla aynı.",
        en: "European version (Flagship), 7 seats. BYD Europe specification document (05/2024 in the file name, PDF June 2024): BYD Blade (LFP) 108.8 kWh, 640 V nominal; CCS2 charging port, AC up to 11 kW (0–100% in 11 h on 11 kW three-phase), DC up to 170 kW (10–80% in 46 min). Drive \"Intelligent 4WD\", 380 kW; torque is given as \"front 350 / rear 350 N·m\", the number of motors is not stated separately. Battery and DC values match the model page.",
        az: "Avropa versiyası (Flagship), 7 oturacaqlı. BYD Europe texniki xüsusiyyətlər sənədi (fayl adında 05/2024, PDF iyun 2024): BYD Blade (LFP) 108,8 kWh, 640 V nominal; şarj rozetkası CCS2, AC ən çox 11 kW (11 kW üç faza ilə 0–100% 11 saat), DC ən çox 170 kW (10–80% 46 dəq). Çəkiş \"Intelligent 4WD\", 380 kW; fırlanma momenti \"ön 350 / arxa 350 N·m\" kimi verilib, mühərrik sayı ayrıca yazılmayıb. Batareya və DC dəyərləri model səhifəsi ilə eynidir.",
      },
    ],
  },
  {
    marka: "byd",
    model: "Han",
    slug: "byd-han",
    cekis: "dortCeker",
    bataryaKwh: 85.4,
    acKw: [7],
    dcKw: 120,
    soket: "CCS2",
    menzilKm: 521,
    menzilOlcumu: "WLTP",
    kaynaklar: [
      {
        ad: "BYD Europe — HAN teknik özellikler belgesi (Avrupa, PDF \"HAN-0224-BPS-EN-V5-web\")",
        url: "https://www.byd.com/material/byd-site/eu/pdfs/han/HAN-0224-BPS-EN-V5-web.pdf",
        tarih: "2024-02",
        erisim: "2026-12-26",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "BYD Europe — HAN model sayfası",
        url: "https://www.byd.com/eu/electric-cars/han",
        erisim: "2026-12-22",
        alanlar: ["cekis"],
      },
      {
        ad: "BYD Türkiye — HAN model sayfası",
        url: "https://www.bydauto.com.tr/han",
        erisim: "2026-12-29",
        alanlar: ["menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Avrupa sürümü (Executive ve Emerald Edition aynı değerler). BYD Europe teknik özellikler belgesi (dosya adında 02/2024, PDF Şubat 2024): BYD Blade (LFP) 85,4 kWh, 569,6 V nominal; şarj soketi CCS2, AC en çok 7 kW (7 kW tek faz ile %0–100 14,4 saat), DC en çok 120 kW (%10–80 48 dk). Dört çeker (AWD), 380 kW; motor sayısı ayrıca yazmıyor. Model sayfasında batarya ve şarj güçleri yok.",
        en: "European version (Executive and Emerald Edition share the values). BYD Europe specification document (02/2024 in the file name, PDF February 2024): BYD Blade (LFP) 85.4 kWh, 569.6 V nominal; CCS2 charging port, AC up to 7 kW (0–100% in 14.4 h on 7 kW single-phase), DC up to 120 kW (10–80% in 48 min). All-wheel drive (AWD), 380 kW; the number of motors is not stated separately. The model page gives no battery or charging power.",
        az: "Avropa versiyası (Executive və Emerald Edition eyni dəyərlər). BYD Europe texniki xüsusiyyətlər sənədi (fayl adında 02/2024, PDF fevral 2024): BYD Blade (LFP) 85,4 kWh, 569,6 V nominal; şarj rozetkası CCS2, AC ən çox 7 kW (7 kW tək faza ilə 0–100% 14,4 saat), DC ən çox 120 kW (10–80% 48 dəq). Dörd təkər çəkişli (AWD), 380 kW; mühərrik sayı ayrıca yazılmayıb. Model səhifəsində batareya və şarj gücləri yoxdur.",
      },
    ],
  },
  {
    marka: "byd",
    model: "Atto 3 EVO Design",
    slug: "byd-atto-3-evo",
    surumGrubu: "byd-atto-3-evo",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 74.8,
    acKw: [11],
    dcKw: 220,
    soket: "CCS2",
    kaynaklar: [
      {
        ad: "BYD Europe — ATTO 3 EVO teknik özellikler belgesi (Avrupa, PDF \"ATTO 3 EVO-0126-BPS-EN-V1\")",
        url: "https://www.byd.com/material/byd-site/eu/pdfs/atto3-evo/ATTO%203%20EVO-0126-BPS-EN-V1.pdf",
        tarih: "2026-02",
        erisim: "2026-12-26",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "BYD Europe — ATTO 3 EVO model sayfası (Avrupa)",
        url: "https://www.byd.com/eu/electric-cars/atto-3-evo",
        erisim: "2026-12-26",
        alanlar: [],
      },
    ],
    notlar: [
      {
        tr: "Avrupa sürümü, Design: arkadan itiş (RWD), yalnızca arka motor (sabit mıknatıslı senkron; ön motor yok), en çok 230 kW. BYD Blade (LFP) batarya 74,8 kWh (brüt / net yazmıyor), 499,2 V nominal; 800 V e-Platform 3.0. Şarj soketi CCS2, AC en çok 11 kW (11 kW üç faz ile %0–100 8 saat), DC en çok 220 kW (%10–80 25 dk). Belge Şubat 2026'da oluşturulmuş (Avrupa, Design ve Excellence donanımları).",
        en: "European version, Design: rear-wheel drive (RWD), rear motor only (permanent magnet synchronous; no front motor), up to 230 kW. BYD Blade (LFP) battery 74.8 kWh (gross / net not stated), 499.2 V nominal; 800 V e-Platform 3.0. Charging port CCS2, AC up to 11 kW (0–100% in 8 h on 11 kW three-phase), DC up to 220 kW (10–80% in 25 min). The document was created in February 2026 (Europe, Design and Excellence trims).",
        az: "Avropa versiyası, Design: arxa təkər çəkişli (RWD), yalnız arxa mühərrik (daimi maqnitli sinxron; ön mühərrik yoxdur), ən çox 230 kW. BYD Blade (LFP) batareya 74,8 kWh (brüt / net yazılmayıb), 499,2 V nominal; 800 V e-Platform 3.0. Şarj rozetkası CCS2, AC ən çox 11 kW (11 kW üç faza ilə 0–100% 8 saat), DC ən çox 220 kW (10–80% 25 dəq). Sənəd 2026-cı ilin fevralında yaradılıb (Avropa, Design və Excellence komplektləri).",
      },
    ],
  },
  {
    marka: "byd",
    model: "Atto 3 EVO Excellence",
    slug: "byd-atto-3-evo-excellence",
    surumGrubu: "byd-atto-3-evo",
    motorSayisi: 2,
    cekis: "dortCeker",
    bataryaKwh: 74.8,
    acKw: [11],
    dcKw: 220,
    soket: "CCS2",
    kaynaklar: [
      {
        ad: "BYD Europe — ATTO 3 EVO teknik özellikler belgesi (Avrupa, PDF \"ATTO 3 EVO-0126-BPS-EN-V1\")",
        url: "https://www.byd.com/material/byd-site/eu/pdfs/atto3-evo/ATTO%203%20EVO-0126-BPS-EN-V1.pdf",
        tarih: "2026-02",
        erisim: "2026-12-26",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "BYD Europe — ATTO 3 EVO model sayfası (Avrupa)",
        url: "https://www.byd.com/eu/electric-cars/atto-3-evo",
        erisim: "2026-12-26",
        alanlar: [],
      },
    ],
    notlar: [
      {
        tr: "Avrupa sürümü, Excellence: dört çeker (AWD), ön (AC asenkron) + arka (sabit mıknatıslı senkron) motor, en çok 330 kW. BYD Blade (LFP) batarya 74,8 kWh (brüt / net yazmıyor), 499,2 V nominal; 800 V e-Platform 3.0. Şarj soketi CCS2, AC en çok 11 kW (11 kW üç faz ile %0–100 8 saat), DC en çok 220 kW (%10–80 25 dk). Belge Şubat 2026'da oluşturulmuş (Avrupa, Design ve Excellence donanımları). Fotoğraflar Atto 3 EVO Design ile ortak.",
        en: "European version, Excellence: all-wheel drive (AWD), front (AC asynchronous) + rear (permanent magnet synchronous) motor, up to 330 kW. BYD Blade (LFP) battery 74.8 kWh (gross / net not stated), 499.2 V nominal; 800 V e-Platform 3.0. Charging port CCS2, AC up to 11 kW (0–100% in 8 h on 11 kW three-phase), DC up to 220 kW (10–80% in 25 min). The document was created in February 2026 (Europe, Design and Excellence trims). Photos are shared with the Atto 3 EVO Design.",
        az: "Avropa versiyası, Excellence: dörd təkər çəkişli (AWD), ön (AC asinxron) + arxa (daimi maqnitli sinxron) mühərrik, ən çox 330 kW. BYD Blade (LFP) batareya 74,8 kWh (brüt / net yazılmayıb), 499,2 V nominal; 800 V e-Platform 3.0. Şarj rozetkası CCS2, AC ən çox 11 kW (11 kW üç faza ilə 0–100% 8 saat), DC ən çox 220 kW (10–80% 25 dəq). Sənəd 2026-cı ilin fevralında yaradılıb (Avropa, Design və Excellence komplektləri). Fotoşəkillər Atto 3 EVO Design ilə ortaqdır.",
      },
    ],
  },
  {
    marka: "xpeng",
    model: "L03 Long Range",
    slug: "xpeng-l03",
    surumGrubu: "xpeng-l03",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 70.4,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 236,
    kaynaklar: [
      {
        ad: "XPENG Deutschland — L03 Preisliste und technische Daten (Almanya, PDF)",
        url: "https://s-cdn.xpeng.com/commoncms/prod/2026-11-06/37c883ebfd164c0d8287756b8c20ae93.pdf?name=Germany_L03_TechSpecs_112026",
        tarih: "2026-11",
        erisim: "2026-12-25",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "XPENG Deutschland — L03 model sayfası (Almanya)",
        url: "https://www.xpeng.com/de/model/L03",
        erisim: "2026-12-25",
        alanlar: [],
      },
    ],
    notlar: [
      {
        tr: "Almanya teknik veri belgesi (Kasım 2026), Long Range: arkadan itiş (\"Heckantrieb\"), tek arka motor (183 kW), LFP batarya brüt 71,1 / net 70,4 kWh, AC en çok 11 kW, DC en çok 236 kW (%10–80 20 dk). Aynı batarya Performance / Performance Ultra (dört çeker, ön + arka motor) sürümlerinde de var. Standard Range: arkadan itiş, net 57,6 kWh, DC 193 kW. PowerX Long Range menzil uzatıcılı (benzinli jeneratörlü) sürümdür, burada değil. Şarj bağlantısı belgede \"CSS\" yazıyor (büyük olasılıkla CCS); bu yüzden soket alanı boş bırakıldı.",
        en: "Germany technical data sheet (November 2026), Long Range: rear-wheel drive (\"Heckantrieb\"), single rear motor (183 kW), LFP battery 71.1 kWh gross / 70.4 kWh net, AC up to 11 kW, DC up to 236 kW (10–80% in 20 min). The same battery is used in the Performance / Performance Ultra versions (all-wheel drive, front + rear motor). Standard Range: rear-wheel drive, 57.6 kWh net, DC 193 kW. PowerX Long Range is the range-extender (petrol generator) version and is not covered here. The charging connector is written as \"CSS\" in the document (most likely CCS), so the socket field is left empty.",
        az: "Almaniya texniki məlumat sənədi (noyabr 2026), Long Range: arxa təkər çəkişli (\"Heckantrieb\"), tək arxa mühərrik (183 kW), LFP batareya brüt 71,1 / net 70,4 kWh, AC ən çox 11 kW, DC ən çox 236 kW (10–80% 20 dəq). Eyni batareya Performance / Performance Ultra (dörd təkər çəkişli, ön + arxa mühərrik) versiyalarında da var. Standard Range: arxa təkər çəkişli, net 57,6 kWh, DC 193 kW. PowerX Long Range məsafə artırıcılı (benzin generatorlu) versiyadır, burada deyil. Şarj bağlantısı sənəddə \"CSS\" yazılıb (çox güman ki CCS); buna görə rozetka sahəsi boş saxlanıldı.",
      },
    ],
  },
  {
    marka: "xpeng",
    model: "L03 Standard Range",
    slug: "xpeng-l03-standard-range",
    surumGrubu: "xpeng-l03",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 57.6,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 193,
    kaynaklar: [
      {
        ad: "XPENG Deutschland — L03 Preisliste und technische Daten (Almanya, PDF)",
        url: "https://s-cdn.xpeng.com/commoncms/prod/2026-11-06/37c883ebfd164c0d8287756b8c20ae93.pdf?name=Germany_L03_TechSpecs_112026",
        tarih: "2026-11",
        erisim: "2026-12-26",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Almanya teknik veri belgesi (Kasım 2026), Standard Range: arkadan itiş (\"Heckantrieb\"), tek elektrik motoru (en çok 163 kW), LFP batarya brüt 58,2 / net 57,6 kWh, AC en çok 11 kW (%5–100 6,8 saat), DC en çok 193 kW (%10–80 22 dk). Şarj bağlantısı belgede \"CSS\" yazıyor (büyük olasılıkla CCS); bu yüzden soket alanı boş bırakıldı. Fotoğraflar L03 Long Range ile ortak.",
        en: "Germany technical data sheet (November 2026), Standard Range: rear-wheel drive (\"Heckantrieb\"), single electric motor (up to 163 kW), LFP battery 58.2 kWh gross / 57.6 kWh net, AC up to 11 kW (5–100% in 6.8 h), DC up to 193 kW (10–80% in 22 min). The charging connector is written as \"CSS\" in the document (most likely CCS), so the socket field is left empty. Photos are shared with the L03 Long Range.",
        az: "Almaniya texniki məlumat sənədi (noyabr 2026), Standard Range: arxa təkər çəkişli (\"Heckantrieb\"), tək elektrik mühərriki (ən çox 163 kW), LFP batareya brüt 58,2 / net 57,6 kWh, AC ən çox 11 kW (5–100% 6,8 saat), DC ən çox 193 kW (10–80% 22 dəq). Şarj bağlantısı sənəddə \"CSS\" yazılıb (çox güman ki CCS); buna görə rozetka sahəsi boş saxlanıldı. Fotoşəkillər L03 Long Range ilə ortaqdır.",
      },
    ],
  },
  {
    marka: "xpeng",
    model: "L03 Performance / Performance Ultra",
    slug: "xpeng-l03-performance",
    surumGrubu: "xpeng-l03",
    motorSayisi: 2,
    cekis: "dortCeker",
    bataryaKwh: 70.4,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 236,
    kaynaklar: [
      {
        ad: "XPENG Deutschland — L03 Preisliste und technische Daten (Almanya, PDF)",
        url: "https://s-cdn.xpeng.com/commoncms/prod/2026-11-06/37c883ebfd164c0d8287756b8c20ae93.pdf?name=Germany_L03_TechSpecs_112026",
        tarih: "2026-11",
        erisim: "2026-12-26",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Almanya teknik veri belgesi (Kasım 2026), Performance ve Performance Ultra: dört çeker (\"Allrad\"), ön + arka motor (en çok 317 kW: ön 134 / arka 183), LFP batarya brüt 71,1 / net 70,4 kWh, AC en çok 11 kW (%5–100 8,3 saat), DC en çok 236 kW (%10–80 20 dk). İki sürümün sürüş ve şarj değerleri aynı; Performance Ultra'da ek sürüş destek donanımı (2× XP5 çip, XNGP) var. Şarj bağlantısı belgede \"CSS\" yazıyor (büyük olasılıkla CCS); bu yüzden soket alanı boş bırakıldı. Fotoğraflar L03 Long Range ile ortak.",
        en: "Germany technical data sheet (November 2026), Performance and Performance Ultra: all-wheel drive (\"Allrad\"), front + rear motor (up to 317 kW: front 134 / rear 183), LFP battery 71.1 kWh gross / 70.4 kWh net, AC up to 11 kW (5–100% in 8.3 h), DC up to 236 kW (10–80% in 20 min). Both versions share the same drive and charging values; the Performance Ultra adds driver-assistance hardware (2× XP5 chip, XNGP). The charging connector is written as \"CSS\" in the document (most likely CCS), so the socket field is left empty. Photos are shared with the L03 Long Range.",
        az: "Almaniya texniki məlumat sənədi (noyabr 2026), Performance və Performance Ultra: dörd təkər çəkişli (\"Allrad\"), ön + arxa mühərrik (ən çox 317 kW: ön 134 / arxa 183), LFP batareya brüt 71,1 / net 70,4 kWh, AC ən çox 11 kW (5–100% 8,3 saat), DC ən çox 236 kW (10–80% 20 dəq). İki versiyanın sürüş və şarj dəyərləri eynidir; Performance Ultra-da əlavə sürücüyə köməkçi avadanlıq (2× XP5 çip, XNGP) var. Şarj bağlantısı sənəddə \"CSS\" yazılıb (çox güman ki CCS); buna görə rozetka sahəsi boş saxlanıldı. Fotoşəkillər L03 Long Range ilə ortaqdır.",
      },
    ],
  },
  {
    marka: "xpeng",
    model: "G6 RWD Long Range",
    slug: "xpeng-g6",
    cekis: "arka",
    bataryaKwh: 80,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 451,
    soket: "CCS2",
    menzilKm: 525,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "XPENG Deutschland — G6 Preise und technische Daten (Almanya / Avusturya, PDF)",
        url: "https://s-cdn.xpeng.com/commoncms/prod/2026-11-06/e4d330c5343a4d83af790c446387be4f.pdf?name=Germany_Austria_G6_TechSpecs_112026",
        tarih: "2026-11",
        erisim: "2026-12-24",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "XPENG — 2025 G6 teknik özellikler (BAE sayfası, önceki model yılı)",
        url: "https://www.xpeng.com/ae/g6specs.html",
        erisim: "2026-12-22",
        alanlar: [],
      },
      {
        ad: "XPENG Deutschland — G6 Preise und technische Daten (Almanya / Avusturya, PDF)",
        url: "https://s-cdn.xpeng.com/commoncms/prod/2026-11-06/e4d330c5343a4d83af790c446387be4f.pdf?name=Germany_Austria_G6_TechSpecs_112026",
        tarih: "2026-11",
        erisim: "2026-12-29",
        alanlar: ["menzilKm"],
      },
      {
        ad: "XPENG Deutschland — G6 (SUV-Coupé) model sayfası (Almanya)",
        url: "https://www.xpeng.com/de/model/g6",
        erisim: "2026-12-29",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Almanya / Avusturya teknik veri belgesi (Kasım 2026), RWD Long Range: arkadan itiş, LFP batarya brüt 80,8 / net 80 kWh, AC 11 kW, DC 451 kW, CCS2, 800 V. RWD Standard Range net 67,8 kWh ve 382 kW DC; AWD Performance dört çeker, net 80 kWh, 451 kW DC. Önceki kaynak (BAE, 2025 model yılı) RWD Long Range için net 84 kWh ve 280 kW DC yazıyordu; değerler daha yeni tarihli Avrupa belgesine göre güncellendi.",
        en: "Germany / Austria technical data sheet (November 2026), RWD Long Range: rear-wheel drive, LFP battery 80.8 kWh gross / 80 kWh net, AC 11 kW, DC 451 kW, CCS2, 800 V. RWD Standard Range has 67.8 kWh net and 382 kW DC; AWD Performance is all-wheel drive with 80 kWh net and 451 kW DC. The previous source (UAE, 2025 model year) listed 84 kWh net and 280 kW DC for the RWD Long Range; values were updated to the newer dated European document.",
        az: "Almaniya / Avstriya texniki məlumat sənədi (noyabr 2026), RWD Long Range: arxa təkər çəkişli, LFP batareya brüt 80,8 / net 80 kWh, AC 11 kW, DC 451 kW, CCS2, 800 V. RWD Standard Range net 67,8 kWh və 382 kW DC; AWD Performance dörd təkər çəkişli, net 80 kWh, 451 kW DC. Əvvəlki mənbə (BƏƏ, 2025 model ili) RWD Long Range üçün net 84 kWh və 280 kW DC yazırdı; dəyərlər daha yeni tarixli Avropa sənədinə görə yeniləndi.",
      },
    ],
  },
  {
    marka: "xpeng",
    model: "G9 RWD Long Range",
    slug: "xpeng-g9",
    cekis: "arka",
    bataryaKwh: 92.2,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 525,
    soket: "CCS2",
    menzilKm: 585,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "XPENG Deutschland — G9 Preise und technische Daten (Almanya / Avusturya, PDF)",
        url: "https://s-cdn.xpeng.com/commoncms/prod/2026-11-06/1c654ffc82e9482998d66dd73529f8be.pdf?name=Germany_Austria_G9_TechSpecs_112026",
        tarih: "2026-11",
        erisim: "2026-12-24",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "XPENG — 2025 G9 teknik özellikler (BAE sayfası, önceki model yılı)",
        url: "https://www.xpeng.com/ae/g9specs.html",
        erisim: "2026-12-22",
        alanlar: [],
      },
      {
        ad: "XPENG Deutschland — G9 Preise und technische Daten (Almanya / Avusturya, PDF)",
        url: "https://s-cdn.xpeng.com/commoncms/prod/2026-11-06/1c654ffc82e9482998d66dd73529f8be.pdf?name=Germany_Austria_G9_TechSpecs_112026",
        tarih: "2026-11",
        erisim: "2026-12-29",
        alanlar: ["menzilKm"],
      },
      {
        ad: "XPENG Deutschland — G9 (SUV) model sayfası (Almanya)",
        url: "https://www.xpeng.com/de/model/g9",
        erisim: "2026-12-29",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Almanya / Avusturya teknik veri belgesi (Kasım 2026, \"Neuer XPENG G9\"), RWD Long Range: arkadan itiş, LFP batarya brüt 93,1 / net 92,2 kWh, AC 11 kW (üç faz), DC 525 kW, CCS2, 800 V. RWD Standard Range net 78,2 kWh ve 445 kW DC; AWD Performance dört çeker, net 92,2 kWh, 525 kW DC. Önceki kaynak (BAE, 2025 model yılı) RWD Long Range için brüt 98 kWh ve 300 kW DC yazıyordu; değerler daha yeni tarihli Avrupa belgesine göre güncellendi.",
        en: "Germany / Austria technical data sheet (November 2026, \"New XPENG G9\"), RWD Long Range: rear-wheel drive, LFP battery 93.1 kWh gross / 92.2 kWh net, AC 11 kW (three-phase), DC 525 kW, CCS2, 800 V. RWD Standard Range has 78.2 kWh net and 445 kW DC; AWD Performance is all-wheel drive with 92.2 kWh net and 525 kW DC. The previous source (UAE, 2025 model year) listed 98 kWh gross and 300 kW DC for the RWD Long Range; values were updated to the newer dated European document.",
        az: "Almaniya / Avstriya texniki məlumat sənədi (noyabr 2026, \"Yeni XPENG G9\"), RWD Long Range: arxa təkər çəkişli, LFP batareya brüt 93,1 / net 92,2 kWh, AC 11 kW (üç faza), DC 525 kW, CCS2, 800 V. RWD Standard Range net 78,2 kWh və 445 kW DC; AWD Performance dörd təkər çəkişli, net 92,2 kWh, 525 kW DC. Əvvəlki mənbə (BƏƏ, 2025 model ili) RWD Long Range üçün brüt 98 kWh və 300 kW DC yazırdı; dəyərlər daha yeni tarixli Avropa sənədinə görə yeniləndi.",
      },
    ],
  },
  {
    marka: "xpeng",
    model: "P7+ RWD Long Range",
    slug: "xpeng-p7-plus",
    cekis: "arka",
    bataryaKwh: 74.2,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 446,
    soket: "CCS2",
    kasa: "sedan",
    kaynaklar: [
      {
        ad: "XPENG Deutschland — P7+ Preisliste und technische Daten (Almanya, PDF)",
        url: "https://s-cdn.xpeng.com/commoncms/prod/2026-11-06/48fbcb09ca414e8aa700f91dba452733.pdf?name=Germany_P7%2B_TechSpecs_112026",
        tarih: "2026-11",
        erisim: "2026-12-23",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "XPENG Deutschland — P7+ (Fastback-Limousine) model sayfası (Almanya)",
        url: "https://www.xpeng.com/de/model/p7plus",
        erisim: "2026-12-29",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Almanya sürümü, RWD Long Range: brüt 74,9 / net 74,2 kWh (LFP), AC 11 kW (üç faz), DC 446 kW. RWD Standard Range net 61,1 kWh ve 350 kW DC; AWD Performance dört çeker, aynı batarya ve 446 kW. Belge \"öngörülen teknik veriler, homologasyona tabi\" diyor.",
        en: "German version, RWD Long Range: 74.9 kWh gross / 74.2 kWh net (LFP), AC 11 kW (three-phase), DC 446 kW. RWD Standard Range has 61.1 kWh net and 350 kW DC; AWD Performance is all-wheel drive with the same battery and 446 kW. The document says the data are \"expected technical data, subject to homologation\".",
        az: "Almaniya versiyası, RWD Long Range: brüt 74,9 / net 74,2 kWh (LFP), AC 11 kW (üç faza), DC 446 kW. RWD Standard Range net 61,1 kWh və 350 kW DC; AWD Performance dörd təkər çəkişli, eyni batareya və 446 kW. Sənəddə \"gözlənilən texniki məlumatlar, homoloqasiyaya tabedir\" yazılıb.",
      },
    ],
  },
  {
    marka: "xpeng",
    model: "X9 Long Range",
    slug: "xpeng-x9",
    cekis: "on",
    bataryaKwh: 106.7,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 542,
    menzilKm: 615,
    menzilOlcumu: "WLTP",
    kaynaklar: [
      {
        ad: "XPENG Deutschland — X9 Preisliste und technische Daten (Almanya, PDF)",
        url: "https://s-cdn.xpeng.com/commoncms/prod/2026-11-06/862978fe309a4f8992a54160720278b9.pdf?name=Germany_X9_TechSpecs_112026",
        tarih: "2026-11",
        erisim: "2026-12-23",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "XPENG Deutschland — X9 Preisliste und technische Daten (Almanya, PDF)",
        url: "https://s-cdn.xpeng.com/commoncms/prod/2026-11-06/862978fe309a4f8992a54160720278b9.pdf?name=Germany_X9_TechSpecs_112026",
        tarih: "2026-11",
        erisim: "2026-12-29",
        alanlar: ["menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Almanya sürümü, Long Range (7 koltuklu MPV): önden çekiş, brüt 110 / net 106,7 kWh (NCM), AC 11 kW, DC 542 kW. Standard Range önden çekiş, net 93,9 kWh (LFP) ve 537 kW DC; Performance dört çeker, Long Range ile aynı batarya ve 542 kW. Soket türü belgede yazmıyor.",
        en: "German version, Long Range (7-seat MPV): front-wheel drive, 110 kWh gross / 106.7 kWh net (NCM), AC 11 kW, DC 542 kW. Standard Range is front-wheel drive with 93.9 kWh net (LFP) and 537 kW DC; Performance is all-wheel drive with the Long Range battery and 542 kW. The socket type is not stated in the document.",
        az: "Almaniya versiyası, Long Range (7 yerlik MPV): ön təkər çəkişli, brüt 110 / net 106,7 kWh (NCM), AC 11 kW, DC 542 kW. Standard Range ön təkər çəkişli, net 93,9 kWh (LFP) və 537 kW DC; Performance dörd təkər çəkişli, Long Range ilə eyni batareya və 542 kW. Soket növü sənəddə yazılmayıb.",
      },
    ],
  },
  {
    marka: "zeekr",
    model: "7X Long Range RWD",
    slug: "zeekr-7x",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 100,
    bataryaTuru: "brut",
    acKw: [22],
    dcKw: 420,
    kasa: "suv",
    kaynaklar: [
      {
        ad: "Zeekr Ermenistan — 7X model sayfası",
        url: "https://www.zeekrlife.com/en-am/models/7x",
        erisim: "2026-12-22",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh"],
      },
      {
        ad: "Zeekr Avrupa — 7X ürün föyü (Product Specifications, PDF)",
        url: "https://www.datocms-assets.com/128969/1791796294-zeekr-7x-a1-a4-product-lealfet-08-10-26-eng.pdf",
        tarih: "2026-10",
        erisim: "2026-12-30",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Zeekr Avrupa — 7X model sayfası (Hollanda, İngilizce)",
        url: "https://www.zeekr.eu/en-nl/models/7x",
        erisim: "2026-12-30",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Long Range RWD sürümü. Core RWD brüt 75 kWh; Privilege AWD iki motorlu, brüt 100 kWh. Ermenistan sayfası şarj için yalnızca süre veriyor; AC / DC gücü Zeekr Avrupa ürün föyünden (Ekim 2026): araç üstü AC şarj cihazı 22 kW, DC en çok 420 kW (Long Range RWD, NMC; Core RWD LFP 450 kW). Föy WLTP menzilini 627 km yazıyor ama dipnotu değerlerin ön test verisi olduğunu ve WLTP homologasyonuna tabi olduğunu söylediği için menzil alanı boş. Kasa tipi Zeekr Avrupa model sayfasından (\"electric SUV\").",
        en: "Long Range RWD version. Core RWD has 75 kWh gross; Privilege AWD has two motors and 100 kWh gross. The Armenian page gives only charging times; AC / DC power is from the Zeekr Europe product leaflet (October 2026): on-board AC charger 22 kW, DC up to 420 kW (Long Range RWD, NMC; Core RWD LFP 450 kW). The leaflet gives a WLTP range of 627 km, but its footnote says the figures are preliminary test data subject to WLTP homologation, so the range field is left empty. Body type from the Zeekr Europe model page (\"electric SUV\").",
        az: "Long Range RWD versiyası. Core RWD brüt 75 kWh; Privilege AWD iki mühərrikli, brüt 100 kWh. Ermənistan səhifəsi şarj üçün yalnız müddət verir; AC / DC gücü Zeekr Avropa məhsul vərəqəsindən (oktyabr 2026): bort AC şarj cihazı 22 kW, DC ən çox 420 kW (Long Range RWD, NMC; Core RWD LFP 450 kW). Vərəqə WLTP məsafəsini 627 km yazır, lakin qeydi dəyərlərin ilkin test məlumatı olduğunu və WLTP homoloqasiyasına tabe olduğunu dediyi üçün məsafə sahəsi boşdur. Kuza tipi Zeekr Avropa model səhifəsindən (\"electric SUV\").",
      },
    ],
  },
  {
    marka: "zeekr",
    model: "X Long Range RWD",
    slug: "zeekr-x",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 66,
    kasa: "suv",
    kaynaklar: [
      {
        ad: "Zeekr Ermenistan — X model sayfası",
        url: "https://www.zeekrlife.com/en-am/models/x",
        erisim: "2026-12-22",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh"],
      },
      {
        ad: "Zeekr Avrupa — X ürün föyü (Product Specifications, Model Year 2026, PDF)",
        url: "https://www.datocms-assets.com/128969/1773048205-zeekr-x-a2-a4-product-leaflet-en-master.pdf",
        tarih: "2026-02",
        erisim: "2026-12-30",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Long Range RWD sürümü. Privilege AWD iki motorlu ve dört çeker. Şarj gücü sayfada araç değeri olarak yazmıyor. Çelişki: Zeekr Avrupa ürün föyü (2026 model yılı, Şubat 2026) Long Range RWD için brüt 61 kWh, araç üstü AC 11 kW, DC 230 kW ve 405 km WLTP yazıyor (Ermenistan sayfası 66 kWh); hangi pazarın sürümü olduğu belli olmadığından değerler değiştirilmedi, menzil boş. Kasa tipi Avrupa föyünden (\"Luxury Urban SUV\").",
        en: "Long Range RWD version. Privilege AWD has two motors and all-wheel drive. Charging power is not given as a vehicle value. Conflict: the Zeekr Europe product leaflet (model year 2026, February 2026) gives 61 kWh gross, on-board AC 11 kW, DC 230 kW and 405 km WLTP for Long Range RWD (Armenian page: 66 kWh); since it is unclear which market's version applies, the values were not changed and range is left empty. Body type from the European leaflet (\"Luxury Urban SUV\").",
        az: "Long Range RWD versiyası. Privilege AWD iki mühərrikli və dörd təkər çəkişlidir. Şarj gücü səhifədə avtomobil dəyəri kimi yazılmayıb. Ziddiyyət: Zeekr Avropa məhsul vərəqəsi (2026 model ili, fevral 2026) Long Range RWD üçün brüt 61 kWh, bort AC 11 kW, DC 230 kW və 405 km WLTP yazır (Ermənistan səhifəsi 66 kWh); hansı bazarın versiyası olduğu bəlli olmadığından dəyərlər dəyişdirilmədi, məsafə boşdur. Kuza tipi Avropa vərəqəsindən (\"Luxury Urban SUV\").",
      },
    ],
  },
  {
    marka: "zeekr",
    model: "001 Long Range RWD",
    slug: "zeekr-001",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 100,
    bataryaTuru: "brut",
    acKw: [22],
    dcKw: 200,
    menzilKm: 620,
    menzilOlcumu: "WLTP",
    kaynaklar: [
      {
        ad: "Zeekr Ermenistan — 001 model sayfası",
        url: "https://www.zeekrlife.com/en-am/models/001",
        erisim: "2026-12-22",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh"],
      },
      {
        ad: "Zeekr Avrupa — 001 ürün föyü (Product Specifications, PDF)",
        url: "https://www.datocms-assets.com/128969/1782894473-zeekr-001-a4-product-leaflet-12-05-26-1.pdf",
        tarih: "2026-05",
        erisim: "2026-12-30",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw", "menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Long Range RWD sürümü. Performance ve Privilege AWD iki motorlu ve dört çeker. Ermenistan sayfası şarj gücünü araç değeri olarak yazmıyor; Zeekr Avrupa ürün föyüne (Mayıs 2026) göre brüt 100 kWh (NMC, 400 V), araç üstü AC şarj cihazı 22 kW (%10–100 ≈5,5 saat), DC en çok 200 kW (%10–80 ≈30 dk), WLTP menzili 620 km'ye kadar (föyün dipnotuna göre WLTP homologasyonuna dayanıyor). Model sayfası aracı \"shooting brake\" olarak tanıtıyor; listemizdeki kasa tiplerinden birine birebir denk gelmediği için kasa boş.",
        en: "Long Range RWD version. Performance and Privilege AWD have two motors and all-wheel drive. The Armenian page does not give charging power as a vehicle value; according to the Zeekr Europe product leaflet (May 2026): 100 kWh gross (NMC, 400 V), on-board AC charger 22 kW (10–100% ≈5.5 h), DC up to 200 kW (10–80% ≈30 min), WLTP range up to 620 km (per the leaflet's footnote, based on WLTP homologation). The model page calls the car a \"shooting brake\"; as this does not match one of our body types exactly, the body type is left empty.",
        az: "Long Range RWD versiyası. Performance və Privilege AWD iki mühərrikli və dörd təkər çəkişlidir. Ermənistan səhifəsi şarj gücünü avtomobil dəyəri kimi yazmır; Zeekr Avropa məhsul vərəqəsinə (may 2026) görə brüt 100 kWh (NMC, 400 V), bort AC şarj cihazı 22 kW (10–100% ≈5,5 saat), DC ən çox 200 kW (10–80% ≈30 dəq), WLTP məsafəsi 620 km-ə qədər (vərəqənin qeydinə görə WLTP homoloqasiyasına əsaslanır). Model səhifəsi avtomobili \"shooting brake\" kimi təqdim edir; siyahımızdakı kuza tiplərindən birinə tam uyğun gəlmədiyi üçün kuza boşdur.",
      },
    ],
  },
  {
    marka: "zeekr",
    model: "7GT Long Range RWD",
    slug: "zeekr-7gt",
    surumGrubu: "zeekr-7gt",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 100,
    bataryaTuru: "brut",
    acKw: [22],
    dcKw: 420,
    kaynaklar: [
      {
        ad: "Zeekr Avrupa — 7GT ürün föyü (Product Specifications, PDF)",
        url: "https://www.datocms-assets.com/128969/1783952133-zeekr-7gt-a4-product-leaflet-english-master-07-07-26.pdf",
        tarih: "2026-07",
        erisim: "2026-12-30",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Zeekr Avrupa — 7GT model sayfası (Hollanda, İngilizce)",
        url: "https://www.zeekr.eu/en-nl/models/7gt",
        erisim: "2026-12-30",
        alanlar: ["motorSayisi", "bataryaKwh"],
      },
    ],
    notlar: [
      {
        tr: "Long Range RWD sürümü (föyün teknik tablosu, Temmuz 2026): tek elektrik motoru (310 kW), arkadan itiş, NMC batarya brüt 100 kWh, 800 V; araç üstü AC şarj cihazı 22 kW (22 kW AC ile %10–100 5,5 saat), DC en çok 420 kW (360 kW DC istasyonda %10–80 16 dk, üretici hedefi). Föye göre 420 / 450 kW tepe değeri uyumlu, yüksek güçlü ve gelişmiş soğutmalı DC istasyon gerektirir. Föy ve model sayfası WLTP menzilini 655 km'ye kadar yazıyor; föyün dipnotu değerlerin ön test verisi olduğunu ve WLTP homologasyonuna tabi olduğunu söylediği için menzil alanı boş. Soket türü yazmıyor. Core RWD (75 kWh) ve Privilege AWD (iki motor) ayrı sayfalarda.",
        en: "Long Range RWD version (technical table of the product leaflet, July 2026): single electric motor (310 kW), rear-wheel drive, NMC battery 100 kWh gross, 800 V; on-board AC charger 22 kW (10–100% in 5.5 h at 22 kW AC), DC up to 420 kW (10–80% in 16 min at a 360 kW DC station, manufacturer target). According to the leaflet, the 420 / 450 kW peak needs a compatible high-power DC station with enhanced cooling. The leaflet and model page give a WLTP range of up to 655 km; the leaflet's footnote says the figures are preliminary test data subject to WLTP homologation, so the range field is left empty. The connector type is not stated. Core RWD (75 kWh) and Privilege AWD (two motors) have their own pages.",
        az: "Long Range RWD versiyası (məhsul vərəqəsinin texniki cədvəli, iyul 2026): tək elektrik mühərriki (310 kW), arxa təkər çəkişli, NMC batareya brüt 100 kWh, 800 V; bort AC şarj cihazı 22 kW (22 kW AC ilə 10–100% 5,5 saat), DC ən çox 420 kW (360 kW DC stansiyada 10–80% 16 dəq, istehsalçı hədəfi). Vərəqəyə görə 420 / 450 kW pik dəyəri uyğun, yüksək güclü və gücləndirilmiş soyutmalı DC stansiya tələb edir. Vərəqə və model səhifəsi WLTP məsafəsini 655 km-ə qədər yazır; vərəqənin qeydi dəyərlərin ilkin test məlumatı olduğunu və WLTP homoloqasiyasına tabe olduğunu dediyi üçün məsafə sahəsi boşdur. Rozetka növü yazılmayıb. Core RWD (75 kWh) və Privilege AWD (iki mühərrik) ayrı səhifələrdədir.",
      },
    ],
  },
  {
    marka: "zeekr",
    model: "7GT Core RWD",
    slug: "zeekr-7gt-core",
    surumGrubu: "zeekr-7gt",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 75,
    bataryaTuru: "brut",
    acKw: [22],
    dcKw: 450,
    kaynaklar: [
      {
        ad: "Zeekr Avrupa — 7GT ürün föyü (Product Specifications, PDF)",
        url: "https://www.datocms-assets.com/128969/1783952133-zeekr-7gt-a4-product-leaflet-english-master-07-07-26.pdf",
        tarih: "2026-07",
        erisim: "2026-12-30",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Zeekr Avrupa — 7GT model sayfası (Hollanda, İngilizce)",
        url: "https://www.zeekr.eu/en-nl/models/7gt",
        erisim: "2026-12-30",
        alanlar: ["motorSayisi", "bataryaKwh"],
      },
    ],
    notlar: [
      {
        tr: "Core RWD sürümü (föyün teknik tablosu, Temmuz 2026; model sayfasında \"Business Edition RWD\" adıyla): tek elektrik motoru (310 kW), arkadan itiş, LFP batarya brüt 75 kWh, 800 V; araç üstü AC şarj cihazı 22 kW (22 kW AC ile %10–100 4,5 saat), DC en çok 450 kW (360 kW DC istasyonda %10–80 13 dk, üretici hedefi). Föye göre 450 kW tepe değeri uyumlu, yüksek güçlü ve gelişmiş soğutmalı DC istasyon gerektirir. Föy WLTP menzilini 519 km'ye kadar yazıyor; dipnota göre ön test verisi ve WLTP homologasyonuna tabi → menzil alanı boş. Soket türü yazmıyor.",
        en: "Core RWD version (technical table of the product leaflet, July 2026; called \"Business Edition RWD\" on the model page): single electric motor (310 kW), rear-wheel drive, LFP battery 75 kWh gross, 800 V; on-board AC charger 22 kW (10–100% in 4.5 h at 22 kW AC), DC up to 450 kW (10–80% in 13 min at a 360 kW DC station, manufacturer target). According to the leaflet, the 450 kW peak needs a compatible high-power DC station with enhanced cooling. The leaflet gives a WLTP range of up to 519 km; per its footnote these are preliminary test data subject to WLTP homologation → range field left empty. The connector type is not stated.",
        az: "Core RWD versiyası (məhsul vərəqəsinin texniki cədvəli, iyul 2026; model səhifəsində \"Business Edition RWD\" adı ilə): tək elektrik mühərriki (310 kW), arxa təkər çəkişli, LFP batareya brüt 75 kWh, 800 V; bort AC şarj cihazı 22 kW (22 kW AC ilə 10–100% 4,5 saat), DC ən çox 450 kW (360 kW DC stansiyada 10–80% 13 dəq, istehsalçı hədəfi). Vərəqəyə görə 450 kW pik dəyəri uyğun, yüksək güclü və gücləndirilmiş soyutmalı DC stansiya tələb edir. Vərəqə WLTP məsafəsini 519 km-ə qədər yazır; qeydə görə ilkin test məlumatıdır və WLTP homoloqasiyasına tabedir → məsafə sahəsi boşdur. Rozetka növü yazılmayıb.",
      },
    ],
  },
  {
    marka: "zeekr",
    model: "7GT Privilege AWD",
    slug: "zeekr-7gt-privilege-awd",
    surumGrubu: "zeekr-7gt",
    motorSayisi: 2,
    cekis: "dortCeker",
    bataryaKwh: 100,
    bataryaTuru: "brut",
    acKw: [22],
    dcKw: 420,
    kaynaklar: [
      {
        ad: "Zeekr Avrupa — 7GT ürün föyü (Product Specifications, PDF)",
        url: "https://www.datocms-assets.com/128969/1783952133-zeekr-7gt-a4-product-leaflet-english-master-07-07-26.pdf",
        tarih: "2026-07",
        erisim: "2026-12-30",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Zeekr Avrupa — 7GT model sayfası (Hollanda, İngilizce)",
        url: "https://www.zeekr.eu/en-nl/models/7gt",
        erisim: "2026-12-30",
        alanlar: ["motorSayisi", "bataryaKwh"],
      },
    ],
    notlar: [
      {
        tr: "Privilege AWD sürümü (föyün teknik tablosu, Temmuz 2026): iki elektrik motoru (toplam 475 kW), dört çeker, NMC batarya brüt 100 kWh, 800 V; araç üstü AC şarj cihazı 22 kW (22 kW AC ile %10–100 5,5 saat), DC en çok 420 kW (360 kW DC istasyonda %10–80 16 dk, üretici hedefi). Föy WLTP menzilini 558 km'ye kadar yazıyor; dipnota göre ön test verisi ve WLTP homologasyonuna tabi → menzil alanı boş. Soket türü yazmıyor.",
        en: "Privilege AWD version (technical table of the product leaflet, July 2026): two electric motors (475 kW combined), all-wheel drive, NMC battery 100 kWh gross, 800 V; on-board AC charger 22 kW (10–100% in 5.5 h at 22 kW AC), DC up to 420 kW (10–80% in 16 min at a 360 kW DC station, manufacturer target). The leaflet gives a WLTP range of up to 558 km; per its footnote these are preliminary test data subject to WLTP homologation → range field left empty. The connector type is not stated.",
        az: "Privilege AWD versiyası (məhsul vərəqəsinin texniki cədvəli, iyul 2026): iki elektrik mühərriki (cəmi 475 kW), dörd təkər çəkişli, NMC batareya brüt 100 kWh, 800 V; bort AC şarj cihazı 22 kW (22 kW AC ilə 10–100% 5,5 saat), DC ən çox 420 kW (360 kW DC stansiyada 10–80% 16 dəq, istehsalçı hədəfi). Vərəqə WLTP məsafəsini 558 km-ə qədər yazır; qeydə görə ilkin test məlumatıdır və WLTP homoloqasiyasına tabedir → məsafə sahəsi boşdur. Rozetka növü yazılmayıb.",
      },
    ],
  },
  {
    marka: "leapmotor",
    model: "T03",
    slug: "leapmotor-t03",
    bataryaKwh: 37.3,
    dcKw: 45,
    kaynaklar: [
      {
        ad: "Leapmotor Global — T03 model sayfası",
        url: "https://www.leapmotor.net/models/t03",
        erisim: "2026-12-22",
        alanlar: ["bataryaKwh", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "AC şarj gücü ve çekiş sayfada yazmıyor.",
        en: "AC charging power and drivetrain are not stated on the page.",
        az: "AC şarj gücü və çəkiş səhifədə yazılmayıb.",
      },
    ],
  },
  {
    marka: "leapmotor",
    model: "B10 Design",
    slug: "leapmotor-b10",
    cekis: "arka",
    bataryaKwh: 67.1,
    acKw: [11],
    dcKw: 168,
    kaynaklar: [
      {
        ad: "Leapmotor International — B10 broşürü (PDF)",
        url: "https://lpwebsite-prod-s3cdn.leapmotor-international.com/public/en-cms/1761702150882-leapmotor_b10_electric_suv_brochure_1025_v3.pdf",
        erisim: "2026-12-22",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Design sürümü (67,1 kWh). Life sürümü 56,2 kWh ve 140 kW DC. Menzil uzatıcılı hibrit sürümü de var; buradaki değerler tam elektrikli içindir.",
        en: "Design version (67.1 kWh). The Life version has 56.2 kWh and 140 kW DC. A range-extender hybrid also exists; these values are for the fully electric car.",
        az: "Design versiyası (67,1 kWh). Life versiyası 56,2 kWh və 140 kW DC. Hibrid versiyası da var; buradakı dəyərlər tam elektrik versiya üçündür.",
      },
    ],
  },
  {
    marka: "leapmotor",
    model: "B03X ProMax",
    slug: "leapmotor-b03x",
    menzilKm: 382,
    menzilOlcumu: "WLTP",
    surumGrubu: "leapmotor-b03x",
    motorSayisi: 1,
    cekis: "on",
    bataryaKwh: 53,
    acKw: [11],
    dcKw: 133,
    kaynaklar: [
      {
        ad: "Leapmotor global — B03X model sayfası (ProMax, 53,0 kWh: Electric WLTP range 382 km)",
        url: "https://www.leapmotor.net/models/b03x",
        erisim: "2026-12-30",
        alanlar: ["menzilKm"],
      },
      {
        ad: "Leapmotor International — B03X broşürü (uluslararası, Kasım 2026 güncellemesi, PDF)",
        url: "https://www.leapmotor.net/docs/default-source/b03x-documents/b03x_brochure_international_update_nov2026.pdf",
        tarih: "2026-11",
        erisim: "2026-12-25",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Leapmotor International — B03X model sayfası (global)",
        url: "https://www.leapmotor.net/models/b03x",
        erisim: "2026-12-25",
        alanlar: ["bataryaKwh", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "ProMax sürümü (broşürün teknik tablosu): tek elektrik motoru (PMS, 145 kW), önden çekiş (FWD), 53,0 kWh, araç üstü şarj cihazı (OBC) 11 kW, DC en çok 133 kW (%30–80 16 dk). Pro sürümü: 39,8 kWh, 130 kW, DC 100 kW, OBC 11 kW. Model sayfası da 53,0 kWh ve DC 133 kW yazıyor. Brüt / net ve soket türü yazmıyor. Broşür dosya adı \"nov2026\", PDF 30 Kasım 2026'da oluşturulmuş.",
        en: "ProMax version (brochure's technical table): single electric motor (PMS, 145 kW), front-wheel drive (FWD), 53.0 kWh, on-board charger (OBC) 11 kW, DC up to 133 kW (30–80% in 16 min). Pro version: 39.8 kWh, 130 kW, DC 100 kW, OBC 11 kW. The model page also states 53.0 kWh and DC 133 kW. Gross / net and the socket type are not stated. Brochure file name \"nov2026\", PDF created on 30 November 2026.",
        az: "ProMax versiyası (broşürün texniki cədvəli): tək elektrik mühərriki (PMS, 145 kW), ön təkər çəkişli (FWD), 53,0 kWh, bort şarj cihazı (OBC) 11 kW, DC ən çox 133 kW (30–80% 16 dəq). Pro versiyası: 39,8 kWh, 130 kW, DC 100 kW, OBC 11 kW. Model səhifəsində də 53,0 kWh və DC 133 kW yazılıb. Brüt / net və rozetka növü yazılmayıb. Broşürün fayl adı \"nov2026\", PDF 30 noyabr 2026-da yaradılıb.",
      },
    ],
  },
  {
    marka: "leapmotor",
    model: "B03X Pro",
    slug: "leapmotor-b03x-pro",
    menzilKm: 292,
    menzilOlcumu: "WLTP",
    surumGrubu: "leapmotor-b03x",
    motorSayisi: 1,
    cekis: "on",
    bataryaKwh: 39.8,
    acKw: [11],
    dcKw: 100,
    kaynaklar: [
      {
        ad: "Leapmotor global — B03X model sayfası (Pro, 39,8 kWh: Electric WLTP range 292 km)",
        url: "https://www.leapmotor.net/models/b03x",
        erisim: "2026-12-30",
        alanlar: ["menzilKm"],
      },
      {
        ad: "Leapmotor International — B03X broşürü (uluslararası, Kasım 2026 güncellemesi, PDF)",
        url: "https://www.leapmotor.net/docs/default-source/b03x-documents/b03x_brochure_international_update_nov2026.pdf",
        tarih: "2026-11",
        erisim: "2026-12-25",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Leapmotor International — B03X model sayfası (global)",
        url: "https://www.leapmotor.net/models/b03x",
        erisim: "2026-12-25",
        alanlar: ["bataryaKwh", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Pro sürümü (broşürün teknik tablosundaki \"B03X Pro\" sütunu): tek elektrik motoru (PMS, 130 kW), önden çekiş (FWD), 39,8 kWh, araç üstü şarj cihazı (OBC) 11 kW, DC en çok 100 kW. Model sayfasının Pro sekmesi de 39,8 kWh ve DC 100 kW yazıyor. Brüt / net ve soket türü yazmıyor. ProMax sürümü (53,0 kWh, DC 133 kW) ayrı sayfada.",
        en: "Pro version (the \"B03X Pro\" column of the brochure's technical table): single electric motor (PMS, 130 kW), front-wheel drive (FWD), 39.8 kWh, on-board charger (OBC) 11 kW, DC up to 100 kW. The Pro tab of the model page also states 39.8 kWh and DC 100 kW. Gross / net and the socket type are not stated. The ProMax version (53.0 kWh, DC 133 kW) has its own page.",
        az: "Pro versiyası (broşürün texniki cədvəlindəki \"B03X Pro\" sütunu): tək elektrik mühərriki (PMS, 130 kW), ön təkər çəkişli (FWD), 39,8 kWh, bort şarj cihazı (OBC) 11 kW, DC ən çox 100 kW. Model səhifəsinin Pro bölməsində də 39,8 kWh və DC 100 kW yazılıb. Brüt / net və rozetka növü yazılmayıb. ProMax versiyası (53,0 kWh, DC 133 kW) ayrı səhifədədir.",
      },
    ],
  },
  {
    marka: "leapmotor",
    model: "B03 ProMax",
    slug: "leapmotor-b03",
    surumGrubu: "leapmotor-b03",
    motorSayisi: 1,
    cekis: "on",
    bataryaKwh: 53,
    acKw: [11],
    dcKw: 133,
    kaynaklar: [
      {
        ad: "Leapmotor International — B03 broşürü (uluslararası, PDF)",
        url: "https://www.leapmotor.net/docs/default-source/b03-documents/leapmotor_b03-_brochure_international.pdf",
        erisim: "2026-12-30",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Leapmotor International — B03 model sayfası (global)",
        url: "https://www.leapmotor.net/models/b03",
        erisim: "2026-12-30",
        alanlar: ["bataryaKwh", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "ProMax sürümü (broşürün teknik tablosundaki \"B03 Design (ProMax)\" sütunu): tek elektrik motoru (sabit mıknatıslı senkron, 145 kW), önden çekiş (FWD), 53 kWh, araç üstü şarj cihazı (OBC) 11 kW, DC en çok 133 kW (%10–80 21 dk). Broşüre göre 11 kW AC şarj istasyonu / wallbox ile %0–100 yaklaşık 7 saat; Mode 3 Tip 2 şarj kablosu iki donanımda da var; araçtan dışarı (V2L) 3,3 kW. Model sayfası WLTP menzili 390 km yazıyor ama \"homologasyon sürüyor\" notuyla; bu yüzden menzil alanı boş. Brüt / net yazmıyor. Pro sürümü (39,8 kWh, DC 100 kW) ayrı sayfada. Broşür PDF'i 30 Kasım 2026'da oluşturulmuş.",
        en: "ProMax version (the \"B03 Design (ProMax)\" column of the brochure's technical table): single electric motor (permanent magnet synchronous, 145 kW), front-wheel drive (FWD), 53 kWh, on-board charger (OBC) 11 kW, DC up to 133 kW (10–80% in 21 min). According to the brochure, 0–100% takes about 7 hours on an 11 kW AC charging station / wallbox; a Mode 3 Type 2 charging cable comes with both trims; vehicle-to-load (V2L) 3.3 kW. The model page gives a WLTP range of 390 km but marked \"data under homologation\", so the range field is left empty. Gross / net is not stated. The Pro version (39.8 kWh, DC 100 kW) has its own page. The brochure PDF was created on 30 November 2026.",
        az: "ProMax versiyası (broşürün texniki cədvəlindəki \"B03 Design (ProMax)\" sütunu): tək elektrik mühərriki (daimi maqnitli sinxron, 145 kW), ön təkər çəkişli (FWD), 53 kWh, bort şarj cihazı (OBC) 11 kW, DC ən çox 133 kW (10–80% 21 dəq). Broşürə görə 11 kW AC şarj stansiyası / wallbox ilə 0–100% təxminən 7 saat; Mode 3 Tip 2 şarj kabeli hər iki komplektasiyada var; avtomobildən xaricə (V2L) 3,3 kW. Model səhifəsi WLTP məsafəsini 390 km yazır, lakin \"homoloqasiya davam edir\" qeydi ilə; buna görə məsafə sahəsi boşdur. Brüt / net yazılmayıb. Pro versiyası (39,8 kWh, DC 100 kW) ayrı səhifədədir. Broşür PDF-i 30 noyabr 2026-da yaradılıb.",
      },
    ],
  },
  {
    marka: "leapmotor",
    model: "B03 Pro",
    slug: "leapmotor-b03-pro",
    surumGrubu: "leapmotor-b03",
    motorSayisi: 1,
    cekis: "on",
    bataryaKwh: 39.8,
    acKw: [11],
    dcKw: 100,
    kaynaklar: [
      {
        ad: "Leapmotor International — B03 broşürü (uluslararası, PDF)",
        url: "https://www.leapmotor.net/docs/default-source/b03-documents/leapmotor_b03-_brochure_international.pdf",
        erisim: "2026-12-30",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Leapmotor International — B03 model sayfası (global)",
        url: "https://www.leapmotor.net/models/b03",
        erisim: "2026-12-30",
        alanlar: ["bataryaKwh", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Pro sürümü (broşürün teknik tablosundaki \"B03 Look (Pro)\" sütunu): tek elektrik motoru (sabit mıknatıslı senkron, 130 kW), önden çekiş (FWD), 39,8 kWh, araç üstü şarj cihazı (OBC) 11 kW, DC en çok 100 kW (%10–80 21 dk). Broşüre göre 11 kW AC şarj istasyonu / wallbox ile %0–100 yaklaşık 5 saat. Model sayfası WLTP menzili 300 km yazıyor ama \"homologasyon sürüyor\" notuyla; bu yüzden menzil alanı boş. Brüt / net yazmıyor. ProMax sürümü (53 kWh, DC 133 kW) ayrı sayfada.",
        en: "Pro version (the \"B03 Look (Pro)\" column of the brochure's technical table): single electric motor (permanent magnet synchronous, 130 kW), front-wheel drive (FWD), 39.8 kWh, on-board charger (OBC) 11 kW, DC up to 100 kW (10–80% in 21 min). According to the brochure, 0–100% takes about 5 hours on an 11 kW AC charging station / wallbox. The model page gives a WLTP range of 300 km but marked \"data under homologation\", so the range field is left empty. Gross / net is not stated. The ProMax version (53 kWh, DC 133 kW) has its own page.",
        az: "Pro versiyası (broşürün texniki cədvəlindəki \"B03 Look (Pro)\" sütunu): tək elektrik mühərriki (daimi maqnitli sinxron, 130 kW), ön təkər çəkişli (FWD), 39,8 kWh, bort şarj cihazı (OBC) 11 kW, DC ən çox 100 kW (10–80% 21 dəq). Broşürə görə 11 kW AC şarj stansiyası / wallbox ilə 0–100% təxminən 5 saat. Model səhifəsi WLTP məsafəsini 300 km yazır, lakin \"homoloqasiya davam edir\" qeydi ilə; buna görə məsafə sahəsi boşdur. Brüt / net yazılmayıb. ProMax versiyası (53 kWh, DC 133 kW) ayrı səhifədədir.",
      },
    ],
  },
  {
    marka: "leapmotor",
    model: "B05 ProMax",
    slug: "leapmotor-b05",
    menzilKm: 482,
    menzilOlcumu: "WLTP",
    kasa: "coupe",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 67.1,
    acKw: [11],
    kaynaklar: [
      {
        ad: "Leapmotor global — B05 model sayfası (“electric sport coupé”; ProMax, 67,1 kWh: Electric WLTP range 482 km)",
        url: "https://www.leapmotor.net/models/b05",
        erisim: "2026-12-30",
        alanlar: ["menzilKm", "kasa"],
      },
      {
        ad: "Leapmotor International — B05 broşürü (global, PDF)",
        url: "https://www.leapmotor.net/docs/default-source/b05-library/leapmotor_brochure_b05final_compressed.pdf",
        erisim: "2026-12-23",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw"],
      },
      {
        ad: "Leapmotor International — B05 model sayfası (global)",
        url: "https://www.leapmotor.net/models/b05",
        erisim: "2026-12-23",
        alanlar: ["bataryaKwh"],
      },
      {
        ad: "Leapmotor Birleşik Krallık — B05 fiyat ve teknik özellik föyü (PDF, 1 Aralık 2026)",
        url: "https://www.leapmotor.net/docs/lpmiwebsiteengblibraries/price---spec-guides/stel_12593729_q1_27_leapmotor_spec_sheet_b05_retailer.pdf",
        erisim: "2026-12-27",
        alanlar: ["cekis", "bataryaKwh"],
      },
    ],
    notlar: [
      {
        tr: "ProMax sürümü: tek elektrik motoru (160 kW), arkadan itiş, 67,1 kWh, araç üstü şarj cihazı (OBC) 11 kW. Pro sürümü 56,2 kWh. DC şarj gücü kaynaklarda farklı: broşür ve Birleşik Krallık model sayfası 174 kW (\"Standard 174kW charging capability\"), global model sayfası 168 kW yazıyor; Birleşik Krallık'ın 1 Aralık 2026 tarihli fiyat / teknik föyü 67,1 kWh ve arkadan itişi doğruluyor, DC gücü ise yazmıyor. Çelişki çözülene kadar DC boş bırakıldı. Brüt / net ve soket türü yazmıyor (föyde Tip 2 mod 2 ve mod 3 şarj kabloları var); broşür tarihsiz.",
        en: "ProMax version: single electric motor (160 kW), rear-wheel drive, 67.1 kWh, on-board charger (OBC) 11 kW. The Pro version has 56.2 kWh. The sources disagree on DC charging power: the brochure and the UK model page say 174 kW (\"Standard 174kW charging capability\"), the global model page 168 kW; the UK price / spec sheet dated 1 December 2026 confirms 67.1 kWh and rear-wheel drive but does not give the DC power. DC is left blank until resolved. Gross / net and the socket type are not stated (the sheet lists Type 2 mode 2 and mode 3 charging cables); the brochure is undated.",
        az: "ProMax versiyası: tək elektrik mühərriki (160 kW), arxa təkər çəkişli, 67,1 kWh, bort şarj cihazı (OBC) 11 kW. Pro versiyası 56,2 kWh. DC şarj gücü mənbələrdə fərqlidir: broşürdə və Böyük Britaniya model səhifəsində 174 kW (\"Standard 174kW charging capability\"), qlobal model səhifəsində 168 kW yazılıb; Böyük Britaniyanın 1 dekabr 2026 tarixli qiymət / texniki vərəqi 67,1 kWh və arxa təkər çəkişini təsdiqləyir, DC gücünü isə yazmır. Ziddiyyət həll olunana qədər DC boş saxlanılıb. Brüt / net və rozetka növü yazılmayıb (vərəqdə Tip 2 rejim 2 və rejim 3 şarj kabelləri var); broşür tarixsizdir.",
      },
    ],
  },
  {
    marka: "leapmotor",
    model: "C10 ProMax",
    slug: "leapmotor-c10",
    surumGrubu: "leapmotor-c10",
    menzilKm: 510,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    cekis: "arka",
    bataryaKwh: 81.9,
    acKw: [11],
    dcKw: 180,
    kaynaklar: [
      {
        ad: "Leapmotor global — C10 model sayfası (“Electric SUV”; ProMax, 81,9 kWh: Electric WLTP range 510 km)",
        url: "https://www.leapmotor.net/models/c10",
        erisim: "2026-12-30",
        alanlar: ["menzilKm", "kasa"],
      },
      {
        ad: "Leapmotor Global — C10 broşürü (PDF)",
        url: "https://www.leapmotor.net/docs/default-source/c10---documents/1768399695593_leapmotor_brochure_c10_compressed-1.pdf?sfvrsn=b7004d94_1",
        erisim: "2026-12-22",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "ProMax sürümü. Pro 69,9 kWh ve 84 kW DC; ProMax AWD dört çeker. Hibrit sürüm buradaki değerlere dahil değil. WLTP menzil 510 km model sayfasında ve Kasım 2026 broşürünün teknik tablosunda; aynı broşürün tanıtım sayfası 519 km yazıyor (çelişki, tablo / sayfa değeri esas alındı).",
        en: "ProMax version. Pro has 69.9 kWh and 84 kW DC; ProMax AWD is all-wheel drive. The hybrid version is not covered by these values. The WLTP range of 510 km is from the model page and the technical table of the November 2026 brochure; the brochure's overview page states 519 km (conflict; the table / page value is used).",
        az: "ProMax versiyası. Pro 69,9 kWh və 84 kW DC; ProMax AWD dörd təkər çəkişlidir. Hibrid versiya bu dəyərlərə daxil deyil. WLTP məsafəsi 510 km model səhifəsində və noyabr 2026 broşürünün texniki cədvəlindədir; eyni broşürün təqdimat səhifəsi 519 km yazır (ziddiyyət, cədvəl / səhifə dəyəri əsas götürülüb).",
      },
    ],
  },
  {
    marka: "leapmotor",
    model: "C10 ProMax AWD",
    slug: "leapmotor-c10-promax-awd",
    surumGrubu: "leapmotor-c10",
    motorSayisi: 2,
    cekis: "dortCeker",
    bataryaKwh: 81.9,
    acKw: [11],
    dcKw: 180,
    menzilKm: 460,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "Leapmotor International — C10 broşürü (uluslararası, MY27, Kasım 2026 güncellemesi, PDF)",
        url: "https://www.leapmotor.net/docs/default-source/c10---documents/c10_brochure_international_my27_update_nov2026.pdf",
        tarih: "2026-11",
        erisim: "2026-12-30",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw", "menzilKm"],
      },
      {
        ad: "Leapmotor International — C10 ProMax AWD model sayfası (global)",
        url: "https://www.leapmotor.net/models/c10-promax-awd",
        erisim: "2026-12-30",
        alanlar: ["bataryaKwh", "dcKw", "menzilKm", "kasa"],
      },
    ],
    notlar: [
      {
        tr: "ProMax AWD sürümü (broşürün teknik tablosundaki \"C10 ProMax AWD\" sütunu): çift elektrik motoru (PMS, toplam 420 kW), dört çeker (AWD), 81,9 kWh, araç üstü şarj cihazı (OBC) 11 kW, DC en çok 180 kW (%10–80 29 dk). WLTP menzil teknik tabloda 460 km, model sayfasında da 460 km; broşürün tanıtım sayfasında ise 479 km yazıyor (çelişki, tablo değeri esas alındı). Model sayfası C10'u SUV olarak tanımlıyor. Brüt / net ve soket türü yazmıyor. Arkadan itişli ProMax (81,9 kWh, DC 180 kW) ayrı sayfada; hibrit (REEV) sürüm buraya dahil değil.",
        en: "ProMax AWD version (the \"C10 ProMax AWD\" column of the brochure's technical table): dual electric motors (PMS, 420 kW combined), all-wheel drive (AWD), 81.9 kWh, on-board charger (OBC) 11 kW, DC up to 180 kW (10–80% in 29 min). The WLTP range is 460 km in the technical table and on the model page; the brochure's overview page states 479 km (conflict; the table value is used). The model page describes the C10 as an SUV. Gross / net and the socket type are not stated. The rear-wheel-drive ProMax (81.9 kWh, DC 180 kW) has its own page; the hybrid (REEV) version is not covered here.",
        az: "ProMax AWD versiyası (broşürün texniki cədvəlindəki \"C10 ProMax AWD\" sütunu): iki elektrik mühərriki (PMS, cəmi 420 kW), dörd təkər çəkişli (AWD), 81,9 kWh, bort şarj cihazı (OBC) 11 kW, DC ən çox 180 kW (10–80% 29 dəq). WLTP məsafəsi texniki cədvəldə 460 km, model səhifəsində də 460 km; broşürün təqdimat səhifəsində isə 479 km yazılıb (ziddiyyət, cədvəl dəyəri əsas götürülüb). Model səhifəsi C10-u SUV kimi təsvir edir. Brüt / net və rozetka növü yazılmayıb. Arxa təkər çəkişli ProMax (81,9 kWh, DC 180 kW) ayrı səhifədədir; hibrid (REEV) versiya buraya daxil deyil.",
      },
    ],
  },
  {
    marka: "mg",
    model: "MG4 EV Premium Long Range",
    slug: "mg-mg4",
    bataryaKwh: 64,
    dcKw: 154,
    kaynaklar: [
      {
        ad: "MG Birleşik Krallık — MG4 EV model sayfası",
        url: "https://www.mg.co.uk/model/mg4-ev",
        erisim: "2026-12-22",
        alanlar: ["bataryaKwh", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık'taki Premium Long Range sürümü. 77 kWh bataryalı sürüm ve 320 kW çift motorlu dört çeker XPOWER da var.",
        en: "UK Premium Long Range version. A 77 kWh version and the 320 kW dual-motor all-wheel drive XPOWER are also offered.",
        az: "Böyük Britaniyadakı Premium Long Range versiyası. 77 kWh batareyalı versiya və 320 kW iki mühərrikli dörd təkər çəkişli XPOWER də var.",
      },
    ],
  },
  {
    marka: "mg",
    model: "MGS6 EV Long Range",
    slug: "mg-mgs6",
    cekis: "arka",
    bataryaKwh: 74.3,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 144,
    soket: "Tip 2 / CCS",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "MG Avrupa — MGS6 EV broşürü (PDF)",
        url: "https://cdn.mgmotor.eu/files/MGS6_Brochure_EU_Digital_Nov-compressed.pdf",
        erisim: "2026-12-22",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "MG Deutschland — MGS6 EV (\"vollelektrisches SUV\") model sayfası (Almanya)",
        url: "https://www.mgmotor.de/model/mgs6-ev",
        erisim: "2026-12-30",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Avrupa'daki Luxury Long Range sürümü: nominal 77 / kullanılabilir 74,3 kWh. Dual Motor sürümü dört çeker.",
        en: "European Luxury Long Range version: 77 kWh nominal / 74.3 kWh usable. The Dual Motor version is all-wheel drive.",
        az: "Avropadakı Luxury Long Range versiyası: nominal 77 / istifadə edilə bilən 74,3 kWh. Dual Motor versiyası dörd təkər çəkişlidir.",
      },
    ],
  },
  {
    marka: "mg",
    model: "MGS5 EV SE Long Range",
    slug: "mg-mgs5",
    cekis: "arka",
    bataryaKwh: 62.1,
    bataryaTuru: "net",
    acKw: [7],
    dcKw: 139,
    soket: "Tip 2 / CCS",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "MG Birleşik Krallık — MGS5 EV broşürü (PDF, Temmuz 2026)",
        url: "https://media.mgmotor.eu/MGS5_EV_Brochure_Jul_2026.pdf",
        tarih: "2026-06",
        erisim: "2026-12-23",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: 'MG Birleşik Krallık — MGS5 EV model sayfası ("versatile SUV")',
        url: "https://www.mg.co.uk/model/mgs5-ev",
        erisim: "2027-01-02",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık'taki SE Long Range sürümü: nominal 64 / kullanılabilir 62,1 kWh (NCM). SE Standard Range: nominal 49 / kullanılabilir 47,1 kWh (LFP), DC 120 kW. Trophy Long Range değerleri SE Long Range ile aynı. Broşürdeki yayın tarihi Haziran 2026.",
        en: "UK SE Long Range version: 64 kWh nominal / 62.1 kWh usable (NCM). SE Standard Range: 49 kWh nominal / 47.1 kWh usable (LFP), 120 kW DC. Trophy Long Range has the same values as SE Long Range. The brochure is dated June 2026.",
        az: "Böyük Britaniyadakı SE Long Range versiyası: nominal 64 / istifadə edilə bilən 62,1 kWh (NCM). SE Standard Range: nominal 49 / istifadə edilə bilən 47,1 kWh (LFP), DC 120 kW. Trophy Long Range dəyərləri SE Long Range ilə eynidir. Broşürün nəşr tarixi 2026-cı ilin iyunudur.",
      },
    ],
  },
  {
    marka: "mg",
    model: "IM5 Long Range",
    slug: "mg-im5",
    cekis: "arka",
    bataryaKwh: 96.5,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 396,
    soket: "Tip 2 / CCS",
    kasa: "sedan",
    kaynaklar: [
      {
        ad: "MG Birleşik Krallık — MG IM5 broşürü (PDF, Eylül 2026)",
        url: "https://media.mgmotor.eu/MG_IM5_Brochure_Sep_2026.pdf",
        tarih: "2026-06",
        erisim: "2026-12-23",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "MG Deutschland — IM5 (\"Limousine mit Business und Klasse\") model sayfası (Almanya)",
        url: "https://www.mgmotor.de/model/im5",
        erisim: "2026-12-30",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık'taki IM5 100 Long Range sürümü: nominal 100 / kullanılabilir 96,5 kWh. IM5 75 Standard Range: nominal 75 / kullanılabilir 73,5 kWh, DC 153 kW. IM5 100 Performance dört çeker (önde ve arkada motor), DC 396 kW. Broşürdeki yayın tarihi Haziran 2026.",
        en: "UK IM5 100 Long Range version: 100 kWh nominal / 96.5 kWh usable. IM5 75 Standard Range: 75 kWh nominal / 73.5 kWh usable, 153 kW DC. IM5 100 Performance is all-wheel drive (front and rear motors), 396 kW DC. The brochure is dated June 2026.",
        az: "Böyük Britaniyadakı IM5 100 Long Range versiyası: nominal 100 / istifadə edilə bilən 96,5 kWh. IM5 75 Standard Range: nominal 75 / istifadə edilə bilən 73,5 kWh, DC 153 kW. IM5 100 Performance dörd təkər çəkişlidir (öndə və arxada mühərrik), DC 396 kW. Broşürün nəşr tarixi 2026-cı ilin iyunudur.",
      },
    ],
  },
  {
    marka: "mg",
    model: "MG4 EV Urban Premium Long Range",
    slug: "mg4-ev-urban",
    motorSayisi: 1,
    cekis: "on",
    bataryaKwh: 52.8,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 87,
    soket: "Tip 2 / CCS",
    kaynaklar: [
      {
        ad: "MG Birleşik Krallık — MG4 EV Urban broşürü (PDF, Aralık 2026)",
        url: "https://media.mgmotor.eu/MG4_EV_Urban_Brochure_Dec_2026.pdf",
        tarih: "2026-12",
        erisim: "2026-12-24",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık'taki Premium Long Range sürümü: önden çekiş (motor önde, 118 kW), LFP batarya nominal 53,9 / kullanılabilir 52,8 kWh, araç üstü şarj cihazı AC 11 kW, DC 87 kW, \"Combined Type 2 and CCS\" şarj girişi. Comfort Standard Range: nominal 42,8 / kullanılabilir 41,9 kWh, DC 82 kW. MG4 EV'den ayrı, daha küçük bir modeldir. Broşürdeki yayın tarihi Aralık 2026.",
        en: "UK Premium Long Range version: front-wheel drive (motor at the front, 118 kW), LFP battery 53.9 kWh nominal / 52.8 kWh usable, on-board charger AC 11 kW, DC 87 kW, \"Combined Type 2 and CCS\" charging inlet. Comfort Standard Range: 42.8 kWh nominal / 41.9 kWh usable, DC 82 kW. A separate, smaller model from the MG4 EV. The brochure is dated December 2026.",
        az: "Böyük Britaniyadakı Premium Long Range versiyası: ön təkər çəkişli (mühərrik öndə, 118 kW), LFP batareya nominal 53,9 / istifadə edilə bilən 52,8 kWh, bort şarj cihazı AC 11 kW, DC 87 kW, \"Combined Type 2 and CCS\" şarj girişi. Comfort Standard Range: nominal 42,8 / istifadə edilə bilən 41,9 kWh, DC 82 kW. MG4 EV-dən ayrı, daha kiçik modeldir. Broşürün nəşr tarixi dekabr 2026.",
      },
    ],
  },
  {
    marka: "mg",
    model: "Cyberster Trophy",
    slug: "mg-cyberster",
    cekis: "arka",
    bataryaKwh: 74.4,
    bataryaTuru: "net",
    acKw: [7],
    dcKw: 144,
    soket: "Tip 2 / CCS",
    kaynaklar: [
      {
        ad: "MG Birleşik Krallık — MG Cyberster broşürü (PDF, Ağustos 2026)",
        url: "https://media.mgmotor.eu/MG_Cyberster_Brochure_August_2026.pdf",
        tarih: "2026-08",
        erisim: "2026-12-24",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık'taki Trophy sürümü: arkadan itiş (250 kW), batarya nominal 77 / kullanılabilir 74,4 kWh, araç üstü şarj cihazı AC 7 kW, DC en fazla 144 kW, \"Combined Type 2 and CCS\" şarj girişi. GT sürümü aynı batarya ve şarj değerleriyle, 150 kW'lık ön motor eklenerek dört çeker (375 kW). Elektrikli roadster. Broşürün yayın tarihi Ağustos 2026.",
        en: "UK Trophy version: rear-wheel drive (250 kW), battery 77 kWh nominal / 74.4 kWh usable, on-board charger AC 7 kW, DC up to 144 kW, \"Combined Type 2 and CCS\" charging inlet. The GT version has the same battery and charging values and adds a 150 kW front motor for all-wheel drive (375 kW). An electric roadster. The brochure is dated August 2026.",
        az: "Böyük Britaniyadakı Trophy versiyası: arxa təkər çəkişli (250 kW), batareya nominal 77 / istifadə edilə bilən 74,4 kWh, bort şarj cihazı AC 7 kW, DC ən çox 144 kW, \"Combined Type 2 and CCS\" şarj girişi. GT versiyası eyni batareya və şarj dəyərləri ilə, 150 kW-lıq ön mühərrik əlavə olunaraq dörd təkər çəkişlidir (375 kW). Elektrik roadster. Broşürün nəşr tarixi avqust 2026.",
      },
    ],
  },

  {
    marka: "geely",
    model: "EX2 Max",
    slug: "geely-ex2",
    surumGrubu: "geely-ex2",
    cekis: "arka",
    bataryaKwh: 47,
    dcKw: 80,
    kaynaklar: [
      {
        ad: "Geely Birleşik Krallık — EX2 model sayfası (sürüm karşılaştırması)",
        url: "https://www.geelyauto.co.uk/models/geely-ex2",
        erisim: "2026-12-26",
        alanlar: ["bataryaKwh", "dcKw"],
      },
      {
        ad: "Geely Birleşik Krallık — EX2 UK Specification Guide (PDF, fiyatlar 15 Temmuz 2026)",
        url: "https://www.geelyauto.co.uk/-/media/portal-site/file/geely-ex2/geely_ex2_spec-sheet_v2.pdf",
        tarih: "2026-07",
        erisim: "2026-12-26",
        alanlar: ["cekis"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık'taki Max sürümü: model sayfası \"47 kWh battery with DC fast charging at up to 80kW\" diyor (brüt / net yazmıyor). Teknik özellik belgesinde tüm sürümler arkadan itiş (RWD); motor sayısı ayrıca yazmıyor. Araç üstü AC şarj gücü ve şarj soketi model sayfasında ve teknik özellik belgesinde yazmıyor (belgede yalnızca \"Type 2 Mode 3 Charging Cable\" var) → boş. Ultra sürümü aynı batarya ve DC değerleriyle Max'e donanım ekler. Fotoğraflar Geely UK model sayfasından.",
        en: "UK Max version: the model page says \"47 kWh battery with DC fast charging at up to 80kW\" (gross / net not stated). The specification guide lists rear-wheel drive (RWD) for all trims; the number of motors is not stated separately. On-board AC charging power and the charging inlet are not stated on the model page or in the specification guide (it only lists a \"Type 2 Mode 3 Charging Cable\") → left empty. The Ultra trim adds equipment to the Max with the same battery and DC values. Photos from the Geely UK model page.",
        az: "Böyük Britaniyadakı Max versiyası: model səhifəsi \"47 kWh battery with DC fast charging at up to 80kW\" deyir (brüt / net yazılmayıb). Texniki xüsusiyyətlər sənədində bütün versiyalar arxa təkər çəkişlidir (RWD); mühərrik sayı ayrıca yazılmayıb. Bort AC şarj gücü və şarj rozetkası model səhifəsində və texniki xüsusiyyətlər sənədində yazılmayıb (sənəddə yalnız \"Type 2 Mode 3 Charging Cable\" var) → boş. Ultra versiyası eyni batareya və DC dəyərləri ilə Max-a avadanlıq əlavə edir. Fotoşəkillər Geely UK model səhifəsindəndir.",
      },
    ],
  },
  {
    marka: "geely",
    model: "EX2 Pro",
    slug: "geely-ex2-pro",
    surumGrubu: "geely-ex2",
    cekis: "arka",
    bataryaKwh: 35,
    dcKw: 60,
    kaynaklar: [
      {
        ad: "Geely Birleşik Krallık — EX2 model sayfası (sürüm karşılaştırması)",
        url: "https://www.geelyauto.co.uk/models/geely-ex2",
        erisim: "2026-12-26",
        alanlar: ["bataryaKwh", "dcKw"],
      },
      {
        ad: "Geely Birleşik Krallık — EX2 UK Specification Guide (PDF, fiyatlar 15 Temmuz 2026)",
        url: "https://www.geelyauto.co.uk/-/media/portal-site/file/geely-ex2/geely_ex2_spec-sheet_v2.pdf",
        tarih: "2026-07",
        erisim: "2026-12-26",
        alanlar: ["cekis"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık'taki Pro sürümü: model sayfası \"35 kWh battery with DC fast charging at up to 60kW\" diyor (brüt / net yazmıyor). Teknik özellik belgesinde tüm sürümler arkadan itiş (RWD); motor sayısı ayrıca yazmıyor. Araç üstü AC şarj gücü ve şarj soketi model sayfasında ve teknik özellik belgesinde yazmıyor (belgede yalnızca \"Type 2 Mode 3 Charging Cable\" var) → boş. Fotoğraflar EX2 Max ile ortak.",
        en: "UK Pro version: the model page says \"35 kWh battery with DC fast charging at up to 60kW\" (gross / net not stated). The specification guide lists rear-wheel drive (RWD) for all trims; the number of motors is not stated separately. On-board AC charging power and the charging inlet are not stated on the model page or in the specification guide (it only lists a \"Type 2 Mode 3 Charging Cable\") → left empty. Photos are shared with the EX2 Max.",
        az: "Böyük Britaniyadakı Pro versiyası: model səhifəsi \"35 kWh battery with DC fast charging at up to 60kW\" deyir (brüt / net yazılmayıb). Texniki xüsusiyyətlər sənədində bütün versiyalar arxa təkər çəkişlidir (RWD); mühərrik sayı ayrıca yazılmayıb. Bort AC şarj gücü və şarj rozetkası model səhifəsində və texniki xüsusiyyətlər sənədində yazılmayıb (sənəddə yalnız \"Type 2 Mode 3 Charging Cable\" var) → boş. Fotoşəkillər EX2 Max ilə ortaqdır.",
      },
    ],
  },
  {
    marka: "geely",
    model: "EX5",
    slug: "geely-ex5",
    bataryaKwh: 68.4,
    acKw: [11],
    dcKw: 135,
    kaynaklar: [
      {
        ad: "Geely Birleşik Krallık — EX5 model sayfası",
        url: "https://www.geelyauto.co.uk/models/geely-ex5",
        erisim: "2026-12-22",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Sayfa en yüksek DC gücünü \"135 kW'a kadar\" olarak veriyor; sürümler arasında fark olabilir. Çekiş sayfanın okunan bölümlerinde yazmıyor.",
        en: "The page gives maximum DC power as \"up to 135 kW\"; versions may differ. Drivetrain is not stated in the sections read.",
        az: "Səhifə maksimum DC gücünü \"135 kW-a qədər\" kimi verir; versiyalar arasında fərq ola bilər. Çəkiş səhifənin oxunan bölmələrində yazılmayıb.",
      },
    ],
  },  {
    marka: "mg",
    model: "IM6 100 Long Range",
    slug: "mg-im6",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 96.5,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 396,
    soket: "Tip 2 / CCS",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "MG Birleşik Krallık — MG IM6 broşürü (PDF, Aralık 2026)",
        url: "https://media.mgmotor.eu/102896.002_UK_Brochure_MG_IM6_Redesign_NEW_26%20v2.1.pdf",
        tarih: "2026-12",
        erisim: "2026-12-24",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
      },
      {
        ad: "MG Deutschland — IM6 (\"Das Smart- und Lässig-SUV\") model sayfası (Almanya)",
        url: "https://www.mgmotor.de/model/im6",
        erisim: "2026-12-30",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık'taki 100 Long Range sürümü: arkadan itiş (motor arkada, 300 kW), NCM batarya nominal 100 / kullanılabilir 96,5 kWh, araç üstü şarj cihazı AC 11 kW, DC en fazla 396 kW, \"Combined Type 2 and CCS\" şarj girişi. 100 Performance ve 100 Launch Edition: aynı batarya ve şarj değerleriyle, önde ve arkada motorlu dört çeker (553 kW). Broşürün dosya adında tarih yok; PDF'in oluşturulma tarihi 22 Aralık 2026.",
        en: "UK 100 Long Range version: rear-wheel drive (motor at the rear, 300 kW), NCM battery 100 kWh nominal / 96.5 kWh usable, on-board charger AC 11 kW, DC up to 396 kW, \"Combined Type 2 and CCS\" charging inlet. 100 Performance and 100 Launch Edition: same battery and charging values, all-wheel drive with front and rear motors (553 kW). The brochure's file name carries no date; the PDF was created on 22 December 2026.",
        az: "Böyük Britaniyadakı 100 Long Range versiyası: arxa təkər çəkişli (mühərrik arxada, 300 kW), NCM batareya nominal 100 / istifadə edilə bilən 96,5 kWh, bort şarj cihazı AC 11 kW, DC ən çox 396 kW, \"Combined Type 2 and CCS\" şarj girişi. 100 Performance və 100 Launch Edition: eyni batareya və şarj dəyərləri ilə, öndə və arxada mühərrikli dörd təkər çəkişli (553 kW). Broşürün fayl adında tarix yoxdur; PDF 22 dekabr 2026-da yaradılıb.",
      },
    ],
  },

  {
    marka: "nio",
    model: "ET5",
    slug: "nio-et5",
    menzilKm: 740,
    menzilOlcumu: "CLTC",
    motorSayisi: 2,
    cekis: "dortCeker",
    bataryaKwh: 100,
    kaynaklar: [
      {
        ad: "NIO — ET5 model sayfası (Çin sürümü)",
        url: "https://www.nio.com/et5",
        erisim: "2026-12-22",
        alanlar: ["cekis", "bataryaKwh"],
      },
      {
        ad: "NIO — ET5 model sayfası (global İngilizce site, Çin sürümü; menzil ve motorlar)",
        url: "https://www.nio.com/et5",
        erisim: "2026-12-28",
        alanlar: ["menzilKm", "motorSayisi"],
      },
    ],
    notlar: [
      {
        tr: "Çin pazarındaki sürüm: dört çeker standart (arkada 210 kW, önde 150 kW motor), uzun menzil bataryası 100 kWh, menzil 740 km CLTC. Sayfada 150 kWh seçenek de var (1.055 km CLTC; sonradan yükseltme olarak sunuluyor). Şarj gücü yazmıyor.",
        en: "China-market version: all-wheel drive is standard (210 kW rear and 150 kW front motor), long range battery is 100 kWh, range 740 km CLTC. A 150 kWh option is also listed (1,055 km CLTC; offered as a flexible upgrade). Charging power is not stated.",
        az: "Çin bazarındakı versiya: dörd təkər çəkişi standartdır (arxada 210 kW, öndə 150 kW mühərrik), uzun məsafə batareyası 100 kWh, məsafə 740 km CLTC. Səhifədə 150 kWh seçimi də var (1.055 km CLTC; sonradan təkmilləşdirmə kimi təklif olunur). Şarj gücü yazılmayıb.",
      },
    ],
  },
  {
    marka: "nio",
    model: "ET5T",
    slug: "nio-et5t",
    menzilKm: 805,
    menzilOlcumu: "CLTC",
    bataryaKwh: 102,
    kaynaklar: [
      {
        ad: "NIO — yeni ET5T model sayfası (global İngilizce site, Çin sürümü)",
        url: "https://www.nio.com/et5t",
        erisim: "2026-12-28",
        alanlar: ["bataryaKwh", "menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Çin pazarındaki yeni ET5T (tourer), Long Range sürümü: sayfaya göre 102 kWh \"4C\" uzun menzil bataryası standart (brüt / net yazmıyor); menzil 805 km CLTC (102 kWh bataryalı araç için resmi test sonucu). Performance Signature sürümü: çift motor, 480 kW tepe gücü, 755 km CLTC. Long Range sürümünün motor sayısı ve çekişi, AC ve DC şarj gücü sayfada yazmıyor; bu yüzden ev şarj süresi gösterilmiyor. NIO'nun Çin'deki batarya değiştirme ağıyla da kullanılıyor.",
        en: "China-market All-New ET5T (tourer), Long Range Version: according to the page, a 102 kWh \"4C\" long range battery is standard (gross / net not stated); range 805 km CLTC (official test result for the car with the 102 kWh battery). Performance Signature Version: dual motors, 480 kW peak power, 755 km CLTC. The Long Range Version's number of motors and drivetrain, AC and DC charging power are not stated on the page, so no home charging time is shown. It also works with NIO's battery swapping network in China.",
        az: "Çin bazarındakı yeni ET5T (tourer), Long Range versiyası: səhifəyə görə 102 kWh \"4C\" uzun məsafə batareyası standartdır (brüt / net yazılmayıb); məsafə 805 km CLTC (102 kWh batareyalı avtomobil üçün rəsmi test nəticəsi). Performance Signature versiyası: iki mühərrik, 480 kW pik güc, 755 km CLTC. Long Range versiyasının mühərrik sayı və çəkişi, AC və DC şarj gücü səhifədə yazılmayıb; buna görə evdə şarj müddəti göstərilmir. NIO-nun Çindəki batareya dəyişdirmə şəbəkəsi ilə də istifadə olunur.",
      },
    ],
  },
  {
    marka: "nio",
    model: "ONVO L60",
    slug: "nio-onvo-l60",
    cekis: "arka",
    bataryaKwh: 60,
    menzilKm: 560,
    menzilOlcumu: "CLTC",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "ONVO (NIO'nun markası) — L60 ayrıntılı donanım / parametre tablosu (Çin resmi sitesi)",
        url: "https://configuration.onvo.cn/index?model_code=L60&scene=office",
        erisim: "2027-01-01",
        alanlar: ["cekis", "bataryaKwh", "menzilKm"],
      },
      {
        ad: "ONVO — L60 kullanım kılavuzu (Çince, PDF; teknik özellikler bölümü)",
        url: "https://cdn-up-public.onvo.cn/www-alps-cn/user-instructions/L60/20261015/L60_User_Manual.pdf",
        tarih: "2026-10-15",
        erisim: "2027-01-01",
        alanlar: ["cekis", "bataryaKwh", "menzilKm"],
      },
      {
        ad: "ONVO — L60 model sayfası (Çin resmi sitesi)",
        url: "https://www.onvo.cn/l60",
        erisim: "2027-01-01",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "NIO'nun markası ONVO'nun (乐道) orta boy SUV'u (Çin resmi sitesindeki sürüm). Sayfadaki değerler giriş donanımı Pro'nun arkadan itişli sürümüne ait: 240 kW, 900 V yüksek gerilim platformu, 60 kWh batarya paketiyle 560 km CLTC. Aynı sürüm 85 kWh paketle de sunuluyor (740 km CLTC); Ultra+ donanımları dört çeker (340 kW; 60 kWh ile 525 km, 85 kWh ile 700 km CLTC). Üreticiye göre %10–80 hızlı şarj 25 dakika ve NIO / ONVO batarya değiştirme istasyonlarında paket değişimi 3 dakika. AC ve DC şarj gücü (kW) tabloda ve kılavuzda yazmıyor; bu yüzden ev şarj süresi gösterilmiyor. Kılavuza göre şarj girişi aracın sol tarafında, şarj ekipmanı Çin ulusal standardına (GB/T 2015) uygun olmalı ve DC şarj için en az 750 V'luk istasyon gerekiyor. Motor sayısı sürüm bazında ayrıca yazmadığı için boş.",
        en: "Mid-size SUV of ONVO (乐道), a NIO brand (version on the official Chinese site). The values on this page belong to the rear-wheel-drive entry trim Pro: 240 kW, 900 V high-voltage platform, 560 km CLTC with the 60 kWh battery pack. The same version is also offered with an 85 kWh pack (740 km CLTC); the Ultra+ trims are all-wheel drive (340 kW; 525 km with 60 kWh, 700 km with 85 kWh CLTC). According to the manufacturer, 10–80% fast charging takes 25 minutes and a pack swap at NIO / ONVO battery swap stations takes 3 minutes. AC and DC charging power (kW) are not stated in the table or the manual, so no home charging time is shown. According to the manual, the charging inlet is on the left side of the car, charging equipment must comply with the Chinese national standard (GB/T 2015) and DC charging needs a station rated at least 750 V. The number of motors is not stated per version, so it is left empty.",
        az: "NIO-nun markası ONVO-nun (乐道) orta ölçülü SUV-u (Çin rəsmi saytındakı versiya). Bu səhifədəki dəyərlər giriş donanımı Pro-nun arxa təkər çəkişli versiyasına aiddir: 240 kW, 900 V yüksək gərginlik platforması, 60 kWh batareya paketi ilə 560 km CLTC. Eyni versiya 85 kWh paketlə də təklif olunur (740 km CLTC); Ultra+ donanımları dörd təkər çəkişlidir (340 kW; 60 kWh ilə 525 km, 85 kWh ilə 700 km CLTC). İstehsalçıya görə 10–80% sürətli şarj 25 dəqiqə, NIO / ONVO batareya dəyişdirmə stansiyalarında paket dəyişimi isə 3 dəqiqədir. AC və DC şarj gücü (kW) cədvəldə və təlimatda yazılmayıb; buna görə evdə şarj müddəti göstərilmir. Təlimata görə şarj girişi avtomobilin sol tərəfindədir, şarj avadanlığı Çin milli standartına (GB/T 2015) uyğun olmalıdır və DC şarj üçün ən azı 750 V-luq stansiya lazımdır. Mühərrik sayı versiya üzrə ayrıca yazılmadığı üçün boşdur.",
      },
    ],
  },
  {
    marka: "nio",
    model: "ONVO L80",
    slug: "nio-onvo-l80",
    cekis: "arka",
    bataryaKwh: 85,
    menzilKm: 615,
    menzilOlcumu: "CLTC",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "ONVO (NIO'nun markası) — L80 ayrıntılı donanım / parametre tablosu (Çin resmi sitesi)",
        url: "https://configuration.onvo.cn/index?model_code=L80&scene=office",
        erisim: "2027-01-02",
        alanlar: ["cekis", "bataryaKwh", "menzilKm"],
      },
      {
        ad: "ONVO — L80 model sayfası (Çin resmi sitesi)",
        url: "https://www.onvo.cn/l80",
        erisim: "2027-01-02",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "NIO'nun markası ONVO'nun (乐道) beş koltuklu büyük SUV'u (Çin resmi sitesindeki sürüm; model sayfasının başlığı \"büyük beş koltuklu amiral gemisi SUV\"). Bu sayfadaki değerler giriş donanımı Pro'ya ait: arkadan itiş, arka sabit mıknatıslı motor, 340 kW, 900 V yüksek gerilim platformu, 85 kWh NMC (üçlü lityum) batarya, 615 km CLTC, tüketim 14,3 kWh / 100 km. Max+ aynı aktarma ve menzile sahip; Ultra+ dört çeker (önde 100 kW asenkron + arkada 340 kW motor, toplam 440 kW; 570 km CLTC, 15,4 kWh / 100 km). Üreticiye göre %10–80 hızlı şarj 25 dakika, batarya değiştirme istasyonunda paket değişimi 3 dakika. AC ve DC şarj gücü (kW) tabloda yazmıyor; bu yüzden ev şarj süresi gösterilmiyor.",
        en: "Large five-seat SUV of ONVO (乐道), a NIO brand (version on the official Chinese site; the model page title calls it a \"large five-seat flagship SUV\"). The values on this page belong to the entry trim Pro: rear-wheel drive, rear permanent-magnet motor, 340 kW, 900 V high-voltage platform, 85 kWh NMC (ternary lithium) battery, 615 km CLTC, consumption 14.3 kWh / 100 km. Max+ has the same drivetrain and range; Ultra+ is all-wheel drive (100 kW front induction + 340 kW rear motor, 440 kW in total; 570 km CLTC, 15.4 kWh / 100 km). According to the manufacturer, 10–80% fast charging takes 25 minutes and a pack swap at a battery swap station takes 3 minutes. AC and DC charging power (kW) are not stated in the table, so no home charging time is shown.",
        az: "NIO-nun markası ONVO-nun (乐道) beş oturacaqlı böyük SUV-u (Çin rəsmi saytındakı versiya; model səhifəsinin başlığı \"böyük beş oturacaqlı flaqman SUV\"). Bu səhifədəki dəyərlər giriş donanımı Pro-ya aiddir: arxa təkər çəkişi, arxa daimi maqnitli mühərrik, 340 kW, 900 V yüksək gərginlik platforması, 85 kWh NMC (üçlü litium) batareya, 615 km CLTC, sərfiyyat 14,3 kWh / 100 km. Max+ eyni ötürücü və məsafəyə malikdir; Ultra+ dörd təkər çəkişlidir (öndə 100 kW asinxron + arxada 340 kW mühərrik, cəmi 440 kW; 570 km CLTC, 15,4 kWh / 100 km). İstehsalçıya görə 10–80% sürətli şarj 25 dəqiqə, batareya dəyişdirmə stansiyasında paket dəyişimi isə 3 dəqiqədir. AC və DC şarj gücü (kW) cədvəldə yazılmayıb; buna görə evdə şarj müddəti göstərilmir.",
      },
    ],
  },
  {
    marka: "nio",
    model: "ONVO L90",
    slug: "nio-onvo-l90",
    cekis: "arka",
    bataryaKwh: 85,
    menzilKm: 600,
    menzilOlcumu: "CLTC",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "ONVO (NIO'nun markası) — L90 ayrıntılı donanım / parametre tablosu (Çin resmi sitesi)",
        url: "https://configuration.onvo.cn/index?model_code=L90&scene=office",
        erisim: "2027-01-02",
        alanlar: ["cekis", "bataryaKwh", "menzilKm"],
      },
      {
        ad: "ONVO — L90 model sayfası (Çin resmi sitesi)",
        url: "https://www.onvo.cn/l90",
        erisim: "2027-01-02",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "NIO'nun markası ONVO'nun (乐道) altı / yedi koltuklu büyük SUV'u (Çin resmi sitesindeki sürüm; model sayfasının başlığı \"geniş iç hacimli amiral gemisi SUV\"). Bu sayfadaki değerler altı koltuklu giriş donanımı Pro'ya ait: arkadan itiş, arka sabit mıknatıslı motor, 340 kW, 900 V yüksek gerilim platformu, 85 kWh NMC (üçlü lityum) batarya, 600 km CLTC, tüketim 14,6 kWh / 100 km. Max+ (altı ya da yedi koltuk) aynı aktarma ve menzile sahip; Ultra+ dört çeker (önde 100 kW asenkron + arkada 340 kW motor, toplam 440 kW; 570 km CLTC). Üreticiye göre %10–80 hızlı şarj 25 dakika, batarya değiştirme istasyonunda paket değişimi 3 dakika. AC ve DC şarj gücü (kW) tabloda yazmıyor; bu yüzden ev şarj süresi gösterilmiyor. Dış ölçüleri beş koltuklu ONVO L80 ile aynı.",
        en: "Six / seven-seat large SUV of ONVO (乐道), a NIO brand (version on the official Chinese site; the model page title calls it a \"spacious flagship SUV\"). The values on this page belong to the six-seat entry trim Pro: rear-wheel drive, rear permanent-magnet motor, 340 kW, 900 V high-voltage platform, 85 kWh NMC (ternary lithium) battery, 600 km CLTC, consumption 14.6 kWh / 100 km. Max+ (six or seven seats) has the same drivetrain and range; Ultra+ is all-wheel drive (100 kW front induction + 340 kW rear motor, 440 kW in total; 570 km CLTC). According to the manufacturer, 10–80% fast charging takes 25 minutes and a pack swap at a battery swap station takes 3 minutes. AC and DC charging power (kW) are not stated in the table, so no home charging time is shown. Its exterior dimensions are the same as the five-seat ONVO L80.",
        az: "NIO-nun markası ONVO-nun (乐道) altı / yeddi oturacaqlı böyük SUV-u (Çin rəsmi saytındakı versiya; model səhifəsinin başlığı \"geniş salonlu flaqman SUV\"). Bu səhifədəki dəyərlər altı oturacaqlı giriş donanımı Pro-ya aiddir: arxa təkər çəkişi, arxa daimi maqnitli mühərrik, 340 kW, 900 V yüksək gərginlik platforması, 85 kWh NMC (üçlü litium) batareya, 600 km CLTC, sərfiyyat 14,6 kWh / 100 km. Max+ (altı və ya yeddi oturacaq) eyni ötürücü və məsafəyə malikdir; Ultra+ dörd təkər çəkişlidir (öndə 100 kW asinxron + arxada 340 kW mühərrik, cəmi 440 kW; 570 km CLTC). İstehsalçıya görə 10–80% sürətli şarj 25 dəqiqə, batareya dəyişdirmə stansiyasında paket dəyişimi isə 3 dəqiqədir. AC və DC şarj gücü (kW) cədvəldə yazılmayıb; buna görə evdə şarj müddəti göstərilmir. Xarici ölçüləri beş oturacaqlı ONVO L80 ilə eynidir.",
      },
    ],
  },
  {
    marka: "gac",
    model: "AION V",
    slug: "gac-aion-v",
    cekis: "on",
    bataryaKwh: 75.26,
    acKw: [11],
    dcKw: 180,
    soket: "Tip 2 / CCS2",
    menzilKm: 510,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "GAC Avrupa — AION V teknik özellikler (Specification) sayfası (Avrupa resmi sitesi)",
        url: "https://www.gacgroup.com/en-eu/configuration/aion-v/2024",
        erisim: "2027-01-02",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket", "menzilKm"],
      },
      {
        ad: "GAC Avrupa — AION V model sayfası (Avrupa resmi sitesi)",
        url: "https://www.gacgroup.com/en-eu/suv/aion-v",
        erisim: "2027-01-02",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Çinli GAC grubunun elektrikli markası AION'un orta boy SUV'u (Avrupa sürümü; model sayfasının başlığı \"Rugged & Smart SUV\"). Avrupa'daki iki donanım (Premium, Luxury) aynı aktarmaya sahip: 150 kW, 210 Nm, önden çekiş, 75,26 kWh LFP (\"Magazine\") batarya, 510 km WLTP, tüketim 16,7 kWh / 100 km (WLTP). Avrupa standardı şarj girişi (AC Tip 2, DC CCS2); en yüksek AC şarj gücü 11 kW, DC 180 kW, %10–80 hızlı şarj 24 dakika; araçtan cihaza güç verme (V2L) var. Motor sayısı tabloda ayrıca yazmadığı için boş; batarya değerinin brüt / net olduğu belirtilmiyor.",
        en: "Mid-size SUV of AION, the electric brand of China's GAC group (European version; the model page title is \"Rugged & Smart SUV\"). The two European trims (Premium, Luxury) share the same drivetrain: 150 kW, 210 Nm, front-wheel drive, 75.26 kWh LFP (\"Magazine\") battery, 510 km WLTP, consumption 16.7 kWh / 100 km (WLTP). European-standard charging inlet (AC Type 2, DC CCS2); maximum AC charging power 11 kW, DC 180 kW, 10–80% fast charging in 24 minutes; vehicle-to-load (V2L) is available. The number of motors is not stated separately in the table, so it is left empty; the battery figure is not marked as gross or net.",
        az: "Çinin GAC qrupunun elektrik markası AION-un orta ölçülü SUV-u (Avropa versiyası; model səhifəsinin başlığı \"Rugged & Smart SUV\"). Avropadakı iki donanım (Premium, Luxury) eyni ötürücüyə malikdir: 150 kW, 210 Nm, ön təkər çəkişi, 75,26 kWh LFP (\"Magazine\") batareya, 510 km WLTP, sərfiyyat 16,7 kWh / 100 km (WLTP). Avropa standartlı şarj girişi (AC Tip 2, DC CCS2); ən yüksək AC şarj gücü 11 kW, DC 180 kW, 10–80% sürətli şarj 24 dəqiqə; avtomobildən cihaza enerji vermə (V2L) var. Mühərrik sayı cədvəldə ayrıca yazılmadığı üçün boşdur; batareya dəyərinin brüt / xalis olduğu göstərilmir.",
      },
    ],
  },
  {
    marka: "gac",
    model: "AION UT",
    slug: "gac-aion-ut",
    cekis: "on",
    bataryaKwh: 60,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 87,
    soket: "Tip 2 / CCS2",
    menzilKm: 430,
    menzilOlcumu: "WLTP",
    kaynaklar: [
      {
        ad: "GAC Avrupa — AION UT teknik özellikler (Specification) sayfası (Avrupa resmi sitesi)",
        url: "https://www.gacgroup.com/en-eu/configuration/AION%20UT/2024",
        erisim: "2027-01-02",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket", "menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Çinli GAC grubunun elektrikli markası AION'un kompakt modeli (Avrupa sürümü; model sayfasına göre tasarımı GAC'ın Milano'daki Avrupa tasarım ekibinden, araç Avusturya'da birleştiriliyor). Avrupa'daki iki donanım (Premium, Luxury) aynı aktarmaya sahip: sabit mıknatıslı senkron motor, 150 kW, 210 Nm, önden çekiş, tek vitesli otomatik; LFP (\"Magazine 2.0\") batarya net 60 kWh (brüt 62 kWh), 430 km WLTP karma (şehir içi 620 km), tüketim 16,4 kWh / 100 km. AC şarj 11 kW (üç faz; %0–100 6 saat 50 dakika), DC 87 kW (%10–80 32 dakika, %30–80 24 dakika); şarj soketi CCS2, wallbox ve genel istasyon için Tip 2 mod 3 kablosu standart; V2L en fazla 3,3 kW. Sayfa adresinde \"suv\" geçse de metinde kasa tipi yazmadığı için kasa boş; motor sayısı ayrıca yazmıyor.",
        en: "Compact model of AION, the electric brand of China's GAC group (European version; according to the model page it was designed by GAC's European design team in Milan and is assembled in Austria). The two European trims (Premium, Luxury) share the same drivetrain: permanent-magnet synchronous motor, 150 kW, 210 Nm, front-wheel drive, single-speed automatic; LFP (\"Magazine 2.0\") battery with 60 kWh net (62 kWh gross), 430 km WLTP combined (620 km city), consumption 16.4 kWh / 100 km. AC charging 11 kW (three-phase; 0–100% in 6 hours 50 minutes), DC 87 kW (10–80% in 32 minutes, 30–80% in 24 minutes); CCS2 charging connector, Type 2 mode 3 cable for wallboxes and public points as standard; V2L up to 3.3 kW. Although the page address contains \"suv\", the text does not state a body type, so it is left empty; the number of motors is not stated separately.",
        az: "Çinin GAC qrupunun elektrik markası AION-un kompakt modeli (Avropa versiyası; model səhifəsinə görə dizaynı GAC-ın Milandakı Avropa dizayn komandasına aiddir, avtomobil Avstriyada yığılır). Avropadakı iki donanım (Premium, Luxury) eyni ötürücüyə malikdir: daimi maqnitli sinxron mühərrik, 150 kW, 210 Nm, ön təkər çəkişi, tək pilləli avtomat; LFP (\"Magazine 2.0\") batareya xalis 60 kWh (brüt 62 kWh), 430 km WLTP qarışıq (şəhərdə 620 km), sərfiyyat 16,4 kWh / 100 km. AC şarj 11 kW (üç faz; 0–100% 6 saat 50 dəqiqə), DC 87 kW (10–80% 32 dəqiqə, 30–80% 24 dəqiqə); şarj yuvası CCS2, wallbox və ictimai stansiya üçün Tip 2 mod 3 kabeli standartdır; V2L ən çox 3,3 kW. Səhifə ünvanında \"suv\" keçsə də, mətndə kuzov tipi yazılmadığı üçün kuzov boşdur; mühərrik sayı ayrıca yazılmır.",
      },
    ],
  },
  {
    marka: "nio",
    model: "ES9",
    slug: "nio-es9",
    motorSayisi: 2,
    cekis: "dortCeker",
    dcKw: 600,
    kaynaklar: [
      {
        ad: "NIO — ES9 model sayfası (global İngilizce site, Çin sürümü)",
        url: "https://www.nio.com/es9",
        erisim: "2026-12-27",
        alanlar: ["motorSayisi", "cekis", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Çin pazarındaki sürüm: 180 kW ön asenkron + 340 kW arka sabit mıknatıslı motor, çift motorlu akıllı dört çeker. Elektrik motoru, batarya ve güç elektroniği 925 V'a kadar çalışıyor; sayfaya göre en yüksek şarj gücü 600 kW (765 A). Batarya kapasitesi ve AC şarj gücü sayfada yazmıyor; bu yüzden ev şarj süresi gösterilmiyor.",
        en: "China-market version: 180 kW front induction + 340 kW rear permanent-magnet motor, dual-motor intelligent all-wheel drive. The electric drive, battery and power electronics operate at up to 925 V; according to the page, peak charging power is 600 kW (765 A). Battery capacity and AC charging power are not stated on the page, so no home charging time is shown.",
        az: "Çin bazarındakı versiya: 180 kW ön asinxron + 340 kW arxa daimi maqnitli mühərrik, iki mühərrikli ağıllı dörd təkər çəkişi. Elektrik mühərriki, batareya və güc elektronikası 925 V-a qədər işləyir; səhifəyə görə ən yüksək şarj gücü 600 kW-dır (765 A). Batareya tutumu və AC şarj gücü səhifədə yazılmayıb; buna görə evdə şarj müddəti göstərilmir.",
      },
    ],
  },
  {
    marka: "nio",
    model: "ES8",
    slug: "nio-es8",
    bataryaKwh: 102,
    kaynaklar: [
      {
        ad: "NIO — ES8 model sayfası (global İngilizce site, Çin sürümü)",
        url: "https://www.nio.com/es8",
        erisim: "2026-12-27",
        alanlar: ["bataryaKwh"],
      },
    ],
    notlar: [
      {
        tr: "Çin pazarındaki üç sıralı SUV (6 ya da 7 koltuk): sayfada \"Long Range Battery (102 kWh)\" yazıyor (brüt / net yazmıyor). Motor sayısı, çekiş, AC ve DC şarj gücü sayfada yazmıyor; bu yüzden ev şarj süresi gösterilmiyor.",
        en: "China-market three-row SUV (6 or 7 seats): the page states \"Long Range Battery (102 kWh)\" (gross / net not stated). Number of motors, drivetrain, AC and DC charging power are not stated on the page, so no home charging time is shown.",
        az: "Çin bazarındakı üç sıralı SUV (6 və ya 7 oturacaq): səhifədə \"Long Range Battery (102 kWh)\" yazılıb (brüt / net yazılmayıb). Mühərrik sayı, çəkiş, AC və DC şarj gücü səhifədə yazılmayıb; buna görə evdə şarj müddəti göstərilmir.",
      },
    ],
  },
  {
    marka: "nio",
    model: "ET7",
    slug: "nio-et7",
    motorSayisi: 2,
    cekis: "dortCeker",
    kasa: "sedan",
    kaynaklar: [
      {
        ad: "NIO — ET7 model sayfası (global İngilizce site, Çin sürümü)",
        url: "https://www.nio.com/et7",
        erisim: "2026-12-29",
        alanlar: ["motorSayisi", "cekis", "kasa"],
      },
    ],
    notlar: [
      {
        tr: "Çin pazarındaki 2024 ET7 (sayfaya göre şimdilik yalnızca Çin'de satılıyor): \"Premium Smart Electric Executive Sedan\"; çift motorlu akıllı dört çeker standart (SiC elektrikli sürüş sistemi, 850 Nm). Sayfadaki 1.000 km üstü menzil (CLTC) 150 kWh bataryayla yapılmış bir hesap; bu batarya ileride esnek yükseltme olarak sunulacak, bu yüzden menzil ve batarya yazılmadı. Standart batarya kapasitesi, AC ve DC şarj gücü sayfada yazmıyor; bu yüzden ev şarj süresi gösterilmiyor.",
        en: "China-market 2024 ET7 (according to the page currently only available in China): \"Premium Smart Electric Executive Sedan\"; smart dual-motor all-wheel drive is standard (SiC electric drive system, 850 Nm). The 1,000+ km range (CLTC) on the page is an estimate with a 150 kWh battery that will be offered as a flexible upgrade in the future, so range and battery are not listed. Standard battery capacity, AC and DC charging power are not stated on the page, so no home charging time is shown.",
        az: "Çin bazarındakı 2024 ET7 (səhifəyə görə hələlik yalnız Çində satılır): \"Premium Smart Electric Executive Sedan\"; iki mühərrikli ağıllı dörd təkər çəkişi standartdır (SiC elektrik ötürmə sistemi, 850 Nm). Səhifədəki 1.000 km-dən çox məsafə (CLTC) 150 kWh batareya ilə hesablanıb; bu batareya gələcəkdə çevik təkmilləşdirmə kimi təklif olunacaq, buna görə məsafə və batareya yazılmayıb. Standart batareya tutumu, AC və DC şarj gücü səhifədə yazılmayıb; buna görə evdə şarj müddəti göstərilmir.",
      },
    ],
  },
  {
    marka: "nio",
    model: "Firefly",
    slug: "nio-firefly",
    cekis: "arka",
    acKw: [7, 11],
    dcKw: 100,
    soket: "CCS",
    menzilKm: 330,
    menzilOlcumu: "WLTP",
    kasa: "hatchback",
    kaynaklar: [
      {
        ad: "firefly (NIO'nun markası) — model sayfası (global İngilizce site)",
        url: "https://www.firefly.world/firefly",
        erisim: "2026-12-29",
        alanlar: ["cekis", "acKw", "dcKw", "menzilKm", "kasa"],
      },
      {
        ad: "firefly — kullanım kılavuzu (FY25 User Manual, global İngilizce)",
        url: "https://cdn-up-public.firefly.world/www-firefly/user-instructions/FIREFLY/index.html",
        erisim: "2026-12-29",
        alanlar: ["soket"],
      },
    ],
    notlar: [
      {
        tr: "NIO'nun küçük araç markası firefly'ın 4 metrelik hatchback'i (global site). Arkadan itiş; araç üstü şarj cihazı 7 kW AC tek faz ya da 11 kW AC üç faz (sayfaya göre bölgeye / sürüme göre değişebilir); DC en çok 100 kW, %10–80 şarj 29 dakika; menzil 330 km WLTP (birleşik). Kullanım kılavuzu şarj girişini CCS (Combined Charging System) olarak anıyor. Batarya kapasitesi (kWh) sayfada ve kılavuzda yazmıyor (kılavuzda yalnızca LFP batarya gerilimi ve Ah değeri var); bu yüzden ev şarj süresi gösterilmiyor.",
        en: "Hatchback of firefly, NIO's small-car brand, 4 metres long (global site). Rear-wheel drive; on-board charger 7 kW AC single-phase or 11 kW AC three-phase (according to the page this may vary by region / version); DC up to 100 kW, 10–80% in 29 minutes; range 330 km WLTP (combined). The user manual names the charging inlet CCS (Combined Charging System). Battery capacity (kWh) is not stated on the page or in the manual (the manual only gives the LFP battery's voltage and Ah rating), so no home charging time is shown.",
        az: "NIO-nun kiçik avtomobil markası firefly-ın 4 metrlik hetçbeki (qlobal sayt). Arxa təkər çəkişi; bort şarj cihazı 7 kW AC bir faza və ya 11 kW AC üç faza (səhifəyə görə regiona / versiyaya görə dəyişə bilər); DC ən çox 100 kW, 10–80% şarj 29 dəqiqə; məsafə 330 km WLTP (birləşmiş). İstifadə təlimatı şarj girişini CCS (Combined Charging System) adlandırır. Batareya tutumu (kWh) səhifədə və təlimatda yazılmayıb (təlimatda yalnız LFP batareyanın gərginliyi və Ah dəyəri var); buna görə evdə şarj müddəti göstərilmir.",
      },
    ],
  },
  {
    marka: "nio",
    model: "ES6",
    slug: "nio-es6",
    motorSayisi: 2,
    bataryaKwh: 75,
    kaynaklar: [
      {
        ad: "NIO — ES6 model sayfası (global İngilizce site, Çin sürümü)",
        url: "https://www.nio.com/es6",
        erisim: "2026-12-28",
        alanlar: ["motorSayisi", "bataryaKwh"],
      },
    ],
    notlar: [
      {
        tr: "Çin pazarındaki sürüm: sayfaya göre çift motor standart. Batarya seçenekleri: standart menzil 75 kWh (burada esas alınan), uzun menzil 100 kWh ve sonradan yükseltme olarak sunulan ultra uzun menzil 150 kWh (brüt / net yazmıyor). Çekiş türü, AC ve DC şarj gücü sayfada yazmıyor; bu yüzden ev şarj süresi gösterilmiyor. NIO'nun Çin'deki batarya değiştirme ağıyla da kullanılıyor.",
        en: "China-market version: according to the page, dual motors are standard. Battery options: standard range 75 kWh (used here), long range 100 kWh and an ultralong range 150 kWh offered as a flexible upgrade (gross / net not stated). Drivetrain, AC and DC charging power are not stated on the page, so no home charging time is shown. It also works with NIO's battery swapping network in China.",
        az: "Çin bazarındakı versiya: səhifəyə görə iki mühərrik standartdır. Batareya seçimləri: standart məsafə 75 kWh (burada əsas götürülən), uzun məsafə 100 kWh və sonradan təkmilləşdirmə kimi təklif olunan ultra uzun məsafə 150 kWh (brüt / net yazılmayıb). Çəkiş növü, AC və DC şarj gücü səhifədə yazılmayıb; buna görə evdə şarj müddəti göstərilmir. NIO-nun Çindəki batareya dəyişdirmə şəbəkəsi ilə də istifadə olunur.",
      },
    ],
  },
  {
    marka: "nio",
    model: "EC6",
    slug: "nio-ec6",
    motorSayisi: 2,
    bataryaKwh: 75,
    kaynaklar: [
      {
        ad: "NIO — EC6 model sayfası (global İngilizce site, Çin sürümü)",
        url: "https://www.nio.com/ec6",
        erisim: "2026-12-28",
        alanlar: ["motorSayisi", "bataryaKwh"],
      },
    ],
    notlar: [
      {
        tr: "Çin pazarındaki sürüm: sayfaya göre çift motor standart. Batarya seçenekleri: standart menzil 75 kWh (burada esas alınan), uzun menzil 100 kWh ve sonradan yükseltme olarak sunulan ultra uzun menzil 150 kWh (brüt / net yazmıyor). Çekiş türü, AC ve DC şarj gücü sayfada yazmıyor; bu yüzden ev şarj süresi gösterilmiyor. NIO'nun Çin'deki batarya değiştirme ağıyla da kullanılıyor.",
        en: "China-market version: according to the page, dual motors are standard. Battery options: standard range 75 kWh (used here), long range 100 kWh and an ultralong range 150 kWh offered as a flexible upgrade (gross / net not stated). Drivetrain, AC and DC charging power are not stated on the page, so no home charging time is shown. It also works with NIO's battery swapping network in China.",
        az: "Çin bazarındakı versiya: səhifəyə görə iki mühərrik standartdır. Batareya seçimləri: standart məsafə 75 kWh (burada əsas götürülən), uzun məsafə 100 kWh və sonradan təkmilləşdirmə kimi təklif olunan ultra uzun məsafə 150 kWh (brüt / net yazılmayıb). Çəkiş növü, AC və DC şarj gücü səhifədə yazılmayıb; buna görə evdə şarj müddəti göstərilmir. NIO-nun Çindəki batareya dəyişdirmə şəbəkəsi ilə də istifadə olunur.",
      },
    ],
  },
  {
    marka: "omoda",
    model: "5 EV",
    slug: "omoda-5-ev",
    cekis: "on",
    bataryaKwh: 61,
    acKw: [10.3],
    dcKw: 130,
    soket: "CCS Type 2",
    menzilKm: 430,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "OMODA & JAECOO İspanya — OMODA 5 EV teknik özellikler (ficha técnica)",
        url: "https://www.omodajaecoo.es/modelos/omoda-5/ev-ficha-tecnica",
        erisim: "2026-12-29",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket", "menzilKm", "kasa"],
      },
    ],
    notlar: [
      {
        tr: "Chery grubunun OMODA markasının tam elektrikli SUV'u (bazı ülkelerde OMODA E5 adıyla satılıyor); değerler İspanya sitesindeki teknik tablodan. Önden çekiş, 61 kWh LFP batarya; şarj kapasitesi AC 10,3 kW, DC 130 kW (%30–80 28 dakika); şarj girişi CCS Type 2. Menzil 430 km WLTP birleşik (şehir içi WLTP 604 km). Motor sayısı tabloda ayrıca yazmıyor. Türkiye'de OMODA 5'in yalnızca hibrit / benzinli sürümleri listeleniyor.",
        en: "Fully electric SUV of the Chery group's OMODA brand (sold as OMODA E5 in some countries); values from the technical table on the Spanish site. Front-wheel drive, 61 kWh LFP battery; charging capacity AC 10.3 kW, DC 130 kW (30–80% in 28 minutes); charging inlet CCS Type 2. Range 430 km WLTP combined (604 km WLTP city). The number of motors is not stated separately in the table.",
        az: "Chery qrupunun OMODA markasının tam elektrikli SUV-u (bəzi ölkələrdə OMODA E5 adı ilə satılır); dəyərlər İspaniya saytındakı texniki cədvəldən. Ön təkər çəkişi, 61 kWh LFP batareya; şarj gücü AC 10,3 kW, DC 130 kW (30–80% 28 dəqiqə); şarj girişi CCS Type 2. Məsafə 430 km WLTP birləşmiş (şəhərdaxili WLTP 604 km). Mühərrik sayı cədvəldə ayrıca yazılmayıb.",
      },
    ],
  },
  {
    marka: "jaecoo",
    model: "5 EV",
    slug: "jaecoo-5-ev",
    cekis: "on",
    bataryaKwh: 60.9,
    acKw: [6.6, 11],
    dcKw: 130,
    menzilKm: 402,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "OMODA & JAECOO İspanya — JAECOO 5 EV teknik özellikler (ficha técnica)",
        url: "https://www.omodajaecoo.es/modelos/jaecoo-5/ev-ficha-tecnica",
        erisim: "2026-12-29",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "menzilKm", "kasa"],
      },
    ],
    notlar: [
      {
        tr: "Chery grubunun JAECOO markasının tam elektrikli kompakt SUV'u; değerler İspanya sitesindeki teknik tablodan. Önden çekiş, 60,9 kWh LFP batarya; AC tek faz en çok 6,6 kW, üç faz en çok 11 kW; DC en çok 130 kW (%30–80 28 dakika); araçtan dışarı (V2L) 3,3 kW. Menzil 402 km WLTP birleşik. Şarj soketi ve motor sayısı tabloda yazmıyor. Türkiye'de JAECOO 5 listelenmiyor.",
        en: "Fully electric compact SUV of the Chery group's JAECOO brand; values from the technical table on the Spanish site. Front-wheel drive, 60.9 kWh LFP battery; AC up to 6.6 kW single-phase, up to 11 kW three-phase; DC up to 130 kW (30–80% in 28 minutes); vehicle-to-load (V2L) 3.3 kW. Range 402 km WLTP combined. The charging socket and number of motors are not stated in the table.",
        az: "Chery qrupunun JAECOO markasının tam elektrikli kompakt SUV-u; dəyərlər İspaniya saytındakı texniki cədvəldən. Ön təkər çəkişi, 60,9 kWh LFP batareya; AC bir faza ən çox 6,6 kW, üç faza ən çox 11 kW; DC ən çox 130 kW (30–80% 28 dəqiqə); avtomobildən xaricə (V2L) 3,3 kW. Məsafə 402 km WLTP birləşmiş. Şarj soketi və mühərrik sayı cədvəldə yazılmayıb.",
      },
    ],
  },
  {
    marka: "lynk-co",
    model: "02 Core",
    slug: "lynk-co-02",
    cekis: "arka",
    bataryaKwh: 66,
    acKw: [11],
    dcKw: 150,
    menzilKm: 435,
    menzilOlcumu: "WLTP",
    kaynaklar: [
      {
        ad: "Lynk & Co Almanya — 02 Fahrzeugfunktionen und Technische Daten, Modelljahr 2027 (PDF)",
        url: "https://www.lynkco.com/de-de/cars/02/specifications",
        erisim: "2026-12-30",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Geely grubunun Lynk & Co markasının tam elektrikli crossover coupé'si; değerler Lynk & Co Almanya sitesindeki 2027 model yılı teknik veri belgesinden, temel donanım Core için. Arkadan itiş, 200 kW (272 PS); NCM batarya, 400 V (belgede kapasite birimi \"66 kW\" olarak yazılmış); AC araç içi şarj cihazı 11 kW (0–100% 7,5 saat), DC en çok 150 kW (%10–80 30 dakika); şarj kablosu Mod 3, Tip 2; V2L 3,3 kW (adaptörle). Menzil 435 km WLTP birleşik. Üst donanım More'da AC 22 kW (0–100% 4 saat) ve 445 km WLTP. Motor sayısı ayrıca yazmıyor; belgede kasa \"Crossover Coupé\" olarak geçtiği için kasa tipi boş. Türkiye'de satılmıyor.",
        en: "Fully electric crossover coupé from the Geely group's Lynk & Co brand; values from the model year 2027 technical data document on the Lynk & Co Germany site, for the base Core trim. Rear-wheel drive, 200 kW (272 PS); NCM battery, 400 V (the document gives the capacity unit as \"66 kW\"); on-board AC charger 11 kW (0–100% in 7.5 hours), DC up to 150 kW (10–80% in 30 minutes); charging cable Mode 3, Type 2; V2L 3.3 kW (with adapter). Range 435 km WLTP combined. The upper More trim has 22 kW AC (0–100% in 4 hours) and 445 km WLTP. The number of motors is not stated separately; the body is described as a \"crossover coupé\", so the body type is left blank.",
        az: "Geely qrupunun Lynk & Co markasının tam elektrikli krossover kupesi; dəyərlər Lynk & Co Almaniya saytındakı 2027 model ili texniki məlumat sənədindən, baza Core komplektasiyası üçün. Arxa təkər çəkişi, 200 kW (272 PS); NCM batareya, 400 V (sənəddə tutum vahidi \"66 kW\" kimi yazılıb); AC bort şarj cihazı 11 kW (0–100% 7,5 saat), DC ən çox 150 kW (10–80% 30 dəqiqə); şarj kabeli Mod 3, Tip 2; V2L 3,3 kW (adapterlə). Məsafə 435 km WLTP birləşmiş. Yuxarı More komplektasiyasında AC 22 kW (0–100% 4 saat) və 445 km WLTP. Mühərrik sayı ayrıca yazılmayıb; sənəddə kuzov \"krossover kupe\" kimi keçdiyi üçün kuzov tipi boşdur.",
      },
    ],
  },
  {
    marka: "polestar",
    model: "2 Long range Single motor",
    slug: "polestar-2",
    menzilKm: 659,
    menzilOlcumu: "WLTP",
    surumGrubu: "polestar-2",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 82,
    dcKw: 205,
    kaynaklar: [
      {
        ad: "Polestar UK — Polestar 2 teknik özellikler (Birleşik Krallık)",
        url: "https://www.polestar.com/uk/polestar-2/specifications/",
        erisim: "2026-12-25",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "dcKw"],
      },
      {
        ad: "Polestar Almanya — Polestar 2 teknik veriler (Long Range Single Motor, WLTP)",
        url: "https://www.polestar.com/de/polestar-2/specifications/",
        erisim: "2026-12-28",
        alanlar: ["menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık sürümü, Long range Single motor: tek motor (220 kW), arkadan itiş, 400 V lityum iyon batarya, \"82 kWh kapasite\" (27 modül; brüt / net yazmıyor), DC 205 kW'a kadar (%10–80 28 dk). AC için sayfada yalnızca 11 kW AC (3 faz 16 A) ile %0–100 şarj süresi (8 saat) var; araç üstü şarj cihazının gücü ayrıca yazmadığından AC alanı boş bırakıldı. Standard range Single motor: 70 kWh (24 modül), DC 180 kW. Long range Dual motor: dört çeker, 82 kWh, DC 205 kW. Ek donanım olarak Tip 2 uçlu 32 A, 3 faz, 6 m AC şarj kablosu sunuluyor; araç soketi sayfada ayrıca yazmıyor. Plug & Charge (ISO 15118) uyumlu.",
        en: "UK version, Long range Single motor: single motor (220 kW), rear-wheel drive, 400 V lithium-ion battery, \"82 kWh capacity\" (27 modules; gross / net not stated), DC up to 205 kW (10–80% in 28 min). For AC the page only gives a 0–100% charging time with 11 kW AC (3-phase 16 A) (8 hours); the on-board charger rating is not stated separately, so the AC field is left empty. Standard range Single motor: 70 kWh (24 modules), DC 180 kW. Long range Dual motor: all-wheel drive, 82 kWh, DC 205 kW. A 32 A, 3-phase, 6-metre AC charging cable with a Type 2 connector is offered as an option; the car's inlet is not stated separately. Plug & Charge (ISO 15118) compatible.",
        az: "Böyük Britaniya versiyası, Long range Single motor: bir mühərrik (220 kW), arxa təkər çəkişli, 400 V litium-ion batareya, \"82 kWh tutum\" (27 modul; brüt / net yazılmayıb), DC 205 kW-a qədər (10–80% 28 dəq). AC üçün səhifədə yalnız 11 kW AC (3 faza 16 A) ilə 0–100% şarj müddəti (8 saat) var; bort şarj cihazının gücü ayrıca yazılmadığı üçün AC sahəsi boş saxlanıldı. Standard range Single motor: 70 kWh (24 modul), DC 180 kW. Long range Dual motor: dörd təkər çəkişli, 82 kWh, DC 205 kW. Əlavə avadanlıq kimi Tip 2 uclu 32 A, 3 faza, 6 m AC şarj kabeli təklif olunur; avtomobilin rozetkası səhifədə ayrıca yazılmayıb. Plug & Charge (ISO 15118) uyğundur.",
      },
    ],
  },
  {
    marka: "polestar",
    model: "2 Standard range Single motor",
    slug: "polestar-2-standard-range",
    surumGrubu: "polestar-2",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 70,
    dcKw: 180,
    kaynaklar: [
      {
        ad: "Polestar UK — Polestar 2 teknik özellikler (Birleşik Krallık)",
        url: "https://www.polestar.com/uk/polestar-2/specifications/",
        erisim: "2026-12-25",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık sürümü, Standard range Single motor: tek motor (tabloda 200 kW; sayfa dipnotu \"220 kW rear\" diyor), arkadan itiş, 400 V lityum iyon batarya, \"70 kWh kapasite\" (24 modül; brüt / net yazmıyor), DC 180 kW'a kadar (%10–80 26 dk). AC için sayfada yalnızca 11 kW AC (3 faz 16 A) ile %0–100 şarj süresi (7 saat) var; araç üstü şarj cihazının gücü ayrıca yazmadığından AC alanı boş. Araç soketi sayfada ayrıca yazmıyor. Plug & Charge (ISO 15118) uyumlu.",
        en: "UK version, Standard range Single motor: single motor (200 kW in the table; the page footnote says \"220 kW rear\"), rear-wheel drive, 400 V lithium-ion battery, \"70 kWh capacity\" (24 modules; gross / net not stated), DC up to 180 kW (10–80% in 26 min). For AC the page only gives a 0–100% charging time with 11 kW AC (3-phase 16 A) (7 hours); the on-board charger rating is not stated separately, so the AC field is empty. The car's inlet is not stated separately. Plug & Charge (ISO 15118) compatible.",
        az: "Böyük Britaniya versiyası, Standard range Single motor: bir mühərrik (cədvəldə 200 kW; səhifənin qeydində \"220 kW rear\" yazılıb), arxa təkər çəkişli, 400 V litium-ion batareya, \"70 kWh tutum\" (24 modul; brüt / net yazılmayıb), DC 180 kW-a qədər (10–80% 26 dəq). AC üçün səhifədə yalnız 11 kW AC (3 faza 16 A) ilə 0–100% şarj müddəti (7 saat) var; bort şarj cihazının gücü ayrıca yazılmadığı üçün AC sahəsi boşdur. Avtomobilin rozetkası səhifədə ayrıca yazılmayıb. Plug & Charge (ISO 15118) uyğundur.",
      },
    ],
  },
  {
    marka: "polestar",
    model: "2 Long range Dual motor",
    slug: "polestar-2-dual-motor",
    menzilKm: 596,
    menzilOlcumu: "WLTP",
    surumGrubu: "polestar-2",
    motorSayisi: 2,
    cekis: "dortCeker",
    bataryaKwh: 82,
    dcKw: 205,
    kaynaklar: [
      {
        ad: "Polestar UK — Polestar 2 teknik özellikler (Birleşik Krallık)",
        url: "https://www.polestar.com/uk/polestar-2/specifications/",
        erisim: "2026-12-25",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "dcKw"],
      },
      {
        ad: "Polestar Almanya — Polestar 2 teknik veriler (Long Range Dual Motor, WLTP)",
        url: "https://www.polestar.com/de/polestar-2/specifications/",
        erisim: "2026-12-28",
        alanlar: ["menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık sürümü, Long range Dual motor: çift motor (310 kW; dipnot: önde 110 kW, arkada 200 kW), dört çeker, 400 V lityum iyon batarya, \"82 kWh kapasite\" (27 modül; brüt / net yazmıyor), DC 205 kW'a kadar (%10–80 28 dk). Performance paketli sürüm aynı batarya ve şarj değerleriyle 350 kW. AC için sayfada yalnızca 11 kW AC (3 faz 16 A) ile %0–100 şarj süresi (8 saat) var; araç üstü şarj cihazının gücü ayrıca yazmadığından AC alanı boş. Plug & Charge (ISO 15118) uyumlu.",
        en: "UK version, Long range Dual motor: dual motor (310 kW; footnote: 110 kW front, 200 kW rear), all-wheel drive, 400 V lithium-ion battery, \"82 kWh capacity\" (27 modules; gross / net not stated), DC up to 205 kW (10–80% in 28 min). The Performance pack version has 350 kW with the same battery and charging figures. For AC the page only gives a 0–100% charging time with 11 kW AC (3-phase 16 A) (8 hours); the on-board charger rating is not stated separately, so the AC field is empty. Plug & Charge (ISO 15118) compatible.",
        az: "Böyük Britaniya versiyası, Long range Dual motor: iki mühərrik (310 kW; qeyd: öndə 110 kW, arxada 200 kW), dörd təkər çəkişli, 400 V litium-ion batareya, \"82 kWh tutum\" (27 modul; brüt / net yazılmayıb), DC 205 kW-a qədər (10–80% 28 dəq). Performance paketli versiya eyni batareya və şarj dəyərləri ilə 350 kW-dır. AC üçün səhifədə yalnız 11 kW AC (3 faza 16 A) ilə 0–100% şarj müddəti (8 saat) var; bort şarj cihazının gücü ayrıca yazılmadığı üçün AC sahəsi boşdur. Plug & Charge (ISO 15118) uyğundur.",
      },
    ],
  },
  {
    marka: "polestar",
    model: "3 Rear motor",
    slug: "polestar-3",
    motorSayisi: 1,
    cekis: "arka",
    bataryaKwh: 92,
    dcKw: 310,
    kasa: "suv",
    kaynaklar: [
      {
        ad: "Polestar UK — Polestar 3 teknik özellikler (Birleşik Krallık)",
        url: "https://www.polestar.com/uk/polestar-3/specifications/",
        erisim: "2026-12-24",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "dcKw"],
      },
      {
        ad: 'Polestar Almanya — Polestar 3 model sayfası (başlık: "Performance Elektro-SUV")',
        url: "https://www.polestar.com/de/polestar-3/",
        erisim: "2027-01-02",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık sürümü, Rear motor: tek motor, arkadan itiş (245 kW), 800 V lityum iyon batarya, \"92 kWh kapasite\" (14 modül; brüt / net yazmıyor), DC 800 V istasyonda 310 kW'a, 400 V istasyonda 120 kW'a kadar. AC için sayfada yalnızca 11 kW AC ile %0–100 şarj süresi (10 saat) var; araç üstü şarj cihazının gücü ayrıca yazmadığından AC alanı boş bırakıldı. Dual motor ve Performance: dört çeker, 106 kWh (16 modül), DC 350 kW. Soket türü sayfada yazmıyor; Plug & Charge (ISO 15118) uyumlu.",
        en: "UK version, Rear motor: single motor, rear-wheel drive (245 kW), 800 V lithium-ion battery, \"92 kWh capacity\" (14 modules; gross / net not stated), DC up to 310 kW at 800 V and up to 120 kW at 400 V. For AC the page only gives a 0–100% charging time with 11 kW AC (10 hours); the on-board charger rating is not stated separately, so the AC field is left empty. Dual motor and Performance: all-wheel drive, 106 kWh (16 modules), DC 350 kW. The socket type is not stated on the page; Plug & Charge (ISO 15118) compatible.",
        az: "Böyük Britaniya versiyası, Rear motor: bir mühərrik, arxa təkər çəkişli (245 kW), 800 V litium-ion batareya, \"92 kWh tutum\" (14 modul; brüt / net yazılmayıb), DC 800 V stansiyada 310 kW-a, 400 V stansiyada 120 kW-a qədər. AC üçün səhifədə yalnız 11 kW AC ilə 0–100% şarj müddəti (10 saat) var; bort şarj cihazının gücü ayrıca yazılmadığı üçün AC sahəsi boş saxlanıldı. Dual motor və Performance: dörd təkər çəkişli, 106 kWh (16 modul), DC 350 kW. Rozetka növü səhifədə yazılmayıb; Plug & Charge (ISO 15118) uyğundur.",
      },
    ],
  },
  {
    marka: "polestar",
    model: "5 Dual motor",
    slug: "polestar-5",
    menzilKm: 678,
    menzilOlcumu: "WLTP",
    motorSayisi: 2,
    cekis: "dortCeker",
    bataryaKwh: 112,
    dcKw: 350,
    kaynaklar: [
      {
        ad: "Polestar UK — Polestar 5 teknik özellikler (Birleşik Krallık)",
        url: "https://www.polestar.com/uk/polestar-5/specifications/",
        erisim: "2026-12-27",
        alanlar: ["motorSayisi", "cekis", "bataryaKwh", "dcKw"],
      },
      {
        ad: "Polestar Almanya — Polestar 5 teknik veriler (Dual Motor, WLTP)",
        url: "https://www.polestar.com/de/polestar-5/specifications/",
        erisim: "2026-12-28",
        alanlar: ["menzilKm"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık sürümü, Dual motor: çift motor, dört çeker (550 kW), 800 V lityum iyon NMC batarya, \"112 kWh kapasite\" (8 modül, 192 hücre; brüt / net yazmıyor), DC 800 V istasyonda 350 kW'a, 400 V istasyonda 200 kW'a kadar (%10–80 22 dk, 350 kW DC). AC için sayfada yalnızca 11 kW AC ile %0–100 şarj süresi (11 saat) ve 32 A, üç fazlı, 6 m Tip 2 AC şarj kablosu (opsiyon) var; araç üstü şarj cihazının gücü ayrıca yazmadığından AC alanı boş bırakıldı. Performance sürümü de çift motorlu, dört çeker (650 kW); sayfadaki şarj bölümü iki sürüm için ortak.",
        en: "UK version, Dual motor: two motors, all-wheel drive (550 kW), 800 V lithium-ion NMC battery, \"112 kWh capacity\" (8 modules, 192 cells; gross / net not stated), DC up to 350 kW at 800 V and up to 200 kW at 400 V (10–80% in 22 min at 350 kW DC). For AC the page only gives a 0–100% charging time with 11 kW AC (11 hours) and a 32 A, three-phase, 6 m Type 2 AC charging cable (option); the on-board charger rating is not stated separately, so the AC field is left empty. The Performance version is also dual-motor, all-wheel drive (650 kW); the charging section on the page is shared by both versions.",
        az: "Böyük Britaniya versiyası, Dual motor: iki mühərrik, dörd təkər çəkişli (550 kW), 800 V litium-ion NMC batareya, \"112 kWh tutum\" (8 modul, 192 element; brüt / net yazılmayıb), DC 800 V stansiyada 350 kW-a, 400 V stansiyada 200 kW-a qədər (10–80% 22 dəq, 350 kW DC). AC üçün səhifədə yalnız 11 kW AC ilə 0–100% şarj müddəti (11 saat) və 32 A, üç fazalı, 6 m Tip 2 AC şarj kabeli (opsiya) var; bort şarj cihazının gücü ayrıca yazılmadığı üçün AC sahəsi boş saxlanıldı. Performance versiyası da iki mühərrikli, dörd təkər çəkişlidir (650 kW); səhifədəki şarj bölməsi hər iki versiya üçün ortaqdır.",
      },
    ],
  },
  {
    marka: "polestar",
    model: "4 Rear motor",
    slug: "polestar-4",
    cekis: "arka",
    bataryaKwh: 100,
    acKw: [11],
    dcKw: 200,
    kasa: "coupe",
    kaynaklar: [
      {
        ad: "Polestar UK — Polestar 4 coupé teknik özellikler (Birleşik Krallık)",
        url: "https://www.polestar.com/uk/polestar-4-models/polestar-4-coupe/specifications/",
        erisim: "2026-12-23",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Polestar UK — Polestar 4 coupé teknik özellikler (Birleşik Krallık; model adı \"coupé\", ayrı bir \"Polestar 4 SUV\" modeli de var)",
        url: "https://www.polestar.com/uk/polestar-4-models/polestar-4-coupe/specifications/",
        erisim: "2027-01-02",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık sürümü, Rear motor (arkadan itiş): 400 V lityum iyon batarya, \"100 kWh kapasite\" (brüt / net yazmıyor), AC 11 kW'a kadar, DC 200 kW'a kadar. Dual motor sürümü dört çeker. Soket türü sayfada yazmıyor; Plug & Charge (ISO 15118) uyumlu.",
        en: "UK version, Rear motor (rear-wheel drive): 400 V lithium-ion battery, \"100 kWh capacity\" (gross / net not stated), AC up to 11 kW, DC up to 200 kW. The Dual motor version is all-wheel drive. The socket type is not stated on the page; Plug & Charge (ISO 15118) compatible.",
        az: "Böyük Britaniya versiyası, Rear motor (arxa təkər çəkişli): 400 V litium-ion batareya, \"100 kWh tutum\" (brüt / net yazılmayıb), AC 11 kW-a qədər, DC 200 kW-a qədər. Dual motor versiyası dörd təkər çəkişlidir. Rozetka növü səhifədə yazılmayıb; Plug & Charge (ISO 15118) uyğundur.",
      },
    ],
  },
  {
    marka: "smart",
    model: "#1 Premium",
    slug: "smart-1",
    menzilKm: 440,
    menzilOlcumu: "WLTP",
    cekis: "arka",
    bataryaKwh: 62,
    bataryaTuru: "net",
    acKw: [22],
    dcKw: 150,
    kaynaklar: [
      {
        ad: "smart Almanya — #1 teknik veriler (Premium: WLTP kombinierte Reichweite 440 km)",
        url: "https://de.smart.com/de/models/hashtag-one/specifications/",
        erisim: "2026-12-30",
        alanlar: ["menzilKm"],
      },
      {
        ad: "smart UK — smart #1 teknik özellikler (Birleşik Krallık)",
        url: "https://uk.smart.com/en/models/hashtag-one/specifications/",
        erisim: "2026-12-24",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık sürümü, Premium donanım: arkadan itiş (200 kW), NCM batarya brüt 66 / net 62 kWh, AC 22 kW, DC 150 kW. Pure ve Pro: LFP brüt 49 / net 47 kWh, AC 7,4 kW (tek faz), DC 130 kW; Pro+: 66 / 62 kWh, AC 7,4 kW, DC 150 kW; BRABUS dört çeker. Soket türü sayfada yazmıyor. smart, Mercedes-Benz ve Geely'nin ortak markasıdır; smart #1 Çin'de üretilir.",
        en: "UK version, Premium trim: rear-wheel drive (200 kW), NCM battery 66 kWh gross / 62 kWh net, AC 22 kW, DC 150 kW. Pure and Pro: LFP 49 kWh gross / 47 kWh net, AC 7.4 kW (single-phase), DC 130 kW; Pro+: 66 / 62 kWh, AC 7.4 kW, DC 150 kW; BRABUS is all-wheel drive. The socket type is not stated on the page. smart is a joint brand of Mercedes-Benz and Geely; the smart #1 is built in China.",
        az: "Böyük Britaniya versiyası, Premium komplektasiya: arxa təkər çəkişli (200 kW), NCM batareya brüt 66 / net 62 kWh, AC 22 kW, DC 150 kW. Pure və Pro: LFP brüt 49 / net 47 kWh, AC 7,4 kW (bir faza), DC 130 kW; Pro+: 66 / 62 kWh, AC 7,4 kW, DC 150 kW; BRABUS dörd təkər çəkişlidir. Rozetka növü səhifədə yazılmayıb. smart Mercedes-Benz və Geely-nin birgə markasıdır; smart #1 Çində istehsal olunur.",
      },
    ],
  },
  {
    marka: "smart",
    model: "#3 Premium",
    slug: "smart-3",
    menzilKm: 455,
    menzilOlcumu: "WLTP",
    cekis: "arka",
    bataryaKwh: 62,
    bataryaTuru: "net",
    acKw: [22],
    dcKw: 150,
    kaynaklar: [
      {
        ad: "smart Almanya — #3 teknik veriler (Premium: WLTP kombinierte Reichweite 455 km)",
        url: "https://de.smart.com/de/models/hashtag-three/specifications/",
        erisim: "2026-12-30",
        alanlar: ["menzilKm"],
      },
      {
        ad: "smart UK — smart #3 teknik özellikler (Birleşik Krallık)",
        url: "https://uk.smart.com/en/models/hashtag-three/specifications/",
        erisim: "2026-12-24",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık sürümü, Premium donanım: arkadan itiş (200 kW), NCM batarya brüt 66 / net 62 kWh, AC 22 kW, DC 150 kW. Pro: LFP brüt 49 / net 47 kWh, AC 7,4 kW (tek faz), DC 130 kW; Pro+ ve Pro+ Black Collection: 66 / 62 kWh, AC 7,4 kW, DC 150 kW; BRABUS dört çeker (315 kW), AC 22 kW, DC 150 kW. Soket türü sayfada yazmıyor. smart #3, smart #1'in coupé-SUV kardeşidir ve Çin'de üretilir.",
        en: "UK version, Premium trim: rear-wheel drive (200 kW), NCM battery 66 kWh gross / 62 kWh net, AC 22 kW, DC 150 kW. Pro: LFP 49 kWh gross / 47 kWh net, AC 7.4 kW (single-phase), DC 130 kW; Pro+ and Pro+ Black Collection: 66 / 62 kWh, AC 7.4 kW, DC 150 kW; BRABUS is all-wheel drive (315 kW), AC 22 kW, DC 150 kW. The socket type is not stated on the page. The smart #3 is the coupé-SUV sibling of the smart #1 and is built in China.",
        az: "Böyük Britaniya versiyası, Premium komplektasiya: arxa təkər çəkişli (200 kW), NCM batareya brüt 66 / net 62 kWh, AC 22 kW, DC 150 kW. Pro: LFP brüt 49 / net 47 kWh, AC 7,4 kW (bir faza), DC 130 kW; Pro+ və Pro+ Black Collection: 66 / 62 kWh, AC 7,4 kW, DC 150 kW; BRABUS dörd təkər çəkişlidir (315 kW), AC 22 kW, DC 150 kW. Rozetka növü səhifədə yazılmayıb. smart #3 smart #1-in kupe-SUV variantıdır və Çində istehsal olunur.",
      },
    ],
  },
  {
    marka: "smart",
    model: "#5 Premium",
    slug: "smart-5",
    menzilKm: 590,
    menzilOlcumu: "WLTP",
    cekis: "arka",
    bataryaKwh: 94,
    bataryaTuru: "net",
    acKw: [22],
    dcKw: 400,
    kaynaklar: [
      {
        ad: "smart Almanya — #5 teknik veriler (Premium, RWD: WLTP kombinierte Reichweite 590 km)",
        url: "https://de.smart.com/de/models/hashtag-five/specifications/",
        erisim: "2026-12-30",
        alanlar: ["menzilKm"],
      },
      {
        ad: "smart UK — smart #5 teknik özellikler (Birleşik Krallık)",
        url: "https://uk.smart.com/en/models/hashtag-five/specifications/",
        erisim: "2026-12-24",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık sürümü, Premium donanım: arkadan itiş (267 kW), NCM batarya brüt 100 / net 94 kWh, AC 22 kW, DC 400 kW. Pro+ aynı batarya ve şarj değerleriyle arkadan itiş; Premium AWD ve BRABUS dört çeker. Soket türü sayfada yazmıyor. smart #5 Çin'de üretilir.",
        en: "UK version, Premium trim: rear-wheel drive (267 kW), NCM battery 100 kWh gross / 94 kWh net, AC 22 kW, DC 400 kW. Pro+ is rear-wheel drive with the same battery and charging values; Premium AWD and BRABUS are all-wheel drive. The socket type is not stated on the page. The smart #5 is built in China.",
        az: "Böyük Britaniya versiyası, Premium komplektasiya: arxa təkər çəkişli (267 kW), NCM batareya brüt 100 / net 94 kWh, AC 22 kW, DC 400 kW. Pro+ eyni batareya və şarj dəyərləri ilə arxa təkər çəkişlidir; Premium AWD və BRABUS dörd təkər çəkişlidir. Rozetka növü səhifədə yazılmayıb. smart #5 Çində istehsal olunur.",
      },
    ],
  },
  {
    marka: "xiaomi",
    model: "SU7",
    slug: "xiaomi-su7",
    bataryaKwh: 73,
    kaynaklar: [
      {
        ad: "Xiaomi EV — yeni nesil SU7 sayfası, \"版本对比\" (sürüm karşılaştırma) bölümü (Çin)",
        url: "https://www.xiaomiev.com/su7",
        erisim: "2026-12-23",
        alanlar: ["bataryaKwh"],
      },
    ],
    notlar: [
      {
        tr: "Çin'de satılan model; değer temel sürüme (新一代 SU7) ait: 73 kWh LFP batarya. SU7 Pro 96,3 kWh (LFP), SU7 Max 101,7 kWh (NCM) ve çift motorlu dört çeker. Sayfa temel sürümün çekişini ve AC / DC şarj gücünü yazmıyor (yalnızca %10–80 süresi: 20 dk); bu alanlar boş.",
        en: "Sold in China; the value is for the base version (new-generation SU7): 73 kWh LFP battery. The SU7 Pro has 96.3 kWh (LFP) and the SU7 Max 101.7 kWh (NCM) with dual-motor all-wheel drive. The page does not give the base version's drivetrain or AC / DC charging power (only a 10–80% time of 20 min), so those fields are blank.",
        az: "Çində satılan model; dəyər əsas versiyaya (新一代 SU7) aiddir: 73 kWh LFP batareya. SU7 Pro 96,3 kWh (LFP), SU7 Max 101,7 kWh (NCM) və iki mühərrikli dörd təkər çəkişlidir. Səhifə əsas versiyanın çəkişini və AC / DC şarj gücünü yazmır (yalnız %10–80 müddəti: 20 dəq); bu sahələr boşdur.",
      },
    ],
  },
  {
    marka: "xiaomi",
    model: "YU7",
    slug: "xiaomi-yu7",
    gorunenModel: "YU7 Standard",
    cekis: "arka",
    bataryaKwh: 73,
    kaynaklar: [
      {
        ad: "Xiaomi EV — YU7 sayfası, \"版本对比\" (sürüm karşılaştırma) bölümü (Çin)",
        url: "https://www.xiaomiev.com/yu7",
        erisim: "2026-12-23",
        alanlar: ["cekis", "bataryaKwh"],
      },
    ],
    notlar: [
      {
        tr: "Çin'de satılan model; değerler standart sürüme (标准版, \"uzun menzil, arkadan itiş\") ait: 73 kWh LFP batarya. Uzun menzil sürümü arkadan itiş ve 96,3 kWh; YU7 Pro çift motorlu dört çeker, 96,3 kWh; YU7 Max ve GT 101,7 kWh (NCM). AC / DC şarj gücü sayfada yok (yalnızca %10–80 süresi); boş. Fotoğrafların bir bölümü YU7 GT sürümüne ait.",
        en: "Sold in China; the values are for the Standard version (\"long range, rear-wheel drive\"): 73 kWh LFP battery. The Long Range version is rear-wheel drive with 96.3 kWh; YU7 Pro is dual-motor all-wheel drive with 96.3 kWh; YU7 Max and GT have 101.7 kWh (NCM). AC / DC charging power is not on the page (only a 10–80% time), so it is blank. Some photos show the YU7 GT.",
        az: "Çində satılan model; dəyərlər standart versiyaya (标准版, \"uzun yürüş, arxa çəkiş\") aiddir: 73 kWh LFP batareya. Uzun yürüş versiyası arxa çəkişli və 96,3 kWh; YU7 Pro iki mühərrikli dörd təkər çəkişli, 96,3 kWh; YU7 Max və GT 101,7 kWh (NCM). AC / DC şarj gücü səhifədə yoxdur (yalnız %10–80 müddəti); boşdur. Fotoların bir hissəsi YU7 GT versiyasına aiddir.",
      },
    ],
  },
  {
    marka: "volvo",
    model: "EX90",
    slug: "volvo-ex90",
    cekis: "arka",
    bataryaKwh: 92,
    acKw: [11],
    kasa: "suv",
    kaynaklar: [
      {
        ad: "Volvo Birleşik Krallık — EX90 teknik özellikler (Single Motor)",
        url: "https://www.volvocars.com/uk/cars/ex90-electric/specifications/",
        erisim: "2026-12-22",
        alanlar: ["cekis", "bataryaKwh", "acKw"],
      },
      {
        ad: "Volvo Birleşik Krallık — EX90 model sayfası (\"Large fully electric 7-seater SUV\")",
        url: "https://www.volvocars.com/uk/cars/ex90-electric/",
        erisim: "2027-01-02",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık'taki Single Motor sürümü: nominal 92 kWh, 11 kW yerleşik şarj cihazı. Twin Motor dört çeker ve 106 kWh. DC için yalnızca istasyon gücüyle süre verildiğinden o alan boş.",
        en: "UK Single Motor version: 92 kWh nominal, 11 kW on-board charger. Twin Motor is all-wheel drive with 106 kWh. For DC only a time by station power is given, so that field is blank.",
        az: "Böyük Britaniyadakı Single Motor versiyası: nominal 92 kWh, 11 kW daxili şarj cihazı. Twin Motor dörd təkər çəkişli və 106 kWh. DC üçün yalnız stansiya gücü ilə müddət verildiyindən həmin sahə boşdur.",
      },
    ],
  },
  {
    marka: "peugeot",
    model: "E-308",
    slug: "peugeot-e-308",
    kaynaklar: [
      {
        ad: "Peugeot Birleşik Krallık — E-308 model sayfası",
        url: "https://www.peugeot.co.uk/models/new-peugeot-308/electric.html",
        erisim: "2026-12-22",
        alanlar: [],
      },
    ],
    notlar: [
      {
        tr: "Aynı sayfada batarya bir yerde 55, başka yerde 58 kWh yazıyor; hangisinin net, hangisinin brüt olduğu belirtilmediği için değer yazılmadı.",
        en: "The same page gives the battery as 55 kWh in one place and 58 kWh in another without saying which is net or gross, so no value is listed.",
        az: "Eyni səhifədə batareya bir yerdə 55, başqa yerdə 58 kWh yazılıb; hansının net, hansının brüt olduğu göstərilmədiyi üçün dəyər yazılmadı.",
      },
    ],
  },
  {
    marka: "honda",
    model: "e:Ny1",
    slug: "honda-e-ny1",
    bataryaKwh: 68.8,
    acKw: [11],
    dcKw: 78,
    soket: "CCS2",
    kaynaklar: [
      {
        ad: "Honda Hollanda — e:Ny1 teknik özellikler",
        url: "https://www.honda.nl/cars/new/e-ny1-electric-suv/specifications.html",
        erisim: "2026-12-22",
        alanlar: ["bataryaKwh", "acKw", "dcKw", "soket"],
      },
    ],
    notlar: [
      {
        tr: "Avrupa (Hollanda) sürümü. Çekiş sayfada yazmıyor.",
        en: "European (Netherlands) version. Drivetrain is not stated on the page.",
        az: "Avropa (Niderland) versiyası. Çəkiş səhifədə yazılmayıb.",
      },
    ],
  },
  {
    marka: "toyota",
    model: "bZ4X",
    slug: "toyota-bz4x",
    bataryaKwh: 73.1,
    kasa: "suv",
    kaynaklar: [
      {
        ad: "Toyota Birleşik Krallık — bZ4X model sayfası",
        url: "https://www.toyota.co.uk/new-cars/bz4x",
        erisim: "2026-12-22",
        alanlar: ["bataryaKwh"],
      },
      {
        ad: 'Toyota Birleşik Krallık — bZ4X model sayfası (başlık: "The All-Electric SUV")',
        url: "https://www.toyota.co.uk/new-cars/bz4x",
        erisim: "2027-01-02",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: "165 kW motorlu 73,1 kWh sürüm. Önden çekişli 57,7 kWh (125 kW) giriş sürümü de var. Şarj gücü model sayfasında yazmıyor.",
        en: "73.1 kWh version with the 165 kW motor. A front-wheel drive 57.7 kWh (125 kW) entry version is also offered. Charging power is not stated on the model page.",
        az: "165 kW mühərrikli 73,1 kWh versiya. Ön çəkişli 57,7 kWh (125 kW) başlanğıc versiyası da var. Şarj gücü model səhifəsində yazılmayıb.",
      },
    ],
  },
  {
    marka: "ford",
    model: "Mustang Mach-E",
    gorunenModel: "Mustang Mach-E Select RWD",
    slug: "ford-mustang-mach-e",
    cekis: "arka",
    bataryaKwh: 72,
    kaynaklar: [
      {
        ad: "Ford Birleşik Krallık — Mustang Mach-E model sayfası",
        url: "https://www.ford.co.uk/cars/mustang-mach-e",
        erisim: "2026-12-22",
        alanlar: ["cekis", "bataryaKwh"],
      },
    ],
    notlar: [
      {
        tr: "Birleşik Krallık'taki Select RWD Standard Range sürümü. Premium AWD ve GT sürümleri de var; fotoğraf GT sürümüne ait.",
        en: "UK Select RWD Standard Range version. Premium AWD and GT versions are also offered; the photo shows the GT.",
        az: "Böyük Britaniyadakı Select RWD Standard Range versiyası. Premium AWD və GT versiyaları da var; foto GT versiyasına aiddir.",
      },
    ],
  },
  {
    marka: "audi",
    model: "Q8 e-tron 55",
    gorunenModel: "Q8 55 e-tron quattro",
    slug: "audi-q8-e-tron",
    cekis: "dortCeker",
    bataryaKwh: 106,
    bataryaTuru: "net",
    acKw: [11, 22],
    dcKw: 170,
    kaynaklar: [
      {
        ad: "Audi (global) — Q8 e-tron, “The facts”",
        url: "https://www.audi.com/en/the-audi-q8-e-tron-until-2025-15069/the-facts-15071",
        erisim: "2026-12-22",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Üretimi 2025'te sona eren model. Net 106 / brüt 114 kWh. 11 kW AC standart, 22 kW opsiyonel.",
        en: "Production ended in 2025. 106 kWh net / 114 kWh gross. 11 kW AC is standard, 22 kW optional.",
        az: "İstehsalı 2025-ci ildə bitən model. Net 106 / brüt 114 kWh. 11 kW AC standart, 22 kW opsiyadır.",
      },
    ],
  },
  {
    marka: "volkswagen",
    model: "ID.3 Neo",
    slug: "volkswagen-id3",
    bataryaKwh: 58,
    kaynaklar: [
      {
        ad: "Volkswagen Birleşik Krallık — ID.3 Neo model sayfası",
        url: "https://www.volkswagen.co.uk/en/electric-and-hybrid/electric-cars/id3-neo.html",
        erisim: "2026-12-22",
        alanlar: ["bataryaKwh"],
      },
    ],
    notlar: [
      {
        tr: "ID.3'ün güncel adı ID.3 Neo. Değer 58 kWh (190 PS) sürümü için; 50 ve 79 kWh sürümleri de var. Şarj gücü okunan bölümlerde yazmıyor.",
        en: "The ID.3 is now called ID.3 Neo. The value is for the 58 kWh (190 PS) version; 50 and 79 kWh versions are also offered. Charging power is not stated in the sections read.",
        az: "ID.3-ün hazırkı adı ID.3 Neo-dur. Dəyər 58 kWh (190 PS) versiyası üçündür; 50 və 79 kWh versiyaları da var. Şarj gücü oxunan bölmələrdə yazılmayıb.",
      },
    ],
  },
  {
    marka: "volvo",
    model: "EX40",
    slug: "volvo-ex40",
    kasa: "suv",
    gorunenModel: "EX40 Single Motor Extended Range",
    cekis: "arka",
    motorSayisi: 1,
    bataryaKwh: 82,
    acKw: [11],
    kaynaklar: [
      {
        ad: "Volvo Türkiye — EX40 teknik özellikler",
        url: "https://www.volvocars.com/tr/cars/ex40-electric/specifications/",
        erisim: "2026-12-10",
        alanlar: ["cekis", "motorSayisi", "bataryaKwh"],
      },
      {
        ad: "Volvo Türkiye destek — EX40 şarj süreleri (model yılı 2027)",
        url: "https://www.volvocars.com/tr/support/car/ex40/article/0ed816eed33d98cac0a8cc377bc12bc7-83c0c849d91ad5fac0a8cc3751bbe62b-8664b2fa77a7e089c0a8296870d1a409/",
        erisim: "2026-12-10",
        alanlar: ["acKw"],
        tarih: "2026-10-12",
      },
      {
        ad: "Volvo Car Türkiye — EX40 teknik özellikler sayfası (sayfa yolunda kategori: SUV)",
        url: "https://www.volvocars.com/tr/cars/ex40-electric/specifications/",
        erisim: "2026-12-28",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: 'Single Motor Extended Range arkadan itişli; Twin Motor sürümü dört çeker (iki motor), bataryası yine 82 kWh (nominal). Destek sayfası: "Aracın ulaşabileceği maksimum şarj gücü 11 kW\'tır" (AC). DC tarafında yalnızca istasyon gücüne göre süreler var ve "DC çıkış gücü batarya tipine ve pazara göre değişebilir" deniyor; bu yüzden DC alanı boş.',
        en: 'The Single Motor Extended Range is rear-wheel drive; the Twin Motor is all-wheel drive (two motors), also with an 82 kWh (nominal) battery. Support page: "the maximum charging power the car can reach is 11 kW" (AC). For DC it only gives times by station power and says "DC output may vary by battery type and market", so the DC field is blank.',
        az: 'Single Motor Extended Range arxa çəkişlidir; Twin Motor versiyası dörd təkər çəkişlidir (iki mühərrik), batareyası yenə 82 kWh (nominal). Dəstək səhifəsi: "avtomobilin çata biləcəyi maksimum şarj gücü 11 kW-dır" (AC). DC üçün yalnız stansiya gücünə görə müddətlər var və "DC çıxış gücü batareya növünə və bazara görə dəyişə bilər" deyilir; ona görə DC sahəsi boşdur.',
      },
    ],
  },
  {
    marka: "volvo",
    model: "EC40",
    slug: "volvo-ec40",
    gorunenModel: "EC40 Single Motor Extended Range",
    cekis: "arka",
    motorSayisi: 1,
    bataryaKwh: 82,
    acKw: [11],
    kaynaklar: [
      {
        ad: "Volvo Türkiye — EC40 teknik özellikler",
        url: "https://www.volvocars.com/tr/cars/ec40-electric/specifications/",
        erisim: "2026-12-23",
        alanlar: ["cekis", "motorSayisi", "bataryaKwh"],
      },
      {
        ad: "Volvo Türkiye destek — EC40 şarj süreleri (model yılı 2027)",
        url: "https://www.volvocars.com/tr/support/car/ec40/article/0ed816eed33d98cac0a8cc377bc12bc7-83c0c849d91ad5fac0a8cc3751bbe62b-8664b2fa77a7e089c0a8296870d1a409/",
        erisim: "2026-12-23",
        alanlar: ["acKw"],
      },
    ],
    notlar: [
      {
        tr: 'Single Motor Extended Range arkadan itişli (RWD), batarya 82 kWh (nominal). Twin Motor sürümü dört çeker (AWD), bataryası yine 82 kWh. Destek sayfası: "Aracın ulaşabileceği maksimum şarj gücü 11 kW\'tır" (AC). Teknik sayfadaki "DC 200kW" / "DC 150kW" şarj süresi satırları istasyon gücüne göre verildiği için DC alanı boş.',
        en: 'The Single Motor Extended Range is rear-wheel drive (RWD) with an 82 kWh (nominal) battery. The Twin Motor is all-wheel drive (AWD), also with 82 kWh. Support page: "the maximum charging power the car can reach is 11 kW" (AC). The "DC 200kW" / "DC 150kW" charging-time rows on the specifications page are given by station power, so the DC field is blank.',
        az: 'Single Motor Extended Range arxa çəkişlidir (RWD), batareya 82 kWh (nominal). Twin Motor versiyası dörd təkər çəkişlidir (AWD), batareyası yenə 82 kWh. Dəstək səhifəsi: "avtomobilin çata biləcəyi maksimum şarj gücü 11 kW-dır" (AC). Texniki səhifədəki "DC 200kW" / "DC 150kW" şarj müddəti sətirləri stansiya gücünə görə verildiyi üçün DC sahəsi boşdur.',
      },
    ],
  },
  {
    marka: "volvo",
    model: "EX60",
    slug: "volvo-ex60",
    kasa: "suv",
    cekis: "dortCeker",
    bataryaKwh: 95,
    acKw: [22],
    kaynaklar: [
      {
        ad: "Volvo Türkiye — EX60 teknik özellikler (P10 AWD Elektrikli)",
        url: "https://www.volvocars.com/tr/cars/ex60-electric/specifications/",
        erisim: "2026-12-22",
        alanlar: ["cekis", "bataryaKwh", "acKw"],
      },
      {
        ad: "Volvo Türkiye destek — EX60 yaklaşık şarj süreleri (model yılı 2027)",
        url: "https://www.volvocars.com/tr/support/car/ex60/article/0ed816eed33d98cac0a8cc377bc12bc7-83c0c849d91ad5fac0a8cc3751bbe62b-8664b2fa77a7e089c0a8296870d1a409/",
        erisim: "2026-12-22",
        alanlar: ["acKw"],
        tarih: "2026-11-02",
      },
      {
        ad: "Volvo Car Türkiye — EX60 teknik özellikler sayfası (sayfa yolunda kategori: SUV)",
        url: "https://www.volvocars.com/tr/cars/ex60-electric/specifications/",
        erisim: "2026-12-28",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: 'Teknik özellikler sayfasında tek sürüm var: "P10 AWD Elektrikli" — güç aktarma "AWD", akü enerjisi (nominal) 95 kWsa. AC 22 kW: aynı sayfanın şarj donanımları listesinde "22 kW Yerleşik Şarj Cihazı (OBC)" (Ultra donanım etiketiyle) ve destek sayfasındaki tabloda şarj noktasından 32 A → 22 kW satırı. Sayfadaki "%10–80 (DC 400 kW)" süresi istasyon gücüne göre verildiği için DC alanı boş. Motor sayısı ve soket türü yazmıyor. Volvo Türkiye EX60 sayfası EX60 Cross Country\'yi de anıyor; teknik sayfada yalnızca P10 AWD var.',
        en: 'The specifications page lists one version: "P10 AWD Electric" — drivetrain "AWD", battery energy (nominal) 95 kWh. AC 22 kW: the same page\'s charging equipment list shows a "22 kW on-board charger (OBC)" (with the Ultra trim label), and the support page table has a 32 A → 22 kW row for a charge point. The "10–80% (DC 400 kW)" time on the page is given by station power, so the DC field is blank. Motor count and connector type are not stated. Volvo Turkey\'s EX60 page also mentions the EX60 Cross Country; the technical page only shows P10 AWD.',
        az: 'Texniki xüsusiyyətlər səhifəsində bir versiya var: "P10 AWD Elektrikli" — ötürmə "AWD", akkumulyator enerjisi (nominal) 95 kWh. AC 22 kW: eyni səhifənin şarj avadanlığı siyahısında "22 kW daxili şarj cihazı (OBC)" (Ultra komplektasiya etiketi ilə) və dəstək səhifəsinin cədvəlində şarj nöqtəsindən 32 A → 22 kW sətri. Səhifədəki "%10–80 (DC 400 kW)" müddəti stansiya gücünə görə verildiyi üçün DC sahəsi boşdur. Mühərrik sayı və soket növü yazılmayıb. Volvo Türkiyənin EX60 səhifəsi EX60 Cross Country-ni də qeyd edir; texniki səhifədə yalnız P10 AWD var.',
      },
    ],
  },
  {
    marka: "volvo",
    model: "ES90",
    slug: "volvo-es90",
    kasa: "sedan",
    gorunenModel: "ES90 Twin Motor Performance",
    cekis: "dortCeker",
    bataryaKwh: 106,
    acKw: [11],
    kaynaklar: [
      {
        ad: "Volvo Türkiye — ES90 teknik özellikler (Twin Motor Performance)",
        url: "https://www.volvocars.com/tr/cars/es90-electric/specifications/",
        erisim: "2026-12-22",
        alanlar: ["cekis", "bataryaKwh", "acKw"],
      },
      {
        ad: "Volvo Türkiye destek — ES90 yaklaşık şarj süreleri (model yılı 2027)",
        url: "https://www.volvocars.com/tr/support/car/es90/article/0ed816eed33d98cac0a8cc377bc12bc7-83c0c849d91ad5fac0a8cc3751bbe62b-8664b2fa77a7e089c0a8296870d1a409/",
        erisim: "2026-12-22",
        alanlar: ["acKw"],
        tarih: "2026-11-02",
      },
      {
        ad: "Volvo Car Türkiye — ES90 teknik özellikler sayfası (sayfa yolunda kategori: Sedan)",
        url: "https://www.volvocars.com/tr/cars/es90-electric/specifications/",
        erisim: "2026-12-28",
        alanlar: ["kasa"],
      },
    ],
    notlar: [
      {
        tr: 'Teknik özellikler sayfasında tek sürüm var: "Twin Motor Performance" — güç aktarma "AWD", akü enerjisi (nominal) 106 kWsa. AC 11 kW: şarj donanımları listesinde "11 kW Yerleşik Şarj Cihazı (OBC)"; destek sayfasındaki şarj noktası tablosu da en fazla 16 A → 11 kW. Sayfadaki "%10–80 (DC 350 kW)" süresi istasyon gücüne göre verildiği için DC alanı boş. Sürüm adı "Twin Motor" olsa da sayfa motor sayısını ayrıca yazmıyor; soket türü de yok.',
        en: 'The specifications page lists one version: "Twin Motor Performance" — drivetrain "AWD", battery energy (nominal) 106 kWh. AC 11 kW: the charging equipment list shows an "11 kW on-board charger (OBC)", and the support page\'s charge point table also tops out at 16 A → 11 kW. The "10–80% (DC 350 kW)" time on the page is given by station power, so the DC field is blank. Although the version is called "Twin Motor", the page does not state the motor count separately; connector type is not given either.',
        az: 'Texniki xüsusiyyətlər səhifəsində bir versiya var: "Twin Motor Performance" — ötürmə "AWD", akkumulyator enerjisi (nominal) 106 kWh. AC 11 kW: şarj avadanlığı siyahısında "11 kW daxili şarj cihazı (OBC)"; dəstək səhifəsindəki şarj nöqtəsi cədvəli də maksimum 16 A → 11 kW göstərir. Səhifədəki "%10–80 (DC 350 kW)" müddəti stansiya gücünə görə verildiyi üçün DC sahəsi boşdur. Versiyanın adı "Twin Motor" olsa da səhifə mühərrik sayını ayrıca yazmır; soket növü də yoxdur.',
      },
    ],
  },
  {
    marka: "mini",
    model: "Countryman E",
    slug: "mini-countryman-e",
    bataryaKwh: 65.2,
    bataryaTuru: "net",
    acKw: [11, 22],
    dcKw: 130,
    kaynaklar: [
      {
        ad: "MINI Türkiye — Tamamen elektrikli MINI Countryman performans",
        url: "https://www.mini.com.tr/tr_TR/home/range/tamamen-elektrikli-mini-countryman/performance.html",
        erisim: "2026-12-10",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: 'Batarya "net / brüt: 65,2 / 66,5 kWsa" (Countryman E; SE ALL4\'te 65,0 / 66,5). Sayfada "11 kW ile 6 sa 30 dk" ve "22 kW ile 3 sa 45 dk" AC şarj süreleri var; hangisinin standart, hangisinin opsiyon olduğu açık değil. DC: "29 dk, 130 kW". Çekiş, motor sayısı ve soket türü yazmıyor.',
        en: 'Battery "net / gross: 65.2 / 66.5 kWh" (Countryman E; 65.0 / 66.5 on the SE ALL4). The page gives AC charging times "with 11 kW 6 h 30 min" and "with 22 kW 3 h 45 min"; it is not clear which is standard and which optional. DC: "29 min, 130 kW". Drive layout, motor count and connector type are not stated.',
        az: 'Batareya "net / brüt: 65,2 / 66,5 kWs" (Countryman E; SE ALL4-də 65,0 / 66,5). Səhifədə "11 kW ilə 6 saat 30 dəq" və "22 kW ilə 3 saat 45 dəq" AC şarj müddətləri var; hansının standart, hansının opsiya olduğu aydın deyil. DC: "29 dəq, 130 kW". Çəkiş, mühərrik sayı və soket növü yazılmayıb.',
      },
    ],
  },
  // 11 Aralık 2026: odak planı adım 4 — yeniden denenen / yeni modeller. Yalnızca resmi Türkiye kaynakları.
  {
    marka: "peugeot",
    model: "E-3008",
    slug: "peugeot-e-3008",
    bataryaKwh: 73,
    acKw: [11],
    dcKw: 160,
    menzilKm: 500,
    menzilOlcumu: "WLTP",
    kasa: "suv",
    kaynaklar: [
      {
        ad: "Peugeot Türkiye — 3008 teknik broşür (\"Elektrik 210 hp\" sütunu)",
        url: "https://www.peugeot.com.tr/content/dam/peugeot/turkey/b2c/brosurler/2025/Ekim_3008_Teknik_Brosur.pdf",
        erisim: "2026-12-11",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Peugeot Türkiye basın bülteni — Yeni Peugeot 3008 Türkiye'de",
        url: "https://basin.peugeot.com.tr/yeni-peugeot-3008-turkiyede",
        tarih: "2024-09-06",
        erisim: "2026-12-11",
        alanlar: ["bataryaKwh", "dcKw"],
      },
      {
        ad: "Peugeot Türkiye — 3008 SUV model sayfası (157 kW / 210 hp, 73 kWsa, \"Birleşik Menzil: 500 km\" WLTP)",
        url: "https://www.peugeot.com.tr/peugeot-modelleri/3008.html",
        erisim: "2027-01-02",
        alanlar: ["menzilKm", "kasa"],
      },
    ],
    notlar: [
      {
        tr: 'Değerler teknik broşürün "Elektrik 210 hp" sütunundan: "Batarya Kapasitesi (kWsa) 73", "Maksimum AC Şarj Kapasitesi (kW) 11", "Maksimum DC Şarj Kapasitesi (kW) 160" ve "11kW Araca Entegre Şarj Cihazı (OBC)". Broşür Peugeot Türkiye\'nin broşür sayfasında 3008 için listelenen güncel dosya (adresinde "2025/Ekim"); belgenin üzerinde yalnızca doldurulmamış bir şablon tarihi var, bu yüzden belge tarihi boş. Dikkat: 6 Eylül 2024 tarihli Türkiye lansman bülteni "7.4 kW AC şarj" süresi veriyor; burada daha yeni olan broşürdeki 11 kW gösteriliyor. Çekiş, motor sayısı, brüt / net ayrımı ve soket türü iki kaynakta da yok.',
        en: 'Values are from the brochure\'s "Electric 210 hp" column: "Battery capacity (kWh) 73", "Maximum AC charging capacity (kW) 11", "Maximum DC charging capacity (kW) 160" and "11kW on-board charger (OBC)". The brochure is the current 3008 file on Peugeot Türkiye\'s brochure page ("2025/Ekim" in its address); the document itself only carries an unfilled template date, so the document date is blank. Note: the 6 September 2024 Turkish launch release gives a charging time with "7.4 kW AC"; the 11 kW shown here is from the newer brochure. Drive layout, motor count, gross/net split and connector type are in neither source.',
        az: 'Dəyərlər broşürün "Elektrik 210 hp" sütunundandır: "Batareya tutumu (kWs) 73", "Maksimum AC şarj tutumu (kW) 11", "Maksimum DC şarj tutumu (kW) 160" və "11kW daxili şarj cihazı (OBC)". Broşür Peugeot Türkiyənin broşür səhifəsində 3008 üçün göstərilən cari fayldır (ünvanında "2025/Ekim"); sənədin üzərində yalnız doldurulmamış şablon tarixi var, ona görə sənəd tarixi boşdur. Diqqət: 6 sentyabr 2024 tarixli Türkiyə təqdimat bülleteni "7.4 kW AC şarj" müddəti verir; burada daha yeni broşürdəki 11 kW göstərilir. Çəkiş, mühərrik sayı, brüt / net ayrımı və soket növü heç bir mənbədə yoxdur.',
      },
    ],
  },
  {
    marka: "ford",
    model: "Puma Gen-E",
    slug: "ford-puma-gen-e",
    cekis: "on",
    bataryaKwh: 43,
    bataryaTuru: "net",
    acKw: [11],
    dcKw: 100,
    kaynaklar: [
      {
        ad: "Ford Türkiye — Puma Gen-E teknik föy",
        url: "https://cdnepws.azureedge.net/getmedia/95508e06-2b46-4cba-96ed-d5692d872220/Puma-Gen-E-teknikfoy-Haziran2025-(1).pdf.aspx",
        tarih: "2025-06",
        erisim: "2026-12-11",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
      {
        ad: "Ford Türkiye — Puma Gen-E model sayfası",
        url: "https://www.ford.com.tr/otomobiller/puma-gen-e",
        erisim: "2026-12-11",
        alanlar: [],
      },
    ],
    notlar: [
      {
        tr: 'Teknik föy (Premium): "Kullanılabilir batarya kapasitesi (kWh) 43", "Maksimum DC şarj kapasitesi, kW 100", "Çekiş 4X2 (Önden Çekiş)". Ayrı bir "azami AC" satırı yok; 11 kW, "11kW\'lık AC şarj ile %0\'dan %100\'e dolum süresi" satırından. Föy, model sayfasındaki bağlantıdan açıldı. Motor sayısı ve soket türü yazmıyor.',
        en: 'Technical sheet (Premium): "Usable battery capacity (kWh) 43", "Maximum DC charging capacity, kW 100", "Drive 4X2 (front-wheel drive)". There is no separate "maximum AC" row; 11 kW comes from the "0–100% charging time with 11kW AC" row. The sheet was opened from the link on the model page. Motor count and connector type are not stated.',
        az: 'Texniki vərəq (Premium): "İstifadə olunan batareya tutumu (kWh) 43", "Maksimum DC şarj tutumu, kW 100", "Çəkiş 4X2 (ön çəkiş)". Ayrıca "maksimum AC" sətri yoxdur; 11 kW "11kW AC şarj ilə %0-dan %100-ə dolma müddəti" sətrindəndir. Vərəq model səhifəsindəki keçiddən açıldı. Mühərrik sayı və soket növü yazılmayıb.',
      },
    ],
  },
  {
    marka: "volkswagen",
    model: "ID. Buzz Pure",
    slug: "volkswagen-id-buzz",
    bataryaKwh: 63,
    acKw: [11],
    dcKw: 165,
    kaynaklar: [
      {
        ad: "Volkswagen Ticari Araç Türkiye — ID. Buzz Pure",
        url: "https://ticariarac.vw.com.tr/idbuzz-pure-detay",
        erisim: "2026-12-11",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: 'Sayfada: "Batarya Kapasitesi 63 kWh", "AC Şarj Gücü 11 kW" ve "DC Şarj Kapasitesi 165 kW\'a kadar". Brüt / net ayrımı, çekiş, motor sayısı ve araç üzerindeki soket türü yazmıyor (sayfa yalnızca birlikte gelen "Type 2" kabloları sayıyor). Sayfada tarih yok.',
        en: 'The page states: "Battery capacity 63 kWh", "AC charging power 11 kW" and "DC charging capacity up to 165 kW". Gross/net split, drive layout, motor count and the car\'s inlet type are not stated (the page only lists the supplied "Type 2" cables). The page carries no date.',
        az: 'Səhifədə: "Batareya tutumu 63 kWh", "AC şarj gücü 11 kW" və "DC şarj tutumu 165 kW-a qədər". Brüt / net ayrımı, çəkiş, mühərrik sayı və avtomobilin üzərindəki soket növü yazılmayıb (səhifə yalnız birlikdə gələn "Type 2" kabellərini sadalayır). Səhifədə tarix yoxdur.',
      },
    ],
  },
  // 16 Aralık 2026: Kia EV2 ve Niro EV — Kia Türkiye teknik özellikler sayfaları (sayfa metni doğrudan okundu).
  {
    marka: "kia",
    model: "EV2",
    slug: "kia-ev2",
    bataryaKwh: 42.2,
    acKw: [11],
    kaynaklar: [
      {
        ad: "Kia Türkiye — EV2 teknik özellikler",
        url: "https://www.kia.com/tr/modeller/ev2/teknik-ozellikler.html",
        erisim: "2026-12-16",
        alanlar: ["bataryaKwh", "acKw"],
      },
    ],
    notlar: [
      {
        tr: 'Değerler "Cool & Elegance" sürümlerine (42,2 kWh) ait; "Elegance Long Range" sürümünde batarya 61,0 kWh. Sayfada ayrı bir "azami AC" satırı yok; 11 kW, "AC 11 kW (3 faz) %10-%100 şarj süresi" satırından (4 saat 5 dakika; Long Range 5 saat 35 dakika). Sayfadaki "DC 50kW" ve "DC 150kW hızlı şarj" satırları istasyon gücüyle verilen sürelerdir; aracın en yüksek DC şarj gücü yazmadığı için DC boş. Çekiş, motor sayısı ve soket türü yazmıyor.',
        en: 'Values are for the "Cool & Elegance" versions (42.2 kWh); the "Elegance Long Range" has a 61.0 kWh battery. The page has no separate "maximum AC" row; 11 kW comes from the "AC 11 kW (3 phase) 10–100% charging time" row (4 h 5 min; Long Range 5 h 35 min). The "DC 50kW" and "DC 150kW fast charging" rows are times quoted for the station power; the car\'s maximum DC charging power is not stated, so DC is blank. Drive layout, motor count and connector type are not stated.',
        az: 'Dəyərlər "Cool & Elegance" versiyalarına (42,2 kWh) aiddir; "Elegance Long Range" versiyasında batareya 61,0 kWh-dır. Səhifədə ayrıca "maksimum AC" sətri yoxdur; 11 kW "AC 11 kW (3 faza) %10-%100 şarj müddəti" sətrindəndir (4 saat 5 dəqiqə; Long Range 5 saat 35 dəqiqə). "DC 50kW" və "DC 150kW sürətli şarj" sətirləri stansiya gücü ilə verilən müddətlərdir; avtomobilin ən yüksək DC şarj gücü yazılmadığı üçün DC boşdur. Çəkiş, mühərrik sayı və soket növü yazılmayıb.',
      },
    ],
  },
  {
    marka: "kia",
    model: "Niro EV",
    slug: "kia-niro-ev",
    menzilKm: 460,
    menzilOlcumu: "WLTP",
    bataryaKwh: 64.8,
    acKw: [11],
    dcKw: 73,
    kaynaklar: [
      {
        ad: "Kia Türkiye — Niro EV teknik özellikler, Performans / Tüketim (Menzil (km) (WLTP) 460)",
        url: "https://www.kia.com/tr/modeller/niro-ev/teknik-ozellikler.html",
        erisim: "2026-12-29",
        alanlar: ["menzilKm"],
      },
      {
        ad: "Kia Türkiye — Niro EV teknik özellikler",
        url: "https://www.kia.com/tr/modeller/niro-ev/teknik-ozellikler.html",
        erisim: "2026-12-16",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: 'Değerler "Batarya / Şarj" tablosundan: "Batarya kapasitesi (kWh) 64,8", "Maksimum şarj gücü (kW) 73" (aynı tablodaki "DC 73 kW hızlı şarj %10-%80 şarj süresi 45 dakika" satırıyla aynı değer). Ayrı bir "azami AC" satırı yok; 11 kW, "AC 11 kW (3 faz) %10-%100 şarj süresi" satırından (6 saat 20 dk). Çekiş, motor sayısı ve soket türü yazmıyor.',
        en: 'Values are from the "Battery / Charging" table: "Battery capacity (kWh) 64.8", "Maximum charging power (kW) 73" (the same value as the table\'s "DC 73 kW fast charging 10–80% time 45 minutes" row). There is no separate "maximum AC" row; 11 kW comes from the "AC 11 kW (3 phase) 10–100% charging time" row (6 h 20 min). Drive layout, motor count and connector type are not stated.',
        az: 'Dəyərlər "Batareya / Şarj" cədvəlindəndir: "Batareya tutumu (kWh) 64,8", "Maksimum şarj gücü (kW) 73" (eyni cədvəldəki "DC 73 kW sürətli şarj %10-%80 müddəti 45 dəqiqə" sətri ilə eyni dəyər). Ayrıca "maksimum AC" sətri yoxdur; 11 kW "AC 11 kW (3 faza) %10-%100 şarj müddəti" sətrindəndir (6 saat 20 dəqiqə). Çəkiş, mühərrik sayı və soket növü yazılmayıb.',
      },
    ],
  },
  fordSurumu('Explorer', '125', 52, 145, '4 saat 43 dakika'),
  fordSurumu('Explorer', '140', 58, 105, '5 saat 27 dakika'),
  fordSurumu('Explorer', '250', 79, 185, '7 saat 11 dakika'),
  fordSurumu('Capri', '125', 52, 145, '4 saat 43 dakika'),
  fordSurumu('Capri', '140', 58, 105, '5 saat 27 dakika'),
  fordSurumu('Capri', '250', 79, 185, '7 saat 11 dakika'),
];

/** Aynı sürüm grubundaki diğer araçlar (veri sırasıyla); grup yoksa boş. */
export function digerSurumler(arac: AracDetayi): AracDetayi[] {
  if (!arac.surumGrubu) return [];
  return ARAC_DETAYLARI.filter((x) => x.surumGrubu === arac.surumGrubu && x.slug !== arac.slug);
}

export function aracBul(slug: string | undefined) {
  return ARAC_DETAYLARI.find((a) => a.slug === slug);
}

export function markaAdi(slug: string) {
  return MARKALAR.find((b) => b.slug === slug)?.ad ?? slug;
}

/** Sayfada ve teklif formunda gösterilen ad: "BYD Atto 3". */
export function aracAdi(a: AracDetayi) {
  return `${markaAdi(a.marka)} ${a.gorunenModel ?? a.model}`;
}

/** Kaynaklı en az bir teknik değeri olan araç (yalnızca fotoğrafı olan kayıtlar "kaynaklı bilgi" sayacına ve süzgecine girmez). */
export const teknikBilgiVar = (a: AracDetayi) => a.kaynaklar.some((k) => k.alanlar.length > 0);

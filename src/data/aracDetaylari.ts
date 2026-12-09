/**
 * F adım 8 (30 Kasım 2026): araç detay sayfaları için kaynaklı teknik bilgi.
 * Yalnızca üreticinin (ya da Türkiye distribütörünün) sayfası / broşürü / kullanım kılavuzunda yazanlar;
 * kaynakların nasıl okunduğu docs/arac-3d-plan.md → Deneme günlüğünde.
 * Bu dosya yalnızca tembel yüklenen detay sayfasında kullanılır (ana paket büyümesin).
 */
import type { Dil } from '../i18n';
import { MARKALAR } from './araclar';

/** Üç dilde kısa metin (kaynak notları için). */
export type Ceviri = Record<Dil, string>;

/** Çekiş türü — 3D sahnedeki yerleşim varyantlarıyla aynı adlar (src/arac3d/bilesenler.ts → Cekis). */
export type AracCekis = 'arka' | 'on' | 'dortCeker';
/** Şarj soketi yeri (araca göre, sürücü solda) — 3D sahnedeki SoketYeri ile aynı adlar. */
export type AracSoketYeri = 'arkaSol' | 'arkaSag' | 'onSol' | 'onSag';
/** Kaynakla desteklenebilen alanlar. */
export type AracAlani = 'motorSayisi' | 'cekis' | 'bataryaKwh' | 'acKw' | 'dcKw' | 'soket' | 'soketYeri';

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
  kaynaklar: AracKaynagi[];
  /** Kaynağa dair açıklamalar (hangi pakete ait, kaynakta ne yok vb.). */
  notlar?: Ceviri[];
  /**
   * YALNIZCA üreticinin resmi YouTube kanalındaki video (kimliği, ör. "dQw4w9WgXcQ" biçiminde 11 karakter).
   * Sayfada tıklanınca youtube-nocookie.com'dan yüklenir. Kanalın resmî olduğu doğrulanmadan eklenmez.
   */
  video?: { id: string; baslik: string; kanal: string };
}

/**
 * Araç detay sayfasının uzun metinleri (kısa etiketler messages.ts → aracDetay).
 * Ana paket büyümesin diye burada: bu dosya yalnızca detay / deneme sayfasıyla yüklenir.
 */
export const DETAY_METINLERI: Record<Dil, Record<'bilgiAciklama' | 'uc3dAciklama' | 'yerlesimKaynakli' | 'yerlesimGenel' | 'wallboxAc' | 'wallboxAcYok' | 'videoAciklama' | 'akisSurus' | 'akisAc' | 'akisDc' | 'akisKaynak', string>> = {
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

export const ARAC_DETAYLARI: AracDetayi[] = [
  {
    marka: "togg",
    model: "T10X V2 RWD",
    slug: "togg-t10x-v2",
    cekis: "arka",
    bataryaKwh: 89.6,
    bataryaTuru: "brut",
    acKw: [11],
    dcKw: 180,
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
    ],
    notlar: [
      {
        tr: "Değerler katalogdaki \"V2 RWD Uzun Menzil\" sütununa ait; çekiş aynı satırda \"Arkadan itiş\". Katalogun diğer sütunları: \"V1 RWD Standart Menzil\" (52,4 kWh), \"V1 RWD Uzun Menzil\" ve \"V2 4More Obsidiyen\" (ayrı sayfada). Batarya değeri katalog dipnotuna göre brüt. AC değeri \"Dahili AC Şarj (OBC) Gücü\" satırı; katalogun şarj bölümündeki \"22 kW\" ve ürün sayfasındaki \"22kW AC\" ifadesi Trugo şarj ağının kapasitesiyle birlikte geçtiği için aracın AC sınırı olarak kullanılmadı. DC değeri %20–80 şarj süresi satırının koşulu (\"DC (180 kW)\") ve \"Maksimum seviyelerdir\" notlu \"180 kW\". Motor sayısı, soket türü ve yeri katalogda yok.",
        en: "Values are from the catalogue's \"V2 RWD Long Range\" column; the same column gives the drive as \"rear-wheel drive\". The other columns are \"V1 RWD Standard Range\" (52.4 kWh), \"V1 RWD Long Range\" and \"V2 4More Obsidiyen\" (separate page). The battery figure is gross, per the catalogue footnote. The AC figure is the \"on-board AC charger (OBC) power\" row; the \"22 kW\" in the catalogue's charging section and \"22kW AC\" on the product page appear alongside the Trugo charging network, so they are not used as the car's AC limit. The DC figure is the condition of the 20–80% charging-time row (\"DC (180 kW)\") and the \"180 kW\" marked \"maximum levels\". Motor count, connector type and port location are not in the catalogue.",
        az: "Dəyərlər kataloqdakı \"V2 RWD Uzun Menzil\" sütununa aiddir; çəkiş eyni sütunda \"Arxa çəkiş\" kimi verilib. Kataloqun digər sütunları: \"V1 RWD Standart Menzil\" (52,4 kWh), \"V1 RWD Uzun Menzil\" və \"V2 4More Obsidiyen\" (ayrı səhifədə). Batareya dəyəri kataloqun qeydinə görə brütdür. AC dəyəri \"Daxili AC şarj (OBC) gücü\" sətiridir; kataloqun şarj bölməsindəki \"22 kW\" və məhsul səhifəsindəki \"22kW AC\" ifadəsi Trugo şarj şəbəkəsinin tutumu ilə birlikdə keçdiyi üçün avtomobilin AC həddi kimi istifadə olunmayıb. DC dəyəri %20–80 şarj müddəti sətirinin şərti (\"DC (180 kW)\") və \"Maksimum səviyyələrdir\" qeydli \"180 kW\"-dır. Mühərrik sayı, soket növü və yeri kataloqda yoxdur.",
      },
    ],
  },
  {
    marka: "togg",
    model: "T10X AWD",
    gorunenModel: "T10X V2 4More",
    slug: "togg-t10x-4more",
    cekis: "dortCeker",
    bataryaKwh: 89.6,
    bataryaTuru: "brut",
    acKw: [11],
    dcKw: 180,
    kaynaklar: [
      {
        ad: "Togg — T10X katalog (Teknik Veriler)",
        url: "https://trumore-cdn.togg.cloud/ToggT10XKatalog.pdf",
        tarih: "2026-06-15",
        erisim: "2026-12-08",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "Değerler katalogdaki \"V2 4More Obsidiyen\" sütununa ait; \"Çekiş sistemi\" satırında \"4 tekerden çekiş\" yazıyor. Batarya değeri katalog dipnotuna göre brüt. AC değeri \"Dahili AC Şarj (OBC) Gücü\" satırı; DC değeri %20–80 şarj süresi satırının koşulu (\"DC (180 kW)\") ve \"Maksimum seviyelerdir\" notlu \"180 kW\". Katalogda motor sayısını veren bir satır yok; 3D görünümdeki iki motor dört tekerden çekişin temsili yerleşimidir. Soket türü ve yeri katalogda yok. Eski kataloğumuzdaki \"T10X AWD\" adı kaynakta geçmediği için başlıkta katalogdaki sürüm adı kullanılıyor.",
        en: "Values are from the catalogue's \"V2 4More Obsidiyen\" column; the \"drive system\" row says \"all-wheel drive\". The battery figure is gross, per the catalogue footnote. The AC figure is the \"on-board AC charger (OBC) power\" row; the DC figure is the condition of the 20–80% charging-time row (\"DC (180 kW)\") and the \"180 kW\" marked \"maximum levels\". No row in the catalogue gives the motor count; the two motors in the 3D view are a representative all-wheel-drive layout. Connector type and port location are not in the catalogue. Our earlier catalogue name \"T10X AWD\" does not appear in the source, so the title uses the catalogue's version name.",
        az: "Dəyərlər kataloqdakı \"V2 4More Obsidiyen\" sütununa aiddir; \"Çəkiş sistemi\" sətirində \"dörd təkər çəkişi\" yazılıb. Batareya dəyəri kataloqun qeydinə görə brütdür. AC dəyəri \"Daxili AC şarj (OBC) gücü\" sətiridir; DC dəyəri %20–80 şarj müddəti sətirinin şərti (\"DC (180 kW)\") və \"Maksimum səviyyələrdir\" qeydli \"180 kW\"-dır. Kataloqda mühərrik sayını verən sətir yoxdur; 3D görünüşdəki iki mühərrik dörd təkər çəkişinin təmsili yerləşməsidir. Soket növü və yeri kataloqda yoxdur. Köhnə kataloqumuzdakı \"T10X AWD\" adı mənbədə keçmədiyi üçün başlıqda kataloqdakı versiya adı istifadə olunur.",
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
    soketYeri: "arkaSol",
    kaynaklar: [
      {
        ad: "Tesla — Model Y kullanıcı kılavuzu (Türkçe), Şarj Talimatları",
        url: "https://www.tesla.com/ownersmanual/modely/tr_tr/GUID-BEE08D47-0CE0-4BDD-83F2-9854FB3D578F.html",
        erisim: "2026-11-30",
        alanlar: ["soketYeri"],
      },
    ],
    notlar: [
      {
        tr: "Kılavuz, şarj kapağının aracın solunda, arka far grubunda olduğunu yazıyor. Tesla Türkiye'nin Model Y sayfasındaki teknik tablo sayfa açıldıktan sonra yüklendiği için okunamadı; diğer alanlar bu nedenle boş.",
        en: "The manual says the charge port is on the left side of the car, in the rear light cluster. The spec table on Tesla Turkey's Model Y page loads after the page opens and could not be read, so the other fields are blank.",
        az: "Təlimat şarj qapağının avtomobilin solunda, arxa fənər blokunda olduğunu yazır. Tesla Türkiyənin Model Y səhifəsindəki texniki cədvəl səhifə açıldıqdan sonra yükləndiyi üçün oxuna bilmədi; digər sahələr buna görə boşdur.",
      },
    ],
  },
  {
    marka: "hyundai",
    model: "Kona Electric",
    slug: "hyundai-kona-electric",
    cekis: "on",
    bataryaKwh: 48.6,
    acKw: [10.5],
    kaynaklar: [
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
    cekis: "arka",
    bataryaKwh: 84,
    acKw: [11],
    kaynaklar: [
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
    kaynaklar: [
      {
        ad: "BYD Türkiye — ATTO 3 teknik özellikler ve donanım tablosu",
        url: "https://www.bydauto.com.tr/storage/pdf/byd-atto-3-teknik-ozellikler-ve-donanim-tablosu-210525.pdf",
        tarih: "2025-05-21",
        erisim: "2026-11-30",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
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
    bataryaKwh: 60,
    bataryaTuru: "net",
    acKw: [7.4, 22],
    dcKw: 130,
    kaynaklar: [
      {
        ad: "Renault Türkiye — Megane E-Tech teknik broşür (EV60 220 hp)",
        url: "https://cdn.group.renault.com/ren/tr/brochures/megane-bcb-ph1/MEGANE-E-TECH-BCB-PH1-TEKNIK-BROSUR-06012025.pdf.asset.pdf/c506b7961b.pdf",
        erisim: "2026-11-30",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
      },
    ],
    notlar: [
      {
        tr: "AC şarj gücü donanıma göre değişiyor: techno 7,4 kW, iconic 22 kW. Broşürde çekiş türü, motor sayısı ve soket türü yazmıyor; belgenin içinde tarih yok (dosya adında 06012025 geçiyor).",
        en: "AC charging power depends on the trim: techno 7.4 kW, iconic 22 kW. The brochure does not give the drive layout, motor count or connector type; the document itself is undated (its file name contains 06012025).",
        az: "AC şarj gücü komplektasiyaya görə dəyişir: techno 7,4 kW, iconic 22 kW. Broşürdə çəkiş növü, mühərrik sayı və soket növü yazılmayıb; sənədin içində tarix yoxdur (fayl adında 06012025 var).",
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
    kaynaklar: [
      {
        ad: "BYD Türkiye — SEAL teknik özellikler ve donanım tablosu",
        url: "https://www.bydauto.com.tr/storage/pdf/teknik/byd-seal-teknik-ozellikler-ve-donanim-tablosu-23-01-26.pdf",
        tarih: "2026-01-21",
        erisim: "2026-12-01",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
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
    kaynaklar: [
      {
        ad: "BYD Türkiye — DOLPHIN teknik özellikler ve donanım tablosu",
        url: "https://www.bydauto.com.tr/storage/pdf/teknik/byd-dolphin-teknik-ozellikler-ve-donanim-tablosu-01-02-26.pdf",
        tarih: "2026-01-27",
        erisim: "2026-12-01",
        alanlar: ["cekis", "bataryaKwh", "acKw", "dcKw", "soket"],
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
    cekis: "arka",
    bataryaKwh: 63,
    acKw: [11],
    dcKw: 195,
    kaynaklar: [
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
    bataryaKwh: 99.8,
    acKw: [11],
    dcKw: 210,
    kaynaklar: [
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
    kaynaklar: [
      {
        ad: "Renault Türkiye — Scenic E-Tech teknik broşür (EV87 220 hp)",
        url: "https://cdn.group.renault.com/ren/tr/brochures/scenic-hcb-ph1/SCENIC-HCB-PH1-TEKNIK-BROSUR-22042026.pdf.asset.pdf/edfe067b52.pdf",
        tarih: "2026-04",
        erisim: "2026-12-02",
        alanlar: ["bataryaKwh", "acKw", "dcKw"],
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
    ],
    notlar: [
      {
        tr: "Değerler broşürdeki \"156 hp (115 kW)\" sütununa ait; model sayfası da bugün 115 kW (156 hp) ve 54 kWsa veriyor. Broşürde bir de 136 hp / 50 kWsa sütunu var. AC değerleri şarj süresi satırlarında geçen \"Araca Entegre Şarj Cihazı (OBC) 7,4kW/11kW\" ibaresinden: iki farklı araç içi şarj cihazı; broşür hangisinin hangi donanımda olduğunu yazmıyor. \"DC şarj süresi (100kW)\" satırındaki değer istasyonun gücü; aracın en yüksek DC şarj gücü yazmadığı için DC alanı boş. Çekiş, motor sayısı, brüt/net ayrımı, soket türü ve yeri iki kaynakta da yok.",
        en: "Values are for the brochure's \"156 hp (115 kW)\" column; the model page also lists 115 kW (156 hp) and 54 kWh today. The brochure has a 136 hp / 50 kWh column as well. The AC figures come from the \"on-board charger (OBC) 7.4kW/11kW\" wording in the charging-time rows: two different on-board chargers; the brochure does not say which trim has which. The figure in the \"DC charging time (100kW)\" row is the station's power; the car's maximum DC charging power is not stated, so the DC field is blank. Drive layout, motor count, gross/net split, connector type and port location are in neither source.",
        az: "Dəyərlər broşürdəki \"156 hp (115 kW)\" sütununa aiddir; model səhifəsi də bu gün 115 kW (156 hp) və 54 kWh göstərir. Broşürdə 136 hp / 50 kWh sütunu da var. AC dəyərləri şarj müddəti sətirlərindəki \"Avtomobilə inteqrasiya olunmuş şarj cihazı (OBC) 7,4kW/11kW\" ifadəsindəndir: iki fərqli daxili şarj cihazı; broşür hansının hansı komplektasiyada olduğunu yazmır. \"DC şarj müddəti (100kW)\" sətirindəki dəyər stansiyanın gücüdür; avtomobilin ən yüksək DC şarj gücü yazılmadığı üçün DC sahəsi boşdur. Çəkiş, mühərrik sayı, brüt/net ayrımı, soket növü və yeri heç bir mənbədə yoxdur.",
      },
    ],
  },
];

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

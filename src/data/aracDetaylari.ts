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
  /** Belgenin üzerinde yazan düzenleme tarihi (YYYY-AA-GG); belgede tarih yoksa boş. */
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
}

export const ARAC_DETAYLARI: AracDetayi[] = [
  {
    marka: "togg",
    model: "T10X V2 RWD",
    slug: "togg-t10x-v2",
    dcKw: 180,
    kaynaklar: [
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
        tr: "DC değeri üretici sayfalarında şarj süresinin koşulu olarak yazılı: \"180 kW DC ile %20–80\". Batarya kapasitesi, AC şarj gücü, motor sayısı ve soket türü bu sayfalarda yer almıyor.",
        en: "The DC figure appears on the manufacturer's pages as the condition for the charging time: \"20–80% with 180 kW DC\". Battery capacity, AC charging power, motor count and connector type are not given on these pages.",
        az: "DC dəyəri istehsalçının səhifələrində şarj müddətinin şərti kimi yazılıb: \"180 kW DC ilə %20–80\". Batareya tutumu, AC şarj gücü, mühərrik sayı və soket növü bu səhifələrdə yoxdur.",
      },
      {
        tr: "Model adındaki \"RWD\" eski katalogdan geliyor; çekiş türü üretici kaynağında V2 için ayrıca belirtilmediği için aşağıda boş.",
        en: "\"RWD\" in the model name comes from our earlier catalogue; the manufacturer's source does not state the drive layout for V2, so it is left blank below.",
        az: "Model adındakı \"RWD\" köhnə kataloqdan gəlir; istehsalçı mənbəyində V2 üçün çəkiş növü ayrıca göstərilmədiyi üçün aşağıda boşdur.",
      },
    ],
  },
  {
    marka: "tesla",
    model: "Model Y Long Range",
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
];

export function aracBul(slug: string | undefined) {
  return ARAC_DETAYLARI.find((a) => a.slug === slug);
}

export function markaAdi(slug: string) {
  return MARKALAR.find((b) => b.slug === slug)?.ad ?? slug;
}

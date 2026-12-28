import { bicim, veriDili, type Dil } from '../i18n';
import type { Mesajlar } from '../i18n/messages';
import { MARKALAR } from '../data/araclar';
import { ARAC_DETAYLARI } from '../data/aracDetaylari';
import { MAGAZA_URUNLERI } from '../data/magaza';
import { REHBERLER } from '../data/rehberler';
import { fotograflar } from '../data/fotograflar';
import { sayiBicimle } from '../i18n/bicim';
import { GES_FOTOGRAFLARI } from '../data/gesReferanslari';

/**
 * Site içi arama dizini (site sahibinin isteği, 28 Aralık 2026). Yalnızca arama penceresi açılınca yüklenir
 * (Header → lazy AramaPenceresi), böylece sayfaların ilk yüklemesi büyümez.
 */
export type AramaTuru = 'arac' | 'marka' | 'urun' | 'sayfa' | 'rehber';
export interface AramaKaydi {
  tur: AramaTuru;
  baslik: string;
  alt?: string;
  yol: string;
  foto?: string;
  /** Ürün fotoğrafı: beyaz zeminde kırpmadan (araç / GES fotoğrafları kutuyu doldurur). */
  sigdir?: boolean;
  /** Fotoğrafı olmayan sayfaların simgesi (AramaPenceresi). */
  simge?: 'harita' | 'rehber' | 'ortak' | 'tablo';
  /** Eşleşme metni (normalize edilmiş). */
  metin: string;
}

/** Büyük/küçük harf, Türkçe ı/i ve aksan farkları yok sayılır ("skoda" → Škoda, "citroen" → Citroën). */
export function normalize(s: string): string {
  return s
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/,/g, '.');
}

export function aramaDizini(t: Mesajlar, dil: Dil): AramaKaydi[] {
  const kayit = (k: Omit<AramaKaydi, 'metin'>, ek = ''): AramaKaydi => ({ ...k, metin: normalize(`${k.baslik} ${k.alt ?? ''} ${ek}`) });
  const markaAdi = (slug: string) => MARKALAR.find((m) => m.slug === slug)?.ad ?? slug;
  const sayi = (n: number) => sayiBicimle(n, dil, { maximumFractionDigits: 1 });
  const out: AramaKaydi[] = [];

  for (const d of ARAC_DETAYLARI) {
    const ad = `${markaAdi(d.marka)} ${d.gorunenModel ?? d.model}`;
    const bilgi = [
      d.bataryaKwh ? `${sayi(d.bataryaKwh)} kWh` : '',
      d.acKw?.length ? `AC ${d.acKw.map(sayi).join(' / ')} kW` : '',
      d.dcKw ? `DC ${sayi(d.dcKw)} kW` : '',
      d.menzilKm ? `${sayi(d.menzilKm)} km${d.menzilOlcumu ? ` ${d.menzilOlcumu}` : ''}` : '',
    ].filter(Boolean);
    out.push(
      kayit(
        { tur: 'arac', baslik: ad, alt: bilgi.join(' · ') || undefined, yol: `/araclar/${d.slug}`, foto: fotograflar('araclar', d.slug, ad)[0]?.kucuk },
        `${d.model} ${d.cekis ? t.araclarSayfa.cekisler[d.cekis] : ''} ${d.kasa ? t.araclarSayfa.kasalar[d.kasa] : ''}`,
      ),
    );
  }
  const ilkFoto = (tur: 'araclar' | 'urunler', slug: string) => fotograflar(tur, slug, '')[0]?.kucuk;
  for (const m of MARKALAR) {
    const modeller = ARAC_DETAYLARI.filter((d) => d.marka === m.slug);
    // Marka sayfasındaki kapakla aynı mantık: fotoğrafı olan ilk model
    const foto = modeller.map((d) => ilkFoto('araclar', d.slug)).find(Boolean);
    out.push(kayit({ tur: 'marka', baslik: m.ad, alt: bicim(t.araclarSayfa.modelSayisi, { n: modeller.length }), yol: `/araclar/marka/${m.slug}`, foto }));
  }
  for (const u of MAGAZA_URUNLERI) {
    const kat = t.magaza.kategoriler[u.kategori];
    const guc = u.gucKw?.length ? `${u.gucKw.map(sayi).join(' / ')} kW` : '';
    out.push(
      kayit(
        { tur: 'urun', baslik: `${u.marka} ${u.model}`, alt: [kat, guc].filter(Boolean).join(' · '), yol: `/urunler/${u.slug}`, foto: ilkFoto('urunler', u.slug), sigdir: true },
        `${u.gunes ? t.ust.gunes : ''} ${(u.notlar ?? []).map((n) => n[veriDili(dil)]).join(' ').slice(0, 300)}`,
      ),
    );
  }
  // Sayfalar sitedeki gerçek görsellerle (site sahibinin isteği, 28 Aralık 2026: genel belge simgesi yerine); görseli
  // uymayan sayfalara kendi simgesi.
  const ges = (anahtar: string) => GES_FOTOGRAFLARI.find((f) => f.anahtar === anahtar)?.kucuk;
  const sayfalar: { baslik: string; yol: string; ek?: string; foto?: string; sigdir?: boolean; simge?: AramaKaydi['simge'] }[] = [
    { baslik: t.ust.araclar, yol: '/araclar', foto: ilkFoto('araclar', 'togg-t10x-v2') },
    { baslik: t.ust.urunler, yol: '/urunler', ek: 'wallbox', foto: ilkFoto('urunler', 'vestel-evc04'), sigdir: true },
    { baslik: t.ust.gunes, yol: '/gunes-enerjisi', ek: 'GES solar PV inverter', foto: ges('araziSalihli') },
    { baslik: t.ust.kurulum, yol: '/sarj-unitesi-kurulumu', ek: t.ortak.teklifAl, foto: ges('pano') },
    { baslik: t.ust.harita, yol: '/sarj-haritasi', simge: 'harita' },
    { baslik: t.sarjTablosu.baslik, yol: '/araclar/sarj-tablosu', simge: 'tablo' },
  ];
  if (dil === 'tr')
    sayfalar.push({ baslik: t.ust.rehber, yol: '/rehber', simge: 'rehber' }, { baslik: t.alt.isOrtagi, yol: '/is-ortagi-ol', simge: 'ortak' });
  for (const { ek, ...k } of sayfalar) out.push(kayit({ tur: 'sayfa', ...k }, ek));
  // Rehberler yalnızca Türkçe (CLAUDE.md)
  if (dil === 'tr') for (const r of REHBERLER) out.push(kayit({ tur: 'rehber', baslik: r.baslik, alt: r.ozet, yol: `/rehber/${r.slug}`, simge: 'rehber' }));
  return out;
}

const SIRA: AramaTuru[] = ['sayfa', 'marka', 'arac', 'urun', 'rehber'];

/** Sorgudaki her kelime geçmeli; başlığın başında geçen ve başlıkta geçen kayıtlar öne alınır. */
export function ara(dizin: AramaKaydi[], sorgu: string, enFazla = 30): AramaKaydi[] {
  const q = normalize(sorgu.trim());
  if (!q) return [];
  const kelimeler = q.split(/\s+/).filter(Boolean);
  return dizin
    .filter((k) => kelimeler.every((w) => k.metin.includes(w)))
    .map((k) => {
      const b = normalize(k.baslik);
      const puan = (b.startsWith(q) ? 0 : b.includes(q) ? 1 : kelimeler.every((w) => b.includes(w)) ? 2 : 3) * 10 + SIRA.indexOf(k.tur);
      return { k, puan };
    })
    .sort((a, b) => a.puan - b.puan)
    .slice(0, enFazla)
    .map((x) => x.k);
}

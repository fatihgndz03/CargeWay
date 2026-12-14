import { bicim, type Dil } from '../../i18n';
import { KURULUM_YOLU } from '../InstallCta';
import type { Mesajlar } from '../../i18n/messages';
import type { MagazaUrunu } from '../../data/magaza';

type M = Mesajlar['magaza'];

const sayi = (n: number, dil: Dil) => n.toLocaleString(dil === 'en' ? 'en-GB' : dil === 'az' ? 'az-Latn-AZ' : 'tr-TR');

export function gucMetni(u: MagazaUrunu, dil: Dil): string | undefined {
  if (!u.gucKw?.length) return undefined;
  return `${u.gucKw.map((k) => sayi(k, dil)).join(' / ')} kW`;
}

/** İnverterin uyumlu batarya metni (kaynaktaki adlar; açıklamalı olanlar dile göre) */
export function bataryaMetni(u: MagazaUrunu, dil: Dil): string | undefined {
  if (!u.batarya) return undefined;
  return typeof u.batarya === 'string' ? u.batarya : u.batarya[dil];
}

export function fazMetni(u: MagazaUrunu, m: M): string | undefined {
  if (!u.faz) return undefined;
  return u.faz === '1' ? m.degerler.tekFaz : u.faz === '3' ? m.degerler.ucFaz : m.degerler.tekUcFaz;
}

export function baglantiMetni(u: MagazaUrunu, m: M): string | undefined {
  return u.baglanti ? m.degerler[u.baglanti] : undefined;
}

/** Ünitenin en yüksek gücü (kW); kaynakta yoksa undefined. */
export function enYuksekGuc(u: MagazaUrunu): number | undefined {
  return u.gucKw?.length ? Math.max(...u.gucKw) : undefined;
}

/** Ürün kartındaki kısa etiketler (güç, faz, bağlantı, IP). */
export function kisaEtiketler(u: MagazaUrunu, m: M, dil: Dil): string[] {
  const ucuncu =
    u.kategori === 'wallbox'
      ? baglantiMetni(u, m)
      : u.kategori === 'inverter'
        ? u.mppt
          ? `${u.mppt} MPPT`
          : undefined
        : u.kabloM
          ? `${u.kabloM} m`
          : undefined;
  return [gucMetni(u, dil) ?? u.akim, fazMetni(u, m), ucuncu, u.ip].filter((x): x is string => Boolean(x));
}

/** Teknik tablo satırları; kaynakta olmayan alanlar hiç gösterilmez. */
export function teknikSatirlar(u: MagazaUrunu, m: M, dil: Dil): [string, string][] {
  const a = m.alanlar;
  const d = m.degerler;
  const iletisim = (
    [
      ['Wi-Fi', u.wifi],
      ['Ethernet', u.ethernet],
      ['4G / LTE', u.lte],
      ['Bluetooth', u.bluetooth],
    ] as const
  )
    .filter(([, v]) => v)
    .map(([ad, v]) => (v === 'opsiyonel' ? `${ad} (${d.opsiyonel})` : ad))
    .join(', ');
  const satirlar: [string, string | undefined][] = [
    [u.kategori === 'inverter' ? a.gucInverter : a.guc, gucMetni(u, dil)],
    [a.verim, u.verim],
    [a.mppt, u.mppt ? String(u.mppt) : undefined],
    [a.batarya, bataryaMetni(u, dil)],
    [a.akim, u.akim],
    [a.faz, fazMetni(u, m)],
    [a.baglanti, baglantiMetni(u, m)],
    [a.kablo, u.kabloM ? `${u.kabloM} m` : undefined],
    [a.koruma, [u.ip, u.ik].filter(Boolean).join(' · ') || undefined],
    [a.dc6ma, u.dc6ma ? d.var : undefined],
    [a.baglanabilirlik, iletisim || undefined],
    [a.ocpp, u.ocpp],
    [a.rfid, u.rfid ? d.var : undefined],
    [a.yuk, u.yukYonetimi ? (u.yukYonetimi === 'dahil' ? d.dahil : d.opsiyonelHarici) : undefined],
    [a.olculer, u.olculer],
    [a.agirlik, u.agirlik],
    [a.garanti, u.garanti?.[dil]],
  ];
  return satirlar.filter((s): s is [string, string] => Boolean(s[1]));
}

/** Fiyat / teklif talebi: kurulum formuna ürün adıyla gider (not alanı önceden doldurulur). */
export function fiyatIstemeYolu(u: MagazaUrunu, kalip: string) {
  // İnverter talebi GES ilgisi işaretli başlar
  const ges = u.kategori === 'inverter' ? '&ges=1' : '';
  return `${KURULUM_YOLU}?urun=${encodeURIComponent(bicim(kalip, { urun: `${u.marka} ${u.model}` }))}${ges}`;
}

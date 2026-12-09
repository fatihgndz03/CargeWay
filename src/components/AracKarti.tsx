import { Link } from './DilLink';
import { ExternalLink, PlugZap } from 'lucide-react';
import { useDil, useT } from '../i18n';
import type { AracDetayi } from '../data/aracDetaylari';
import titanyum from '../assets/araclar/temsili-titanyum.webp';
import beyaz from '../assets/araclar/temsili-beyaz.webp';
import siyah from '../assets/araclar/temsili-siyah.webp';
import lacivert from '../assets/araclar/temsili-lacivert.webp';
import yesil from '../assets/araclar/temsili-yesil.webp';

/**
 * /araclar kartı (kullanıcı kararı, 9 Aralık 2026): görsel = CargeWay'in markasız 3D modelinden alınmış
 * temsili görüntü (üretici fotoğrafı telifli); teknik değerler yalnızca src/data/aracDetaylari.ts'deki
 * üretici kaynaklı alanlar. Kaynakta olmayan alan gösterilmez.
 */
const GORSELLER = [titanyum, beyaz, lacivert, siyah, yesil];

export default function AracKarti({
  markaAd,
  model,
  detay,
  sira,
}: {
  markaAd: string;
  model: string;
  detay?: AracDetayi;
  sira: number;
}) {
  const t = useT();
  const dil = useDil();
  const a = t.araclarSayfa;
  const sayi = (n: number) => n.toLocaleString(dil === 'en' ? 'en-GB' : dil === 'az' ? 'az-Latn-AZ' : 'tr-TR');
  const satirlar: [string, string][] = [];
  if (detay?.bataryaKwh)
    satirlar.push([a.batarya, `${sayi(detay.bataryaKwh)} kWh${detay.bataryaTuru ? ` (${a[detay.bataryaTuru]})` : ''}`]);
  if (detay?.acKw?.length) satirlar.push([a.acSarj, `${detay.acKw.map(sayi).join(' / ')} kW`]);
  if (detay?.dcKw) satirlar.push([a.dcSarj, `${sayi(detay.dcKw)} kW`]);
  if (detay?.cekis) satirlar.push([a.cekis, a.cekisler[detay.cekis]]);
  if (detay?.motorSayisi) satirlar.push([a.motor, String(detay.motorSayisi)]);
  if (detay?.soket) satirlar.push([a.soket, detay.soket]);
  const kaynak = detay?.kaynaklar[0];

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-gray-800 bg-gray-950">
      <div className="relative">
        <img
          src={GORSELLER[sira % GORSELLER.length]}
          alt=""
          loading="lazy"
          decoding="async"
          className="aspect-[16/9] w-full object-cover"
        />
        <span className="absolute left-3 top-3 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-green-400">
          {a.temsili}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{markaAd}</p>
        <h3 className="text-lg font-bold text-white">{detay?.gorunenModel ?? model}</h3>
        {satirlar.length > 0 ? (
          <dl className="mt-3 space-y-1.5 text-sm">
            {satirlar.map(([ad, deger]) => (
              <div key={ad} className="flex justify-between gap-3">
                <dt className="text-gray-400">{ad}</dt>
                <dd className="text-right font-semibold text-white">{deger}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-3 text-sm text-gray-500">{a.bilgiYok}</p>
        )}
        {detay?.notlar?.length ? (
          <details className="mt-3 text-xs text-gray-400">
            <summary className="cursor-pointer text-gray-300 hover:text-green-400">{a.kaynakNotu}</summary>
            <p className="mt-2 leading-relaxed">{detay.notlar[0][dil]}</p>
          </details>
        ) : null}
        {kaynak && (
          <a
            href={kaynak.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-start gap-1 text-xs text-green-400 hover:underline"
          >
            <ExternalLink className="mt-0.5 h-3 w-3 shrink-0" />
            <span>
              {a.kaynak}: {kaynak.ad}
              {kaynak.tarih ? ` (${kaynak.tarih})` : ''}
            </span>
          </a>
        )}
        <div className="mt-auto pt-4">
          <Link to="/urunler" className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-400 hover:text-green-300">
            <PlugZap className="h-4 w-4" /> {a.uygunWallbox}
          </Link>
        </div>
      </div>
    </article>
  );
}

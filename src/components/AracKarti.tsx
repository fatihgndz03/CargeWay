import { Link } from './DilLink';
import { useState } from 'react';
import { ExternalLink, Images, PlugZap } from 'lucide-react';
import { bicim, useDil, useT, veriMetni } from '../i18n';
import { isoTarihBicimle, sayiBicimle } from '../i18n/bicim';
import type { AracDetayi } from '../data/aracDetaylari';
import { ARAC_GORSELLERI as GORSELLER } from '../data/aracGorselleri';
import { fotograflar } from '../data/fotograflar';
import FotoGoruntuleyici from './galeri/FotoGoruntuleyici';
import KarsilastirDugmesi from './karsilastirma/KarsilastirDugmesi';
import { AC_SINIFLARI, aracAcSinifindaMi } from '../lib/uyum';

/**
 * /araclar kartı (kullanıcı kararı, 9 Aralık 2026): görsel = CargeWay'in markasız 3D modelinden alınmış
 * temsili görüntü (üretici fotoğrafı telifli); teknik değerler yalnızca src/data/aracDetaylari.ts'deki
 * üretici kaynaklı alanlar. Kaynakta olmayan alan gösterilmez.
 */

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
  const sayi = (n: number) => sayiBicimle(n, dil);
  const satirlar: [string, string][] = [];
  if (detay?.bataryaKwh)
    satirlar.push([a.batarya, `${sayi(detay.bataryaKwh)} kWh${detay.bataryaTuru ? ` (${a[detay.bataryaTuru]})` : ''}`]);
  if (detay?.acKw?.length) satirlar.push([a.acSarj, `${detay.acKw.map(sayi).join(' / ')} kW`]);
  if (detay?.dcKw) satirlar.push([a.dcSarj, `${sayi(detay.dcKw)} kW`]);
  if (detay?.menzilKm) satirlar.push([a.menzil, `${sayi(detay.menzilKm)} km${detay.menzilOlcumu ? ` (${detay.menzilOlcumu})` : ''}`]);
  if (detay?.kasa) satirlar.push([a.kasa, a.kasalar[detay.kasa]]);
  if (detay?.cekis) satirlar.push([a.cekis, a.cekisler[detay.cekis]]);
  if (detay?.motorSayisi) satirlar.push([a.motor, String(detay.motorSayisi)]);
  if (detay?.soket) satirlar.push([a.soket, detay.soket]);
  const kaynak = detay?.kaynaklar[0];
  // AC sınıfı rozeti (odak planı adım 9): yalnızca kaynaklı acKw; paket farkı varsa her sınıf ayrı rozet
  const siniflar = AC_SINIFLARI.filter((sn) => aracAcSinifindaMi(detay, sn));
  const [acik, setAcik] = useState(false);
  const fotolar = detay ? fotograflar('araclar', detay.slug, `${markaAd} ${detay.gorunenModel ?? model}`) : [];

  return (
    <article className="kart-derinlik flex flex-col overflow-hidden rounded-2xl border border-gray-800 bg-gray-950">
      <div className="relative">
        {fotolar.length > 0 ? (
          // Gerçek fotoğraf (src/data/fotograflar.ts): tıklayınca büyür, diğer fotoğraflar gezilebilir
          <button
            type="button"
            onClick={() => setAcik(true)}
            title={t.galeri.buyut}
            aria-label={`${fotolar[0].alt} — ${t.galeri.buyut}`}
            className="group block w-full cursor-zoom-in overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500"
          >
            <img
              src={fotolar[0].kucuk ?? fotolar[0].src}
              alt={fotolar[0].alt}
              loading="lazy"
              decoding="async"
              className="aspect-[16/9] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
            {fotolar.length > 1 && (
              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-white">
                <Images className="h-3 w-3" aria-hidden="true" /> {bicim(t.galeri.fotoSayisi, { n: fotolar.length })}
              </span>
            )}
          </button>
        ) : (
          <>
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
          </>
        )}
        {acik && <FotoGoruntuleyici fotolar={fotolar} baslangic={0} onKapat={() => setAcik(false)} />}
        {siniflar.length > 0 && (
          <div className="absolute right-3 top-3 flex flex-wrap justify-end gap-1">
            {siniflar.map((sn) => (
              <Link
                key={sn}
                to={`/araclar?ac=${sn}`}
                title={a.acRozetIpucu}
                className="rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-white ring-1 ring-green-500/40 hover:text-green-400"
              >
                {bicim(a.acRozet, { sinif: a.acSecenekler[sn] })}
              </Link>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{markaAd}</p>
        <h3 className="text-lg font-bold text-white">
          {detay ? (
            <Link to={`/araclar/${detay.slug}`} className="hover:text-green-400">
              {detay.gorunenModel ?? model}
            </Link>
          ) : (
            model
          )}
        </h3>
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
            <p className="mt-2 leading-relaxed">{veriMetni(detay.notlar[0], dil)}</p>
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
              {kaynak.tarih ? ` (${isoTarihBicimle(kaynak.tarih, dil)})` : ''}
            </span>
          </a>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
          <Link
            to={detay ? `/araclar/${detay.slug}` : '/urunler'}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-green-400 hover:text-green-300"
          >
            <PlugZap className="h-4 w-4" /> {detay ? a.detay : a.uygunWallbox}
          </Link>
          {detay && <KarsilastirDugmesi tur="arac" slug={detay.slug} />}
        </div>
      </div>
    </article>
  );
}

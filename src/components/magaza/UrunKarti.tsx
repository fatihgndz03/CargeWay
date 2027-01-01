import { Link } from '../DilLink';
import { useState } from 'react';
import { ArrowRight, Images, Sun } from 'lucide-react';
import { bicim, useDil, useT } from '../../i18n';
import { fotograflar, kartKapla } from '../../data/fotograflar';
import FotoGoruntuleyici from '../galeri/FotoGoruntuleyici';
import { MAGAZA_SATIS_ACIK, type MagazaUrunu } from '../../data/magaza';
import UrunCizimi from './UrunCizimi';
import { fiyatIstemeYolu, kisaEtiketler } from './ozellikler';
import KarsilastirDugmesi from '../karsilastirma/KarsilastirDugmesi';

/**
 * gunesBaglantisi: güneşle şarj uyumlu ünitelerde güneş sayfasındaki tablo satırına
 * (/gunes-enerjisi#unite-<slug>) kısa bağlantı gösterir (odak planı adım 25; araç sayfası).
 */
export default function UrunKarti({ urun, gunesBaglantisi = false }: { urun: MagazaUrunu; gunesBaglantisi?: boolean }) {
  const t = useT();
  const dil = useDil();
  const m = t.magaza;
  const satilabilir = MAGAZA_SATIS_ACIK && urun.fiyat;
  const [acik, setAcik] = useState(false);
  const fotolar = fotograflar('urunler', urun.slug, `${urun.marka} ${urun.model}`);
  const kapla = kartKapla('urunler', urun.slug);
  return (
    <article className="kart-derinlik group flex flex-col rounded-2xl border border-gray-800 bg-gray-950 overflow-hidden hover:border-green-500/40 transition-colors">
      {fotolar.length > 0 ? (
        // Gerçek fotoğraf (src/data/fotograflar.ts): tıklayınca büyür, diğer fotoğraflar gezilebilir
        <button
          type="button"
          onClick={() => setAcik(true)}
          title={t.galeri.buyut}
          aria-label={`${fotolar[0].alt} — ${t.galeri.buyut}`}
          className="relative block w-full cursor-zoom-in overflow-hidden bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500"
        >
          <img
            src={fotolar[0].kucuk ?? fotolar[0].src}
            alt={fotolar[0].alt}
            loading="lazy"
            decoding="async"
            className={`aspect-[4/3] w-full ${kapla ? 'object-cover' : 'object-contain'} transition duration-300 group-hover:scale-[1.03]`}
          />
          {fotolar.length > 1 && (
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-white">
              <Images className="h-3 w-3" aria-hidden="true" /> {bicim(t.galeri.fotoSayisi, { n: fotolar.length })}
            </span>
          )}
        </button>
      ) : (
        <Link to={`/urunler/${urun.slug}`} aria-label={`${urun.marka} ${urun.model}`} className="block bg-gradient-to-b from-gray-900 to-gray-950 px-6 pt-6 pb-2">
          <UrunCizimi urun={urun} className="mx-auto h-36 w-auto" />
        </Link>
      )}
      {acik && <FotoGoruntuleyici fotolar={fotolar} baslangic={0} onKapat={() => setAcik(false)} />}
      <div className="flex flex-1 flex-col p-5 pt-3">
        <p lang="en" className="text-xs font-semibold uppercase tracking-wider text-green-400">{urun.marka}</p>
        <h3 className="mt-1 text-lg font-bold text-white leading-snug">
          <Link to={`/urunler/${urun.slug}`} className="hover:text-green-400">
            {urun.model}
          </Link>
        </h3>
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {kisaEtiketler(urun, m, dil).map((e) => (
            <li key={e} className="rounded-md border border-gray-800 bg-gray-900 px-2 py-0.5 text-xs text-gray-300">
              {e}
            </li>
          ))}
          {urun.gunes && (
            <li className="inline-flex items-center gap-1 rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-xs text-amber-200">
              <Sun className="h-3 w-3" /> {m.gunesEtiket}
            </li>
          )}
        </ul>
        {gunesBaglantisi && urun.gunes && urun.kategori === 'wallbox' && (
          <Link
            to={`/gunes-enerjisi#unite-${urun.slug}`}
            className="mt-2 inline-flex items-center gap-1 self-start py-1 text-xs text-amber-200 hover:text-green-400 hover:underline"
          >
            <Sun className="h-3 w-3" aria-hidden="true" /> {m.gunesTablodaGor} →
          </Link>
        )}
        <p className="mt-4 text-sm font-semibold text-gray-400">
          {satilabilir ? `${urun.fiyat!.tl.toLocaleString('tr-TR')} TL` : m.fiyatYok}
        </p>
        <div className="mt-auto pt-4 flex flex-wrap gap-2">
          <Link
            to={fiyatIstemeYolu(urun, m.talepNotu)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-500 hover:bg-green-400 text-black text-sm font-bold"
          >
            {m.fiyatIste}
          </Link>
          <Link
            to={`/urunler/${urun.slug}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-gray-300 hover:text-green-400"
          >
            {m.incele} <ArrowRight className="w-4 h-4" />
          </Link>
          <KarsilastirDugmesi tur="urun" slug={urun.slug} className="ml-auto" />
        </div>
      </div>
    </article>
  );
}

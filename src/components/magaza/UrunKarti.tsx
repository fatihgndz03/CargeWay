import { Link } from '../DilLink';
import { ArrowRight, Sun } from 'lucide-react';
import { useDil, useT } from '../../i18n';
import { MAGAZA_SATIS_ACIK, type MagazaUrunu } from '../../data/magaza';
import UrunCizimi from './UrunCizimi';
import { fiyatIstemeYolu, kisaEtiketler } from './ozellikler';

/**
 * gunesBaglantisi: güneşle şarj uyumlu ünitelerde güneş sayfasındaki tablo satırına
 * (/gunes-enerjisi#unite-<slug>) kısa bağlantı gösterir (odak planı adım 25; araç sayfası).
 */
export default function UrunKarti({ urun, gunesBaglantisi = false }: { urun: MagazaUrunu; gunesBaglantisi?: boolean }) {
  const t = useT();
  const dil = useDil();
  const m = t.magaza;
  const satilabilir = MAGAZA_SATIS_ACIK && urun.fiyat;
  return (
    <article className="group flex flex-col rounded-2xl border border-gray-800 bg-gray-950 overflow-hidden hover:border-green-500/40 transition-colors">
      <Link to={`/urunler/${urun.slug}`} className="block bg-gradient-to-b from-gray-900 to-gray-950 px-6 pt-6 pb-2">
        <UrunCizimi urun={urun} className="mx-auto h-36 w-auto" />
      </Link>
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
        </div>
      </div>
    </article>
  );
}

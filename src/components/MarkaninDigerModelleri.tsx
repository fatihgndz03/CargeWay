import { Car } from 'lucide-react';
import { Link } from './DilLink';
import { bicim, useDil, useT } from '../i18n';
import { sayiBicimle } from '../i18n/bicim';
import { ARAC_DETAYLARI, markaAdi, type AracDetayi } from '../data/aracDetaylari';
import { fotograflar } from '../data/fotograflar';

const EN_FAZLA = 8;

/**
 * Araç sayfasının altında "Markanın diğer modelleri" (odak planı adım 49, 19 Aralık 2026).
 * Aynı sürüm grubundaki araçlar zaten "Diğer sürümler"de olduğu için atlanır; başka bir grubun yalnızca ilk sürümü
 * gösterilir (ör. Explorer sayfasında tek Capri kartı). Fotoğraflı modeller önce; fotoğrafsızda temsili görsel yerine
 * nötr bir kutu. Kartta yalnızca kaynaklı batarya / AC değerleri yazılır (yoksa satır yok).
 */
function markaninDigerModelleri(arac: AracDetayi): AracDetayi[] {
  const gorulenGrup = new Set<string>(arac.surumGrubu ? [arac.surumGrubu] : []);
  const liste: AracDetayi[] = [];
  for (const x of ARAC_DETAYLARI) {
    if (x.marka !== arac.marka || x.slug === arac.slug) continue;
    if (x.surumGrubu) {
      if (gorulenGrup.has(x.surumGrubu)) continue;
      gorulenGrup.add(x.surumGrubu);
    }
    liste.push(x);
  }
  const fotolu = (x: AracDetayi) => (fotograflar('araclar', x.slug, '').length > 0 ? 0 : 1);
  return liste
    .map((x, i) => ({ x, i }))
    .sort((p, q) => fotolu(p.x) - fotolu(q.x) || p.i - q.i)
    .map(({ x }) => x)
    .slice(0, EN_FAZLA);
}

export default function MarkaninDigerModelleri({ arac }: { arac: AracDetayi }) {
  const t = useT();
  const dil = useDil();
  const d = t.aracDetay;
  const modeller = markaninDigerModelleri(arac);
  if (modeller.length === 0) return null;
  const marka = markaAdi(arac.marka);
  const sayi = (n: number) => sayiBicimle(n, dil);

  return (
    <section className="mt-16" aria-labelledby="marka-diger-baslik">
      <h2 id="marka-diger-baslik" className="text-2xl font-bold text-white">
        {bicim(d.markaDiger, { m: marka })}
      </h2>
      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {modeller.map((x) => {
          const ad = x.gorunenModel ?? x.model;
          const foto = fotograflar('araclar', x.slug, `${marka} ${ad}`)[0];
          const bilgi = [
            x.bataryaKwh ? `${sayi(x.bataryaKwh)} kWh` : '',
            x.acKw?.length ? `AC ${x.acKw.map(sayi).join(' / ')} kW` : '',
          ].filter(Boolean);
          return (
            <li key={x.slug} className="min-w-0">
              <Link
                to={`/araclar/${x.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-800 bg-gray-950 transition-colors hover:border-green-500/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500"
              >
                {foto ? (
                  <img
                    src={foto.kucuk ?? foto.src}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/9] w-full object-cover bg-gray-900"
                  />
                ) : (
                  <span aria-hidden="true" className="flex aspect-[16/9] w-full items-center justify-center bg-gray-900/60">
                    <Car className="h-8 w-8 text-gray-700" />
                  </span>
                )}
                <span className="flex flex-1 flex-col px-3 py-2.5">
                  <span className="text-sm font-semibold text-white group-hover:text-green-400 break-words">{ad}</span>
                  {bilgi.length > 0 && <span className="mt-0.5 text-xs text-gray-400">{bilgi.join(' · ')}</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {/* Odak planı adım 51: liste o markayla açılır (/araclar?marka=…) */}
      <Link
        to={`/araclar?marka=${arac.marka}`}
        className="mt-4 inline-flex items-center gap-1.5 text-sm text-green-400 hover:underline"
      >
        {bicim(d.tumAraclar, { m: marka })}
      </Link>
    </section>
  );
}

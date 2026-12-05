import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Link } from './DilLink';
import { useDil, useT, type Dil } from '../i18n';
import { ARAC_DETAYLARI, aracAdi, type AracDetayi } from '../data/aracDetaylari';

/**
 * F adım 18: kaynaklı araçların karşılaştırma tablosu (deneme sayfasında; yayına bağlanınca /araclar'da da kullanılabilir).
 * Yalnızca aracDetaylari.ts'deki kaynaklı değerler gösterilir; değer yoksa hücre boş ("—" + ekran okuyucuya "Kaynakta yok").
 */
const YEREL: Record<Dil, string> = { tr: 'tr-TR', en: 'en-GB', az: 'az-Latn-AZ' };

type Sutun = 'ad' | 'bataryaKwh' | 'acKw' | 'dcKw';
type Siralama = { sutun: Sutun; yon: 1 | -1 } | null;

const sayisal = (a: AracDetayi, s: Exclude<Sutun, 'ad'>): number | undefined =>
  s === 'acKw' ? (a.acKw?.length ? Math.max(...a.acKw) : undefined) : a[s];

export default function AracKarsilastirma() {
  const t = useT();
  const dil = useDil();
  const a = t.aracDetay;
  const [siralama, setSiralama] = useState<Siralama>(null);
  const sayi = (n: number) => n.toLocaleString(YEREL[dil], { maximumFractionDigits: 2 });

  const satirlar = useMemo(() => {
    if (!siralama) return ARAC_DETAYLARI;
    const { sutun, yon } = siralama;
    return [...ARAC_DETAYLARI].sort((x, y) => {
      if (sutun === 'ad') return yon * aracAdi(x).localeCompare(aracAdi(y), YEREL[dil]);
      const vx = sayisal(x, sutun);
      const vy = sayisal(y, sutun);
      // Kaynakta olmayan değerler her iki yönde de en sonda
      if (vx == null && vy == null) return 0;
      if (vx == null) return 1;
      if (vy == null) return -1;
      return yon * (vx - vy);
    });
  }, [siralama, dil]);

  const sirala = (sutun: Sutun) =>
    setSiralama((o) =>
      o?.sutun === sutun ? { sutun, yon: o.yon === 1 ? -1 : 1 } : { sutun, yon: sutun === 'ad' ? 1 : -1 },
    );

  // Bileşen değil işlev: her çizimde yeni bileşen türü oluşup düğme yeniden takılmasın (sıralayınca odak kaybolmasın)
  const baslik = (sutun: Sutun, etiket: string, sag?: boolean) => {
    const aktif = siralama?.sutun === sutun;
    const Ikon = !aktif ? ArrowUpDown : siralama.yon === 1 ? ArrowUp : ArrowDown;
    return (
      <th
        key={sutun}
        scope="col"
        aria-sort={aktif ? (siralama.yon === 1 ? 'ascending' : 'descending') : 'none'}
        className={`whitespace-nowrap px-3 py-2 font-medium ${sag ? 'text-right' : 'text-left'} ${
          sutun === 'ad' ? 'sticky left-0 z-10 bg-gray-950' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => sirala(sutun)}
          className={`inline-flex items-center gap-1 rounded hover:text-green-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-500 ${
            aktif ? 'text-green-400' : 'text-gray-300'
          }`}
        >
          {etiket}
          <Ikon className="h-3.5 w-3.5" aria-hidden />
          {aktif && <span className="sr-only">({siralama.yon === 1 ? a.siralaArtan : a.siralaAzalan})</span>}
        </button>
      </th>
    );
  };

  const bos = (
    <>
      <span aria-hidden className="text-gray-400">—</span>
      <span className="sr-only">{a.kaynaktaYok}</span>
    </>
  );

  return (
    <section className="mt-8 rounded-2xl border border-gray-800 bg-gray-950/60 p-4">
      <h2 className="text-sm font-semibold text-white">{a.denemeListeBaslik}</h2>
      <p className="mt-1 text-xs text-gray-400">{a.karsilastirmaAciklama}</p>
      {/* relative: sr-only (absolute) metinler kaydırma kutusunun dışına taşıp sayfayı genişletmesin */}
      <div className="relative mt-3 overflow-x-auto">
        <table className="w-full min-w-[30rem] text-sm">
          <thead className="border-b border-gray-800 text-xs">
            <tr>
              {baslik('ad', a.karsilastirmaArac)}
              <th scope="col" className="px-3 py-2 text-left font-medium text-gray-300">
                {a.kisaAlanlar.cekis}
              </th>
              {baslik('bataryaKwh', a.kisaAlanlar.bataryaKwh, true)}
              {baslik('acKw', a.kisaAlanlar.acKw, true)}
              {baslik('dcKw', a.kisaAlanlar.dcKw, true)}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-900">
            {satirlar.map((r) => (
              <tr key={r.slug}>
                {/* Telefonda sayılar kaydırılırken araç adı solda sabit kalır */}
                <th scope="row" className="sticky left-0 z-10 min-w-[8.5rem] bg-gray-950 px-3 py-2 text-left font-normal">
                  <Link to={`/araclar/${r.slug}`} className="text-gray-100 underline-offset-2 hover:text-green-400 hover:underline">
                    {aracAdi(r)}
                  </Link>
                </th>
                <td className="px-3 py-2 text-gray-300">{r.cekis ? a.cekisAdlari[r.cekis] : bos}</td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-gray-200">
                  {r.bataryaKwh != null ? `${sayi(r.bataryaKwh)} kWh` : bos}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-gray-200">
                  {r.acKw?.length ? `${r.acKw.map(sayi).join(' / ')} kW` : bos}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-gray-200">
                  {r.dcKw != null ? `${sayi(r.dcKw)} kW` : bos}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

import { Check, GitCompareArrows } from 'lucide-react';
import { bicim, useT } from '../../i18n';
import { KARSILASTIRMA_SINIRI, useKarsilastirma, type KarsilastirmaTuru } from '../../lib/karsilastirma';

/** Kartlarda ve ayrıntı sayfalarında "Karşılaştır" düğmesi (seçiliyken yeşil, sınır dolunca pasif). */
export default function KarsilastirDugmesi({
  tur,
  slug,
  className = '',
}: {
  tur: KarsilastirmaTuru;
  slug: string;
  className?: string;
}) {
  const t = useT();
  const k = t.karsilastir;
  const { secili, dolu, degistir } = useKarsilastirma(tur);
  const aktif = secili(slug);
  const pasif = !aktif && dolu;
  return (
    <button
      type="button"
      onClick={() => degistir(slug)}
      disabled={pasif}
      aria-pressed={aktif}
      title={pasif ? bicim(k.enFazla, { n: KARSILASTIRMA_SINIRI }) : undefined}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
        aktif
          ? 'border-green-500 bg-green-500/15 text-green-400'
          : pasif
            ? 'cursor-not-allowed border-gray-800 text-gray-600'
            : 'border-gray-700 text-gray-300 hover:border-green-500/60 hover:text-green-400'
      } ${className}`}
    >
      {aktif ? <Check className="h-4 w-4" aria-hidden="true" /> : <GitCompareArrows className="h-4 w-4" aria-hidden="true" />}
      {aktif ? k.eklendi : k.ekle}
    </button>
  );
}

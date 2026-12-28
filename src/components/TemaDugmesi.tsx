import { Moon, Sun } from 'lucide-react';
import { useT } from '../i18n';
import { TEMA_ANAHTARI, temaOku, temaUygula, useCihazTemasiniIzle, useTema, type Tema } from '../lib/tema';

/**
 * Açık / koyu tema düğmesi (site sahibinin isteği, 28 Aralık 2026). Seçim yoksa cihazın teması (yoksa koyu);
 * düğmeyle yapılan seçim localStorage'da saklanır ve cihaz temasının önüne geçer.
 */
export default function TemaDugmesi({ className = '' }: { className?: string }) {
  const t = useT();
  const tema = useTema();
  useCihazTemasiniIzle();
  const degistir = () => {
    const yeni: Tema = temaOku() === 'acik' ? 'koyu' : 'acik';
    temaUygula(yeni);
    try {
      localStorage.setItem(TEMA_ANAHTARI, yeni);
    } catch {
      /* gizli sekme vb.: yalnızca bu sayfa için geçerli */
    }
  };
  const etiket = tema === 'acik' ? t.ust.temaKoyu : t.ust.temaAcik;
  return (
    <button
      type="button"
      onClick={degistir}
      aria-label={etiket}
      title={etiket}
      className={`flex h-8 w-8 items-center justify-center rounded-lg border border-gray-800 text-gray-300 transition-colors hover:border-gray-700 hover:text-white ${className}`}
    >
      {tema === 'acik' ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4" aria-hidden="true" />}
    </button>
  );
}

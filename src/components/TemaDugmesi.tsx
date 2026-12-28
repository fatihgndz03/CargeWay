import { Moon, Sun } from 'lucide-react';
import { useT } from '../i18n';
import { TEMA_ANAHTARI, TEMA_RENGI, temaOku, useTema, type Tema } from '../lib/tema';

/**
 * Açık / koyu tema düğmesi (site sahibinin isteği, 28 Aralık 2026). Varsayılan koyu (marka kimliği); seçim
 * localStorage'da saklanır.
 */
export default function TemaDugmesi({ className = '' }: { className?: string }) {
  const t = useT();
  const tema = useTema();
  const degistir = () => {
    const yeni: Tema = temaOku() === 'acik' ? 'koyu' : 'acik';
    document.documentElement.classList.toggle('acik', yeni === 'acik');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', TEMA_RENGI[yeni]);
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

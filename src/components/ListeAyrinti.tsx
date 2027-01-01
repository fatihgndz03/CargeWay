import { useState, type ReactNode } from 'react';
import { useT } from '../i18n';

export interface ListeOgesi {
  /** Benzersiz anahtar (slug) */
  anahtar: string;
  /** Küçük üst satır (marka / kategori) */
  ust: string;
  /** Ana satır (model adı) */
  baslik: string;
  /** İsteğe bağlı kısa değer satırı (ör. "77 kWh · AC 11 kW") */
  alt?: string;
  /** İsteğe bağlı küçük resim */
  resim?: string;
  /** Küçük resim ürün fotoğrafıysa (beyaz zeminli, kırpılmaz) */
  resimKapsa?: boolean;
}

/**
 * Odak planı adım 106 (1 Ocak 2027) — liste + ayrıntı denemesi (Material 3 "list-detail" düzeni): ≥ 840 px'te solda kısa
 * liste, sağda seçilen öğenin kartı (sayfanın kendi kart bileşeniyle, aynı kaynaklı değerler). Varsayılan değişmez: Araçlar
 * ve Ürünler sayfaları yalnızca `?gorunum=liste` ile bu düzeni kullanır; 840 px'in altında her zamanki kart ızgarası kalır.
 */
export default function ListeAyrinti({ ogeler, ayrinti }: { ogeler: ListeOgesi[]; ayrinti: (anahtar: string) => ReactNode }) {
  const t = useT();
  const [secili, setSecili] = useState<string | null>(null);
  if (ogeler.length === 0) return null;
  const aktif = ogeler.some((o) => o.anahtar === secili) ? (secili as string) : ogeler[0].anahtar;

  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-6">
      <nav
        aria-label={t.listeAyrinti.liste}
        className="max-h-[calc(100vh-8rem-var(--alt-cubuk,0px))] overflow-y-auto rounded-2xl border border-gray-800 bg-gray-950 p-2"
      >
        <ul className="space-y-1">
          {ogeler.map((o) => {
            const secildi = o.anahtar === aktif;
            return (
              <li key={o.anahtar}>
                <button
                  type="button"
                  onClick={() => setSecili(o.anahtar)}
                  aria-current={secildi ? 'true' : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                    secildi ? 'bg-green-500/15 ring-1 ring-green-500/40' : 'hover:bg-gray-900'
                  }`}
                >
                  {o.resim ? (
                    <img
                      src={o.resim}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className={`h-10 w-16 flex-none rounded-md ${o.resimKapsa ? 'bg-white object-contain' : 'object-cover'}`}
                    />
                  ) : (
                    <span className="h-10 w-16 flex-none rounded-md bg-gray-900" aria-hidden="true" />
                  )}
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-semibold uppercase tracking-wider text-gray-500">{o.ust}</span>
                    <span className={`block truncate text-sm font-semibold ${secildi ? 'text-green-400' : 'text-white'}`}>{o.baslik}</span>
                    {o.alt && <span className="block truncate text-xs tabular-nums text-gray-400">{o.alt}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <section aria-label={t.listeAyrinti.ayrinti} aria-live="polite" className="sticky top-24">
        <div key={aktif}>{ayrinti(aktif)}</div>
      </section>
    </div>
  );
}

/**
 * Anlaşmalı mühendislik firmasının tamamladığı GES projelerinden fotoğraflar.
 *
 * Kaynak: firmanın kendi kataloğu (kullanıcının yüklediği PDF, sayfa 4 ve 6–12). Site sahibinin isteğiyle
 * (14 Aralık 2026) katalogdaki 14 GES referansının hepsi + saha fotoğrafları galeride. Firma, müşteri ve proje
 * adları YAZILMAZ; açıklamalardaki konum / kWp / tarih yalnızca katalogda yazanlardır (katalogda olmayan alan yazılmaz).
 * Açıklama metinleri: messages.ts → kurulumEkibi.gorseller.<anahtar> (TR/EN/AZ).
 *
 * `kucuk`: ızgaradaki küçük görsel (720 px), `buyuk`: büyütülmüş görünüm (en fazla 1600 px).
 */
import araziSalihliK from '../assets/ges-referanslari/arazi-salihli-k.webp';
import araziSalihli from '../assets/ges-referanslari/arazi-salihli.webp';
import catiSalihliK from '../assets/ges-referanslari/cati-salihli-k.webp';
import catiSalihli from '../assets/ges-referanslari/cati-salihli.webp';
import akaryakitK from '../assets/ges-referanslari/akaryakit-k.webp';
import akaryakit from '../assets/ges-referanslari/akaryakit.webp';
import pano from '../assets/ges-referanslari/pano.webp';
import catiTurgutluK from '../assets/ges-referanslari/cati-turgutlu-k.webp';
import catiTurgutlu from '../assets/ges-referanslari/cati-turgutlu.webp';
import otelKutahyaK from '../assets/ges-referanslari/otel-kutahya-k.webp';
import otelKutahya from '../assets/ges-referanslari/otel-kutahya.webp';
import termal from '../assets/ges-referanslari/termal.webp';
import araziAgriK from '../assets/ges-referanslari/arazi-agri-k.webp';
import araziAgri from '../assets/ges-referanslari/arazi-agri.webp';
import araziKulaK from '../assets/ges-referanslari/arazi-kula-k.webp';
import araziKula from '../assets/ges-referanslari/arazi-kula.webp';
import catiGermencikK from '../assets/ges-referanslari/cati-germencik-k.webp';
import catiGermencik from '../assets/ges-referanslari/cati-germencik.webp';
import catiKulaK from '../assets/ges-referanslari/cati-kula-k.webp';
import catiKula from '../assets/ges-referanslari/cati-kula.webp';
import catiAlkanK from '../assets/ges-referanslari/cati-alkan-k.webp';
import catiAlkan from '../assets/ges-referanslari/cati-alkan.webp';
import catiTorbaliK from '../assets/ges-referanslari/cati-torbali-k.webp';
import catiTorbali from '../assets/ges-referanslari/cati-torbali.webp';
import catiSoma1K from '../assets/ges-referanslari/cati-soma-1-k.webp';
import catiSoma1 from '../assets/ges-referanslari/cati-soma-1.webp';
import catiSoma2K from '../assets/ges-referanslari/cati-soma-2-k.webp';
import catiSoma2 from '../assets/ges-referanslari/cati-soma-2.webp';
import catiFocaK from '../assets/ges-referanslari/cati-foca-k.webp';
import catiFoca from '../assets/ges-referanslari/cati-foca.webp';

export type GesAnahtar =
  | 'araziSalihli'
  | 'catiSalihli'
  | 'akaryakit'
  | 'pano'
  | 'catiTurgutlu'
  | 'otelKutahya'
  | 'termal'
  | 'araziAgri'
  | 'araziKula'
  | 'catiGermencik'
  | 'catiKula'
  | 'catiAlkan'
  | 'catiTorbali'
  | 'catiSoma1'
  | 'catiSoma2'
  | 'catiFoca';

export interface GesFotografi {
  anahtar: GesAnahtar;
  kucuk: string;
  buyuk: string;
  /** Güneş sayfasında gösterilmez (saha / ölçüm fotoğrafı, GES projesi değil) */
  saha?: boolean;
}

/** Sıra: ilk 7'si kurulum sayfasındaki eski galeriyle aynı; ızgaradaki ilk görsel geniş gösterilir. */
export const GES_FOTOGRAFLARI: GesFotografi[] = [
  { anahtar: 'araziSalihli', kucuk: araziSalihliK, buyuk: araziSalihli },
  { anahtar: 'catiSalihli', kucuk: catiSalihliK, buyuk: catiSalihli },
  { anahtar: 'akaryakit', kucuk: akaryakitK, buyuk: akaryakit },
  { anahtar: 'pano', kucuk: pano, buyuk: pano, saha: true },
  { anahtar: 'catiTurgutlu', kucuk: catiTurgutluK, buyuk: catiTurgutlu },
  { anahtar: 'otelKutahya', kucuk: otelKutahyaK, buyuk: otelKutahya },
  { anahtar: 'termal', kucuk: termal, buyuk: termal, saha: true },
  { anahtar: 'araziAgri', kucuk: araziAgriK, buyuk: araziAgri },
  { anahtar: 'araziKula', kucuk: araziKulaK, buyuk: araziKula },
  { anahtar: 'catiGermencik', kucuk: catiGermencikK, buyuk: catiGermencik },
  { anahtar: 'catiKula', kucuk: catiKulaK, buyuk: catiKula },
  { anahtar: 'catiAlkan', kucuk: catiAlkanK, buyuk: catiAlkan },
  { anahtar: 'catiTorbali', kucuk: catiTorbaliK, buyuk: catiTorbali },
  { anahtar: 'catiSoma1', kucuk: catiSoma1K, buyuk: catiSoma1 },
  { anahtar: 'catiSoma2', kucuk: catiSoma2K, buyuk: catiSoma2 },
  { anahtar: 'catiFoca', kucuk: catiFocaK, buyuk: catiFoca },
];

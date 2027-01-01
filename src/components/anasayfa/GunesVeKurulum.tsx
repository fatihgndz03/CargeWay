import { ArrowRight } from 'lucide-react';
import { Link } from '../DilLink';
import { useT } from '../../i18n';
import { GES_FOTOGRAFLARI } from '../../data/gesReferanslari';
import { KURULUM_YOLU } from '../InstallCta';

const FOTO = GES_FOTOGRAFLARI.find((f) => f.anahtar === 'araziSalihli')!;

/** Güneş: anlaşmalı firmanın gerçek GES projesinden fotoğraf (tasarruf / üretim rakamı yok). Ardından kurulum teklifi. */
export default function GunesVeKurulum() {
  const t = useT();
  const g = t.gunes;
  return (
    <>
      <section id="gunes-enerjisi" data-belir className="tema-koyu relative isolate scroll-mt-16 overflow-hidden bg-black">
        <picture>
          <source media="(max-width: 639px)" srcSet={FOTO.kucuk} />
          <img src={FOTO.buyuk} alt="" loading="lazy" decoding="async" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        </picture>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/75 to-black/30 sm:bg-gradient-to-r sm:from-black/95 sm:via-black/70 sm:to-black/10" />
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-48 sm:px-6 sm:py-32 lg:px-8">
          <h2 className="max-w-2xl text-balance text-3xl font-black text-white sm:text-5xl">{g.baslik}</h2>
          <p className="mt-4 max-w-xl text-gray-100">{t.ana.gunesMetin}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              to={`${KURULUM_YOLU}?ges=1`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-300 px-6 py-3.5 font-bold text-black hover:bg-amber-200"
            >
              {g.teklif} <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              to="/gunes-enerjisi"
              className="inline-flex items-center justify-center rounded-xl border border-white/40 bg-black/40 px-6 py-3.5 font-bold text-white hover:border-white"
            >
              {g.sayfaya}
            </Link>
          </div>
          <Link
            to="/gunes-enerjisi#ges-projeleri"
            className="mt-8 inline-block text-sm text-gray-200 underline decoration-white/40 underline-offset-4 hover:text-white"
          >
            {t.ana.gunesFoto}
          </Link>
        </div>
      </section>

      <section id="kurulum" data-belir className="bg-green-500 text-black">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 sm:py-20 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <div>
            <h2 className="max-w-3xl text-balance text-4xl font-black leading-[1.05] sm:text-6xl">{t.cta.baslik}</h2>
            <p className="mt-4 max-w-2xl text-lg font-medium">{t.cta.metin}</p>
          </div>
          <Link
            to={KURULUM_YOLU}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-black px-8 py-4 text-lg font-bold text-white hover:bg-gray-900"
          >
            {t.ortak.ucretsizTeklif} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}

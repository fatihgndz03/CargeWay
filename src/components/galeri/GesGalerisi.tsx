import { useMemo } from 'react';
import { useT } from '../../i18n';
import { GES_FOTOGRAFLARI } from '../../data/gesReferanslari';
import FotoIzgara from './FotoIzgara';
import type { Foto } from './FotoGoruntuleyici';

/**
 * Anlaşmalı mühendislik firmasının GES referans fotoğrafları (kaynak: firmanın kataloğu; bkz. src/data/gesReferanslari.ts).
 * `enFazla` 7: ilk (geniş) fotoğrafla birlikte masaüstünde tam 2 satır; kalanlar "+N fotoğraf" kutusundan açılır.
 * `yalnizGes`: güneş sayfasında saha / ölçüm fotoğrafları (pano, termal) gösterilmez.
 */
export default function GesGalerisi({ yalnizGes = false, enFazla = 7 }: { yalnizGes?: boolean; enFazla?: number }) {
  const t = useT();
  const aciklamalar = t.kurulumEkibi.gorseller;
  const fotolar: Foto[] = useMemo(
    () =>
      GES_FOTOGRAFLARI.filter((f) => !(yalnizGes && f.saha)).map((f) => ({
        src: f.buyuk,
        kucuk: f.kucuk,
        alt: aciklamalar[f.anahtar],
      })),
    [aciklamalar, yalnizGes],
  );
  return <FotoIzgara fotolar={fotolar} enFazla={enFazla} ilkGenis />;
}

import { fotograflar } from '../../data/fotograflar';

/**
 * Tablo satırlarında araç adının yanındaki küçük fotoğraf (odak planı adım 44, 46). Süs amaçlı (`alt=""`; ad zaten
 * yanında yazılı). Fotoğrafsız araçta hizalama için görünmez boşluk (19 Aralık 2026, adım 48: gri kutu "fotoğraf eksik"
 * gibi görünüyordu; adlar yine aynı hizada başlar). 640 px altında gizli (dar tabloda yer açmak için).
 */
export default function AracKucukFoto({ slug, ad }: { slug: string; ad: string }) {
  const foto = fotograflar('araclar', slug, ad)[0];
  return foto ? (
    <img
      src={foto.kucuk}
      alt=""
      loading="lazy"
      decoding="async"
      width={56}
      height={36}
      className="hidden sm:block h-9 w-14 shrink-0 rounded object-cover bg-gray-900"
    />
  ) : (
    <span aria-hidden="true" className="hidden sm:block h-9 w-14 shrink-0" />
  );
}

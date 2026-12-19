import { useEffect, type DependencyList } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Adres bir bölüm bağlantısı taşıyorsa (ör. /gunes-enerjisi#gunes-uniteler) sayfa çizildikten sonra o bölüme kaydırır.
 * Tembel yüklenen sayfalarda tarayıcının kendi kaydırması öğe henüz yokken çalıştığı için gerekir.
 * `ek`: aynı sayfa bileşeni içinde içerik değiştiğinde (ör. araç slug'ı) yeniden kaydırmak için.
 */
export function useHashKaydir(ek: DependencyList = []) {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hash, ...ek]);
}
